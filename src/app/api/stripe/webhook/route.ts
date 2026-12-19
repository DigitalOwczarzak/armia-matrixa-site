import { NextResponse } from 'next/server';
import { q, one } from '@/lib/db';
import { verifyStripeSignature } from '@/lib/stripe';
import { MAIL_TO, esc, mailLayout, sendMail } from '@/lib/mail';
import { money } from '@/content/shop';
import { SITE } from '@/content/site';

type StripeEvent = { type: string; data: { object: { id: string; payment_status?: string; metadata?: { order_id?: string } } } };

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const raw = await req.text();
  if (!secret || !verifyStripeSignature(raw, req.headers.get('stripe-signature'), secret)) return NextResponse.json({ ok: false }, { status: 400 });
  const ev = JSON.parse(raw) as StripeEvent;
  const s = ev.data.object;
  const orderId = Number(s.metadata?.order_id);
  if (!orderId) return NextResponse.json({ ok: true });

  if ((ev.type === 'checkout.session.completed' && s.payment_status === 'paid') || ev.type === 'checkout.session.async_payment_succeeded') {
    const o = await one<{ id: number; number: string; email: string; name: string; items: { name: string; size: string; qty: number; unit: number }[]; total_cents: number; shipping_method: string; locker: string | null }>(
      "UPDATE orders SET status='paid', paid_at=now() WHERE id=$1 AND status='pending' RETURNING id, number, email, name, items, total_cents, shipping_method, locker", [orderId]);
    if (o) {
      const list = o.items.map((i) => `<li>${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ''} × ${i.qty}</li>`).join('');
      const where = o.shipping_method === 'inpost' ? `Paczkomat InPost: ${esc(o.locker)}` : 'Odbiór osobisty: klub Spartan Chorzów';
      await sendMail({ to: o.email, subject: `Zamówienie ${o.number} przyjęte · ARMIA MATRIXA™`, html: mailLayout('Dziękuję za wsparcie!', `<p>Twoje zamówienie <b>${o.number}</b> zostało opłacone.</p><ul>${list}</ul><p>Razem: <b>${money(o.total_cents)}</b><br>${where}</p><p>To pre-order: produkcję i wysyłkę ogłaszamy na stronie i w social mediach.</p>`, { href: `${SITE.url}/konto`, label: 'Moje zamówienia' }) });
      await sendMail({ to: MAIL_TO(), subject: `Nowe zamówienie ${o.number} (${money(o.total_cents)})`, html: mailLayout(`Zamówienie ${o.number}`, `<p>${esc(o.name)} · ${esc(o.email)}</p><ul>${list}</ul><p>${where}</p>`) });
    }
  } else if (ev.type === 'checkout.session.expired' || ev.type === 'checkout.session.async_payment_failed') {
    await q("UPDATE orders SET status='cancelled', note='Płatność nieukończona' WHERE id=$1 AND status='pending'", [orderId]);
  }
  return NextResponse.json({ ok: true });
}
