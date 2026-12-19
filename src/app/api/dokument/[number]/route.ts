import { currentAdmin, currentUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { esc } from '@/lib/mail';
import { money } from '@/content/shop';
import { SITE } from '@/content/site';

const ST: Record<string, string> = { pending: 'Oczekuje na płatność', paid: 'Opłacone', packed: 'Spakowane', shipped: 'Wysłane', delivered: 'Dostarczone', cancelled: 'Anulowane', refunded: 'Zwrócone' };

// Wydruk potwierdzenia zamówienia (nie jest fakturą VAT). Dostęp: administrator albo właściciel zamówienia.
export async function GET(_req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const [admin, user] = await Promise.all([currentAdmin().catch(() => null), currentUser().catch(() => null)]);
  if (!admin && !user) return new Response('Zaloguj się, aby zobaczyć dokument.', { status: 401 });
  const o = await one<Record<string, any>>('SELECT * FROM orders WHERE number=$1', [number.toUpperCase()]);
  if (!o) return new Response('Nie znaleziono zamówienia.', { status: 404 });
  if (!admin && !(user && (o.user_id === user.id || String(o.email).toLowerCase() === user.email.toLowerCase()))) return new Response('Brak dostępu.', { status: 403 });
  const items = (o.items as { name: string; size?: string; qty: number; price_cents: number }[]).map((i) => `<tr><td>${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ''}</td><td class="r">${i.qty}</td><td class="r">${money(i.price_cents)}</td><td class="r">${money(i.price_cents * i.qty)}</td></tr>`).join('');
  const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Potwierdzenie zamówienia ${esc(o.number)}</title><meta name="robots" content="noindex">
<style>body{font:14px/1.5 Arial,sans-serif;color:#0a1530;max-width:760px;margin:32px auto;padding:0 20px}h1{font-size:22px;margin:0}.h{display:flex;justify-content:space-between;border-bottom:3px solid #1668ff;padding-bottom:14px;margin-bottom:20px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{padding:9px 8px;border-bottom:1px solid #d5def0;text-align:left}th{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#4a5f8a}.r{text-align:right}.t td{font-weight:700;border-top:2px solid #0a1530}small{color:#4a5f8a}.b{display:inline-block;padding:3px 10px;background:#1668ff;color:#fff;font-size:12px;font-weight:700}@media print{.np{display:none}}</style></head><body>
<div class="h"><div><b style="font-size:13px;letter-spacing:.18em;color:#1668ff">ARMIA MATRIXA™</b><h1>Potwierdzenie zamówienia ${esc(o.number)}</h1></div><div class="r"><span class="b">${esc(ST[o.status] ?? o.status)}</span><br><small>${new Date(o.created_at).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</small></div></div>
<p><b>Kupujący:</b> ${esc(o.name)}<br>${esc(o.email)} · ${esc(o.phone)}<br><b>Dostawa:</b> ${o.shipping_method === 'inpost' ? `InPost Paczkomat ${esc(o.locker)}` : 'Odbiór osobisty: klub Spartan Chorzów'}${o.tracking ? `<br><b>Nr przesyłki:</b> ${esc(o.tracking)}` : ''}</p>
<table><thead><tr><th>Produkt</th><th class="r">Ilość</th><th class="r">Cena</th><th class="r">Wartość</th></tr></thead><tbody>${items}
<tr><td colspan="3" class="r">Produkty</td><td class="r">${money(o.subtotal_cents)}</td></tr><tr><td colspan="3" class="r">Dostawa</td><td class="r">${money(o.shipping_cents)}</td></tr><tr class="t"><td colspan="3" class="r">Razem</td><td class="r">${money(o.total_cents)}</td></tr></tbody></table>
<p><small>Dokument potwierdza złożenie zamówienia w sklepie ${esc(SITE.name)} (${esc(SITE.url)}) i nie jest fakturą VAT. W sprawie faktury napisz na ${esc(SITE.email)}.</small></p>
<p class="np"><button onclick="print()" style="padding:10px 18px;background:#1668ff;color:#fff;border:0;font-weight:700;cursor:pointer">Drukuj / zapisz jako PDF</button></p></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
