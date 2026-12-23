import Link from 'next/link';
import { effectiveStatus, money, type Product } from '@/content/shop';
import { QuickAdd } from '@/components/QuickAdd';

export const STATUS_LABEL = { draft: 'Szkic', upcoming: 'Wkrótce', open: 'Dostępny', closed: 'Sprzedaż zakończona' } as const;

export function ProductCard({ p }: { p: Product }) {
  const st = effectiveStatus(p);
  return (
    <div className="card card-hover pcard">
      <Link href={`/sklep/${p.slug}`} className="pcard-link" aria-label={p.name}>
        <div className="pcard-img">
          <span className={'pcard-badge tag ' + (st === 'open' ? 'blue' : '')}>{STATUS_LABEL[st]}</span>
          {p.images[0] ? <img src={p.images[0]} alt={p.name} loading="lazy" className={p.slug.includes('box') ? 'is-cut' : ''} /> : <div className="pcard-ph">{p.drop_name || 'ARMIA MATRIXA™'}</div>}
        </div>
        <div className="pcard-body">
          <h3 className="h3">{p.name}</h3>
          <p className="muted">{p.tagline}</p>
          <div className="price">{p.price_cents != null ? money(p.price_cents) : 'Cena wkrótce'}{p.compare_cents ? <s>{money(p.compare_cents)}</s> : null}</div>
        </div>
      </Link>
      {st === 'open' ? <QuickAdd p={p} /> : <Link href={`/sklep/${p.slug}`} className="btn btn-sm">Zobacz szczegóły</Link>}
    </div>
  );
}
