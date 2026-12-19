'use client';
import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import { CartLines, useCart } from '@/components/Cart';
import { SHIPPING, money, type ShippingId } from '@/content/shop';

export function Checkout({ user }: { user: { name: string; email: string; phone: string } | null }) {
  const { lines, subtotal } = useCart();
  const [ship, setShip] = useState<ShippingId>('inpost');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const method = SHIPPING.find((s) => s.id === ship)!;
  const freeShip = lines.some((l) => l.free_shipping);
  const shipping = ship === 'inpost' && freeShip ? 0 : method.price_cents;
  const total = subtotal + shipping;
  const empty = useMemo(() => lines.length === 0, [lines]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const f = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const r = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: lines.map((l) => ({ slug: l.slug, size: l.size, qty: l.qty })), shipping: ship, ...f }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.message || 'Nie udało się złożyć zamówienia.');
      window.location.href = j.url;
    } catch (er) {
      setErr(er instanceof Error ? er.message : 'Błąd zamówienia.');
      setBusy(false);
    }
  };

  if (empty) return <div className="notice">Twój koszyk jest pusty. <Link href="/sklep" className="link-arrow" style={{ marginLeft: 8 }}>Wróć do sklepu →</Link></div>;

  return (
    <form onSubmit={submit} className="grid" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', alignItems: 'start' }}>
      <div className="grid">
        <div className="card form">
          <h2 className="h3">Twoje dane</h2>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="row2">
            <div className="field"><label htmlFor="o-name">Imię i nazwisko</label><input id="o-name" name="name" required defaultValue={user?.name} autoComplete="name" maxLength={120} /></div>
            <div className="field"><label htmlFor="o-phone">Telefon (do paczkomatu)</label><input id="o-phone" name="phone" type="tel" required defaultValue={user?.phone} autoComplete="tel" maxLength={30} /></div>
          </div>
          <div className="field"><label htmlFor="o-mail">E-mail</label><input id="o-mail" name="email" type="email" required defaultValue={user?.email} autoComplete="email" maxLength={160} /></div>
        </div>
        <div className="card form">
          <h2 className="h3">Dostawa</h2>
          {SHIPPING.map((s) => (
            <label key={s.id} className="check" style={{ padding: 16, border: '1px solid ' + (ship === s.id ? 'var(--blue)' : 'var(--line-strong)'), borderRadius: 14, color: 'var(--text)', alignItems: 'center' }}>
              <input type="radio" name="ship" checked={ship === s.id} onChange={() => setShip(s.id)} style={{ marginTop: 0 }} />
              <span style={{ flex: 1, fontWeight: 700 }}>{s.label}</span>
              <b>{s.id === 'inpost' && freeShip ? 'Gratis' : money(s.price_cents)}</b>
            </label>
          ))}
          {ship === 'inpost' && (
            <div className="field"><label htmlFor="o-locker">Kod paczkomatu InPost</label><input id="o-locker" name="locker" required placeholder="np. KRA01M" maxLength={20} pattern="[A-Za-z0-9\-]{4,20}" /><small className="muted">Znajdziesz go w aplikacji InPost lub na mapie paczkomatów.</small></div>
          )}
          {ship === 'pickup' && <div className="notice">Odbiór osobisty w klubie Spartan Chorzów. Poinformujemy Cię e-mailem, gdy zamówienie będzie gotowe.</div>}
        </div>
        <div className="card form">
          <label className="check"><input type="checkbox" name="terms" required /><span>Akceptuję <Link href="/regulamin" target="_blank" style={{ textDecoration: 'underline' }}>regulamin sklepu</Link> i <Link href="/polityka-prywatnosci" target="_blank" style={{ textDecoration: 'underline' }}>politykę prywatności</Link>. Rozumiem, że zamawiam w formule pre-order: produkt nie jest wysyłany od razu.</span></label>
        </div>
      </div>
      <div className="card" style={{ position: 'sticky', top: 96 }}>
        <h2 className="h3" style={{ marginBottom: 12 }}>Zamówienie</h2>
        <CartLines editable={false} />
        <div className="sumrow" style={{ marginTop: 10 }}><span className="muted">Produkty</span><span>{money(subtotal)}</span></div>
        <div className="sumrow"><span className="muted">Dostawa</span><span>{shipping === 0 ? 'Gratis' : money(shipping)}</span></div>
        <div className="sumrow total"><span>Razem</span><span>{money(total)}</span></div>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 18 }} disabled={busy}>{busy ? 'Przekierowuję do płatności…' : 'Zamawiam i płacę'}</button>
        <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>Płatność: karta, BLIK lub Przelewy24 (Stripe). Ceny końcowe weryfikuje serwer w chwili zamówienia.</p>
        <div className="msg err" role="alert">{err}</div>
      </div>
    </form>
  );
}
