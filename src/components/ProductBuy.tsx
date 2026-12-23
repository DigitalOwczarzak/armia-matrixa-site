'use client';
import { useRef, useState } from 'react';
import { useCart } from '@/components/Cart';
import type { Product } from '@/content/shop';

export function ProductBuy({ p }: { p: Pick<Product, 'slug' | 'name' | 'sizes' | 'price_cents' | 'images' | 'free_shipping'> }) {
  const { add } = useCart();
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : '');
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const btn = useRef<HTMLButtonElement>(null);
  const go = () => {
    if (p.sizes.length && !size) { setErr('Wybierz rozmiar.'); return; }
    if (p.price_cents == null) return;
    setErr(''); setDone(true);
    add({ slug: p.slug, name: p.name, size, qty, price_cents: p.price_cents, image: p.images[0] || '', free_shipping: p.free_shipping }, document.getElementById('pdp-img') ?? btn.current);
    setTimeout(() => setDone(false), 1600);
  };

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      {p.sizes.length > 0 && (
        <div>
          <div className="lbl" style={{ marginBottom: 10 }}>Rozmiar</div>
          <div className="chips" role="radiogroup" aria-label="Rozmiar">
            {p.sizes.map((s) => <button key={s} type="button" role="radio" aria-checked={size === s} className={'chip' + (size === s ? ' on' : '')} onClick={() => { setSize(s); setErr(''); }}>{s}</button>)}
          </div>
        </div>
      )}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="qty"><button type="button" aria-label="Mniej" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button><span>{qty}</span><button type="button" aria-label="Więcej" onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button></div>
        <button type="button" ref={btn} className="btn btn-primary" onClick={go} style={{ flex: '1 1 220px' }}>{done ? 'Dodano' : 'Dodaj do koszyka'}</button>
      </div>
      <div className="msg err" role="alert">{err}</div>
    </div>
  );
}
