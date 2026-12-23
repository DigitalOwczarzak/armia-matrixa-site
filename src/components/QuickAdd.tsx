'use client';
import { useRef, useState } from 'react';
import { useCart } from '@/components/Cart';
import { Icon } from '@/components/Icons';
import type { Product } from '@/content/shop';

/** Szybkie dodanie do koszyka z karty produktu (z wyborem rozmiaru, gdy jest wymagany). */
export function QuickAdd({ p }: { p: Pick<Product, 'slug' | 'name' | 'sizes' | 'price_cents' | 'images' | 'free_shipping'> }) {
  const { add } = useCart();
  const [pick, setPick] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  if (p.price_cents == null) return null;
  const put = (size: string) => {
    add({ slug: p.slug, name: p.name, size, qty: 1, price_cents: p.price_cents as number, image: p.images[0] || '', free_shipping: p.free_shipping }, root.current?.closest('.pcard')?.querySelector<HTMLElement>('.pcard-img'));
    setPick(false); setDone(true); setTimeout(() => setDone(false), 1400);
  };
  const click = () => (p.sizes.length > 1 ? setPick(!pick) : put(p.sizes[0] ?? ''));
  return (
    <div className="qa" ref={root}>
      {pick && <div className="qa-sizes" role="group" aria-label="Wybierz rozmiar">{p.sizes.map((s) => <button type="button" key={s} className="chip" onClick={() => put(s)}>{s}</button>)}</div>}
      <button type="button" className="btn btn-primary btn-sm qa-btn" onClick={click} aria-expanded={pick}>
        <Icon n={done ? 'check' : 'cart'} size={15} />{done ? 'Dodano' : pick ? 'Wybierz rozmiar' : 'Do koszyka'}
      </button>
    </div>
  );
}
