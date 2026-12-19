import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin, str } from '@/lib/api';
import { EMAIL_RE, currentUser, normEmail } from '@/lib/auth';
import { isDbConfigured, q, transaction } from '@/lib/db';
import { getProducts } from '@/lib/content';
import { SHIPPING, effectiveStatus } from '@/content/shop';
import { isStripeConfigured, stripe } from '@/lib/stripe';
import { SITE } from '@/content/site';

type Item = { slug: string; size: string; qty: number };

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const body = await readJson<Record<string, unknown>>(req);
  if (!body) return fail('bad_request');
  if (body.website) return fail('bad_request');
  if (!(await rateLimitShared('checkout:' + clientIp(req), { limit: 12, windowMs: 3600_000 }))) return fail('rate', 429);
  const msg = (message: string, status = 400) => json({ ok: false, message }, status);

  if (!isDbConfigured() || !isStripeConfigured()) return msg('Płatności nie są jeszcze uruchomione. Wróć w dniu startu sprzedaży.', 503);

  const name = str(body.name, 120), phone = str(body.phone, 30), email = normEmail(body.email), locker = str(body.locker, 20).toUpperCase();
  const shipId = body.shipping === 'pickup' ? 'pickup' : 'inpost';
  if (!name || phone.length < 6 || !EMAIL_RE.test(email)) return msg('Uzupełnij imię, telefon i poprawny e-mail.');
  if (!body.terms) return msg('Zaakceptuj regulamin.');
  if (shipId === 'inpost' && !/^[A-Z0-9-]{4,20}$/.test(locker)) return msg('Podaj poprawny kod paczkomatu InPost.');

  const rawItems = Array.isArray(body.items) ? (body.items as Item[]).slice(0, 30) : [];
  if (!rawItems.length) return msg('Koszyk jest pusty.');
  const products = await getProducts();
  const lines: { slug: string; name: string; size: string; qty: number; unit: number; free: boolean }[] = [];
  for (const it of rawItems) {
    const p = products.find((x) => x.slug === it.slug);
    const qty = Math.floor(Number(it.qty));
    if (!p || !(qty >= 1 && qty <= 10)) return msg('Nieprawidłowy produkt w koszyku.');
    if (effectiveStatus(p) !== 'open' || p.price_cents == null) return msg(`Sprzedaż „${p?.name}” nie jest teraz otwarta.`);
    const size = str(it.size, 10);
    if (p.sizes.length ? !p.sizes.includes(size) : size) return msg(`Wybierz poprawny rozmiar: ${p.name}.`);
    const existing = lines.find((l) => l.slug === p.slug && l.size === size);
    if (existing) existing.qty += qty; else lines.push({ slug: p.slug, name: p.name, size, qty, unit: p.price_cents, free: p.free_shipping });
  }

  const method = SHIPPING.find((s) => s.id === shipId)!;
  const subtotal = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const shipping = shipId === 'inpost' && lines.some((l) => l.free) ? 0 : method.price_cents;
  const total = subtotal + shipping;
  const user = await currentUser().catch(() => null);

  let order: { id: number; number: string };
  try {
    order = await transaction(async ({ first }) => {
      await first('SELECT pg_advisory_xact_lock(7771)'); // jedna kolejka zamówień, żeby limit sztuk był liczony poprawnie
      for (const l of lines) {
        const p = products.find((x) => x.slug === l.slug)!;
        if (p.limit_qty == null) continue;
        const sold = await first<{ n: number }>(
          `SELECT coalesce(sum((i->>'qty')::int),0)::int AS n FROM orders o, jsonb_array_elements(o.items) i
           WHERE i->>'slug'=$1 AND (o.status NOT IN ('cancelled','refunded','pending') OR (o.status='pending' AND o.created_at > now() - interval '2 hours'))`, [l.slug]);
        if ((sold?.n ?? 0) + l.qty > p.limit_qty) throw new Error('limit:' + p.name);
      }
      const o = await first<{ id: number; number: string }>(
        `INSERT INTO orders (user_id,email,name,phone,shipping_method,locker,items,subtotal_cents,shipping_cents,total_cents)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id, number`,
        [user?.id ?? null, email, name, phone, shipId, shipId === 'inpost' ? locker : null, JSON.stringify(lines), subtotal, shipping, total]);
      return o!;
    });
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('limit:')) return msg(`Limit sztuk dla „${e.message.slice(6)}” został wyczerpany.`, 409);
    console.error('order failed', e);
    return msg('Nie udało się zapisać zamówienia. Spróbuj ponownie.', 500);
  }

  try {
    const session = await stripe<{ id: string; url: string }>('checkout/sessions', {
      mode: 'payment',
      locale: 'pl',
      payment_method_types: ['card', 'blik', 'p24'],
      customer_email: email,
      client_reference_id: String(order.id),
      success_url: `${SITE.url}/zamowienie/dziekujemy?o=${order.number}`,
      cancel_url: `${SITE.url}/koszyk`,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      metadata: { order_id: String(order.id), order_number: order.number },
      line_items: [
        ...lines.map((l) => ({ quantity: l.qty, price_data: { currency: 'pln', unit_amount: l.unit, product_data: { name: l.size ? `${l.name} (${l.size})` : l.name } } })),
        ...(shipping > 0 ? [{ quantity: 1, price_data: { currency: 'pln', unit_amount: shipping, product_data: { name: method.label } } }] : []),
      ],
    });
    await q('UPDATE orders SET stripe_session_id=$1 WHERE id=$2', [session.id, order.id]);
    return json({ ok: true, url: session.url });
  } catch (e) {
    console.error('stripe session failed', e);
    await q("UPDATE orders SET status='cancelled', note='Błąd tworzenia płatności' WHERE id=$1", [order.id]).catch(() => {});
    return msg('Nie udało się uruchomić płatności. Spróbuj ponownie za chwilę.', 502);
  }
}

export const dynamic = 'force-dynamic';
