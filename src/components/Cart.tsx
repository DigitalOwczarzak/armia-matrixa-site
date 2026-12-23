'use client';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { money } from '@/content/shop';
import { Icon } from '@/components/Icons';

export type CartLine = { key: string; slug: string; name: string; size: string; qty: number; price_cents: number; image: string; free_shipping: boolean };
type Ctx = { lines: CartLine[]; count: number; subtotal: number; open: boolean; setOpen: (v: boolean) => void; add: (l: Omit<CartLine, 'key'>, from?: HTMLElement | null) => void; bump: number; setQty: (key: string, qty: number) => void; remove: (key: string) => void; clear: () => void };
const CartCtx = createContext<Ctx | null>(null);
const KEY = 'am-cart-v1';

function fly(image: string, from: HTMLElement | null): Promise<void> {
  const to = document.getElementById('cart-target');
  if (!from || !to || !image || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const size = Math.min(150, Math.max(90, a.width * 0.4));
  const x = Math.min(innerWidth - size, Math.max(0, a.left + a.width / 2 - size / 2)), y = Math.min(innerHeight - size, Math.max(70, a.top + a.height / 2 - size / 2));
  const dx = b.left + b.width / 2 - (x + size / 2), dy = b.top + b.height / 2 - (y + size / 2);
  const make = (cls: string, delay: number, op: number) => {
    const el = document.createElement('div'); el.className = 'fly ' + cls;
    el.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background-image:url("${encodeURI(image)}")`;
    document.body.appendChild(el);
    const fr = Array.from({ length: 21 }, (_, i) => {
      const p = i / 20, lift = -Math.sin(p * Math.PI) * Math.min(150, y * 0.5), s = 1.06 - 0.92 * p * p;
      return { transform: `translate(${dx * p}px, ${dy * p * p + lift}px) scale(${s}) rotate(${p * 200 * (dx > 0 ? 1 : -1)}deg)`, opacity: p > 0.92 ? 0 : op };
    });
    const an = el.animate(fr, { duration: 850, delay, easing: 'cubic-bezier(.45,.05,.5,1)', fill: 'backwards' });
    return an.finished.catch(() => {}).then(() => el.remove());
  };
  make('ghost', 70, 0.35); make('ghost', 130, 0.18);
  return make('', 0, 1) as Promise<void>;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch { /* pusty koszyk */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ } }, [lines, ready]);

  const [bump, setBump] = useState(0);
  const [note, setNote] = useState<Omit<CartLine, 'key'> | null>(null);
  const noteT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const add = useCallback((l: Omit<CartLine, 'key'>, from?: HTMLElement | null) => {
    const key = `${l.slug}::${l.size}`;
    setLines((cur) => {
      const hit = cur.find((x) => x.key === key);
      if (hit) return cur.map((x) => (x.key === key ? { ...x, qty: Math.min(10, x.qty + l.qty) } : x));
      return [...cur, { ...l, key }];
    });
    // Miniatura produktu leci łukiem do koszyka, koszyk podskakuje, a na dole pojawia się potwierdzenie.
    fly(l.image, from ?? null).then(() => {
      setBump((n) => n + 1); setNote(l);
      clearTimeout(noteT.current); noteT.current = setTimeout(() => setNote(null), 4200);
    });
  }, []);
  const setQty = useCallback((key: string, qty: number) => setLines((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty: Math.min(10, qty) } : x)))), []);
  const remove = useCallback((key: string) => setLines((c) => c.filter((x) => x.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(() => ({
    lines, open, setOpen, add, bump, setQty, remove, clear,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.qty * l.price_cents, 0),
  }), [lines, open, bump, add, setQty, remove, clear]);

  return <CartCtx.Provider value={value}>{children}<CartDrawer />
    <div className={'added' + (note ? ' on' : '')} role="status">
      {note && <>
        {note.image ? <img src={note.image} alt="" /> : <span className="sq"><Icon n="check" size={20} /></span>}
        <div><b>Dodano do koszyka</b><small>{note.name}{note.size ? ` · ${note.size}` : ''}</small></div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { setNote(null); setOpen(true); }}>Zobacz</button>
        <i className="added-bar" />
      </>}
    </div>
  </CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('CartProvider missing');
  return c;
}

export function CartLines({ editable = true }: { editable?: boolean }) {
  const { lines, setQty, remove } = useCart();
  if (!lines.length) return (
    <div className="empty"><span className="sq"><Icon n="cart" size={24} /></span><b>Koszyk jest pusty</b><p className="muted">Zajrzyj do sklepu i wybierz coś dla siebie.</p><Link href="/sklep" className="btn btn-sm">Przejdź do sklepu</Link></div>
  );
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
        <div className="drawer-head"><span>Koszyk ({count})</span><button className="ibtn" onClick={() => setOpen(false)} aria-label="Zamknij"><Icon n="close" size={21} /></button></div>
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
