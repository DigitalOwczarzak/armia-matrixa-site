'use client';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { money } from '@/content/shop';

export type CartLine = { key: string; slug: string; name: string; size: string; qty: number; price_cents: number; image: string; free_shipping: boolean };
type Ctx = { lines: CartLine[]; count: number; subtotal: number; open: boolean; setOpen: (v: boolean) => void; add: (l: Omit<CartLine, 'key'>) => void; setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void };
const CartCtx = createContext<Ctx | null>(null);
const KEY = 'am-cart-v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch { /* pusty koszyk */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ } }, [lines, ready]);

  const add = useCallback((l: Omit<CartLine, 'key'>) => {
    const key = `${l.slug}::${l.size}`;
    setLines((cur) => {
      const hit = cur.find((x) => x.key === key);
      if (hit) return cur.map((x) => (x.key === key ? { ...x, qty: Math.min(10, x.qty + l.qty) } : x));
      return [...cur, { ...l, key }];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((key: string, qty: number) => setLines((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty: Math.min(10, qty) } : x)))), []);
  const remove = useCallback((key: string) => setLines((c) => c.filter((x) => x.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(() => ({
    lines, open, setOpen, add, setQty, remove, clear,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.qty * l.price_cents, 0),
  }), [lines, open, add, setQty, remove, clear]);

  return <CartCtx.Provider value={value}>{children}<CartDrawer /></CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('CartProvider missing');
  return c;
}

export function CartLines({ editable = true }: { editable?: boolean }) {
  const { lines, setQty, remove } = useCart();
  if (!lines.length) return <p className="muted">Koszyk jest pusty.</p>;
  return (
    <div>
      {lines.map((l) => (
        <div className="cart-line" key={l.key}>
          {l.image ? <img src={l.image} alt="" /> : <div className="cart-thumb" />}
          <div>
            <b>{l.name}</b>
            <small>{l.size ? `Rozmiar: ${l.size}` : 'Rozmiar uniwersalny'}</small>
            <small>{money(l.price_cents)}</small>
            {editable && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <div className="qty" style={{ height: 36 }}>
                  <button type="button" aria-label="Mniej" onClick={() => setQty(l.key, l.qty - 1)} style={{ width: 34 }}>−</button>
                  <span>{l.qty}</span>
                  <button type="button" aria-label="Więcej" onClick={() => setQty(l.key, l.qty + 1)} style={{ width: 34 }}>+</button>
                </div>
                <button type="button" className="rm" onClick={() => remove(l.key)}>Usuń</button>
              </div>
            )}
          </div>
          <b>{money(l.price_cents * l.qty)}</b>
        </div>
      ))}
    </div>
  );
}

function CartDrawer() {
  const { open, setOpen, count, subtotal } = useCart();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);
  return (
    <>
      <div className={'drawer-veil' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <aside className={'drawer' + (open ? ' on' : '')} aria-hidden={!open} aria-label="Koszyk">
        <div className="drawer-head"><span>Koszyk ({count})</span><button className="ibtn" onClick={() => setOpen(false)} aria-label="Zamknij"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
        <div className="drawer-body"><CartLines /></div>
        <div className="drawer-foot">
          <div className="sumrow total"><span>Produkty</span><span>{money(subtotal)}</span></div>
          <Link href="/koszyk" className="btn" onClick={() => setOpen(false)}>Zobacz koszyk</Link>
          <Link href="/zamowienie" className={'btn btn-primary' + (count ? '' : ' is-disabled')} onClick={() => setOpen(false)}>Do kasy</Link>
        </div>
      </aside>
    </>
  );
}
