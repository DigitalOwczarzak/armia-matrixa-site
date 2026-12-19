'use client';
import Link from 'next/link';
import { CartLines, useCart } from '@/components/Cart';
import { money } from '@/content/shop';

export function CartPage() {
  const { lines, subtotal } = useCart();
  return (
    <div className="grid g2" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }}>
      <div className="card"><CartLines /></div>
      <div className="card" style={{ position: 'sticky', top: 96 }}>
        <h2 className="h3" style={{ marginBottom: 16 }}>Podsumowanie</h2>
        <div className="sumrow"><span className="muted">Produkty</span><span>{money(subtotal)}</span></div>
        <div className="sumrow"><span className="muted">Dostawa</span><span className="muted">w następnym kroku</span></div>
        <div className="sumrow total"><span>Razem</span><span>{money(subtotal)}</span></div>
        <Link href="/zamowienie" className={'btn btn-primary' + (lines.length ? '' : ' is-disabled')} style={{ width: '100%', marginTop: 18 }}>Przejdź do zamówienia</Link>
        <Link href="/sklep" className="link-arrow" style={{ marginTop: 16 }}>← Wróć do sklepu</Link>
      </div>
    </div>
  );
}
