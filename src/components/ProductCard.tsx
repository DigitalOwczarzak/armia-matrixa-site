import Link from 'next/link';
import { effectiveStatus, money, type Product } from '@/content/shop';
import { QuickAdd } from '@/components/QuickAdd';

export const STATUS_LABEL = { draft: 'Szkic', upcoming: 'Wkrótce', open: 'Pre-order trwa', closed: 'Sprzedaż zakończona' } as const;

export function ProductCard({ p }: { p: Product }) {
  const st = effectiveStatus(p);
  return (
    <div className="card card-hover pcard">
      <Link href={`/sklep/${p.slug}`} className="pcard-link" aria-label={p.name}>
        <div className="pcard-img">
          <span className={'pcard-badge tag ' + (st === 'open' ? 'blue' : '')} style={st === 'closed' ? { background: 'var(--veil)' } : undefined}>{STATUS_LABEL[st]}</span>
          {p.images[0] ? <img src={p.images[0]} alt={p.name} loading="lazy" /> : <div className="pcard-ph">{p.drop_name || 'ARMIA MATRIXA™'}</div>}
        </div>
        <div className="pcard-body">
          <span className="num">{p.drop_name}</span>
          <h3>{p.name}</h3>
          <div className="price">{p.price_cents != null ? money(p.price_cents) : <span className="muted" style={{ fontSize: 14, fontWeight: 700 }}>Cena w kolejnym dropie</span>}{p.compare_cents ? <s>{money(p.compare_cents)}</s> : null}</div>
        </div>
      </Link>
      {st === 'open' && <QuickAdd p={p} />}
    </div>
  );
}
