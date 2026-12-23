import Link from 'next/link';
import { Rv } from '@/components/Sections';
import { Icon } from '@/components/Icons';
import { effectiveStatus, money, type Product } from '@/content/shop';

/** Aktualny BOX: lewituje po lewej, opis i zawartość wjeżdżają z prawej. */
export function LevitatingBox({ products }: { products: Product[] }) {
  const p = products.find((x) => x.slug.includes('box'));
  if (!p) return null;
  const st = effectiveStatus(p), icons = ['star', 'snow', 'bolt', 'doc', 'spark', 'box'];
  return (
    <section className="sec box-sec">
      <div className="halo l" aria-hidden="true" />
      <div className="wrap split">
        <Rv from="l"><Link href={`/sklep/${p.slug}`} aria-label={p.name}><BoxStage src={p.images[0] || '/img/box.webp'} alt={p.name} /></Link></Rv>
        <div>
          <Rv from="t"><div className="eyebrow">Aktualny BOX</div></Rv>
          <Rv from="r" d={0.06}><h2 className="h2">Wszystko, co <span className="glowtext">musi mieć Armia</span></h2></Rv>
          <Rv from="r" d={0.12}><p className="lead" style={{ margin: '16px 0 24px' }}>Limitowany pakiet dla ludzi, którzy są częścią #TEAMMATRIX.</p></Rv>
          <ul className="inc">{p.includes.map((t, i) => <li key={t} className="rv rv-r" style={{ '--d': `${0.16 + i * 0.06}s` } as React.CSSProperties}><Icon n={icons[i % icons.length]} size={19} />{t}</li>)}</ul>
          <Rv d={0.4}><div className="box-buy"><div className="price">{money(p.price_cents)}</div><Link href={`/sklep/${p.slug}`} className="btn btn-primary">{st === 'open' ? 'Zamów BOX' : 'Zobacz BOX'}</Link>{st === 'closed' && <span className="muted">Ta edycja jest już wyprzedana.</span>}</div></Rv>
        </div>
      </div>
    </section>
  );
}

export function BoxStage({ src, alt, id, cut = true }: { src: string; alt: string; id?: string; cut?: boolean }) {
  return (
    <div className={'lev' + (cut ? '' : ' lev-photo')}>
      <div className="lev-ring" aria-hidden="true" />
      <img id={id} className="lev-img" src={src} alt={alt} />
      <div className="lev-sh" aria-hidden="true" />
    </div>
  );
}
