'use client';
import Link from 'next/link';
import { createElement, useEffect, useMemo, useState, type FormEvent } from 'react';
import { CartLines, useCart } from '@/components/Cart';
import { SHIPPING, money, type ShippingId } from '@/content/shop';

const GEO = process.env.NEXT_PUBLIC_INPOST_GEOWIDGET_TOKEN || '';

// Mapa paczkomatów InPost (Geowidget). Bez tokenu działa ręczne wpisanie kodu.
function LockerPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [addr, setAddr] = useState('');
  useEffect(() => {
    if (!GEO || !open) return;
    if (!document.getElementById('inpost-gw-css')) {
      const l = document.createElement('link'); l.id = 'inpost-gw-css'; l.rel = 'stylesheet'; l.href = 'https://geowidget.inpost.pl/inpost-geowidget.css'; document.head.appendChild(l);
      const sc = document.createElement('script'); sc.src = 'https://geowidget.inpost.pl/inpost-geowidget.js'; sc.defer = true; document.head.appendChild(sc);
    }
    (window as unknown as Record<string, unknown>).amInpost = (pt: { name: string; address?: { line1?: string; line2?: string } }) => {
      onChange(pt.name); setAddr([pt.address?.line1, pt.address?.line2].filter(Boolean).join(', ')); setOpen(false);
    };
  }, [open, onChange]);
  return (
    <div className="field">
      <label htmlFor="o-locker">Paczkomat InPost</label>
      {GEO && <button type="button" className="btn btn-sm" onClick={() => setOpen(true)} style={{ justifySelf: 'start' }}>{value ? 'Zmień paczkomat na mapie' : 'Wybierz paczkomat na mapie'}</button>}
      <input id="o-locker" name="locker" required placeholder="np. KRA01M" maxLength={20} pattern="[A-Za-z0-9\-]{4,20}" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} />
      {addr && <small className="muted">{addr}</small>}
      {!GEO && <small className="muted">Wpisz kod paczkomatu z aplikacji InPost lub z mapy paczkomatów.</small>}
      {open && (
        <div className="search-veil on" style={{ alignItems: 'center', padding: 12 }} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)} role="dialog" aria-modal="true" aria-label="Wybierz paczkomat">
          <div className="search-box" style={{ width: 'min(1000px,100%)', height: 'min(86vh,720px)', padding: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px' }}><b>Wybierz paczkomat</b><button type="button" className="ibtn" onClick={() => setOpen(false)} aria-label="Zamknij"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
            <div style={{ flex: 1, minHeight: 0 }}>{createElement('inpost-geowidget', { onpoint: 'amInpost', token: GEO, language: 'pl', config: 'parcelCollect', style: { display: 'block', height: '100%' } })}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Checkout({ user }: { user: { name: string; email: string; phone: string } | null }) {
  const { lines, subtotal } = useCart();
  const [ship, setShip] = useState<ShippingId>('inpost');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [locker, setLocker] = useState('');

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
          {ship === 'inpost' && <LockerPicker value={locker} onChange={setLocker} />}
          {ship === 'pickup' && <div className="notice">Odbiór osobisty w klubie Spartan Chorzów. Poinformujemy Cię e-mailem, gdy zamówienie będzie gotowe.</div>}
        </div>
        <div className="card form">
          <label className="check"><input type="checkbox" name="terms" required /><span>Akceptuję <Link href="/regulamin" target="_blank" style={{ textDecoration: 'underline' }}>regulamin sklepu</Link> i <Link href="/polityka-prywatnosci" target="_blank" style={{ textDecoration: 'underline' }}>politykę prywatności</Link>. Produkty z pre-orderu wysyłamy po zakończeniu produkcji, zgodnie z terminem przy produkcie.</span></label>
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
