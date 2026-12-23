import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Countdown } from '@/components/Countdown';
import { NotifyForm } from '@/components/Forms';
import { ProductBuy } from '@/components/ProductBuy';
import { ProductCard, STATUS_LABEL } from '@/components/ProductCard';
import { BoxStage } from '@/components/LevitatingBox';
import { Icon } from '@/components/Icons';
import { Head, Rv } from '@/components/Sections';
import { getProduct, getProducts } from '@/lib/content';
import { effectiveStatus, money } from '@/content/shop';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 160), openGraph: p.images[0] ? { images: [p.images[0]] } : undefined } : {};
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProduct(slug), getProducts()]);
  if (!p) notFound();
  const st = effectiveStatus(p), isBox = p.slug.includes('box');
  const others = all.filter((x) => x.slug !== p.slug && effectiveStatus(x) !== 'closed').slice(0, 3);
  return (
    <>
      <section className="ph" style={{ paddingBottom: 40 }}>
        <div className="halo l" aria-hidden="true" />
        <div className="wrap">
          <nav className="crumbs" aria-label="Ścieżka"><Link href="/">Start</Link><Icon n="right" size={12} /><Link href="/sklep">Sklep</Link><Icon n="right" size={12} /><span>{p.name}</span></nav>
          <div className="pdp">
            <Rv from="l" className="pdp-l">{p.images[0] ? <BoxStage id="pdp-img" src={p.images[0]} alt={p.name} cut={isBox} /> : <div className="pcard-ph">{p.drop_name}</div>}</Rv>
            <Rv from="r" d={0.08}>
              <div className="tagrow" style={{ margin: '0 0 16px' }}><span className={'tag ' + (st === 'open' ? 'blue' : '')}>{STATUS_LABEL[st]}</span><span className="tag">{p.drop_name}</span></div>
              <h1 className="h2">{p.name}</h1>
              <div className="price" style={{ fontSize: 32, margin: '16px 0 14px' }}>{p.price_cents != null ? money(p.price_cents) : 'Cena wkrótce'}{p.compare_cents ? <s>{money(p.compare_cents)}</s> : null}</div>
              <p className="muted">{p.description}</p>
              {p.includes.length > 0 && <><h2 className="h3" style={{ fontSize: 16, margin: '22px 0 12px' }}>W zestawie</h2><ul className="inc inc-s">{p.includes.map((i) => <li key={i}><Icon n="check" size={17} />{i}</li>)}</ul></>}
              <div style={{ marginTop: 26 }}>
                {st === 'open' && p.price_cents != null ? (
                  <>
                    <ProductBuy p={p} />
                    {p.ends_at && <div className="notice" style={{ marginTop: 18 }}><div className="lbl" style={{ marginBottom: 10 }}>Pre-order kończy się za</div><Countdown target={p.ends_at} doneText="Pre-order zakończony" /></div>}
                  </>
                ) : st === 'upcoming' ? (
                  <div className="glass" style={{ padding: 22 }}>
                    {p.starts_at && <><div className="lbl" style={{ marginBottom: 10 }}>Start sprzedaży za</div><Countdown target={p.starts_at} /></>}
                    <div style={{ marginTop: 18 }}><NotifyForm source={'produkt:' + p.slug} /></div>
                  </div>
                ) : (
                  <div className="glass" style={{ padding: 22 }}><h2 className="h3">Ta edycja jest wyprzedana</h2><p className="muted" style={{ margin: '8px 0 16px' }}>Zostaw e-mail, a damy znać, gdy ruszy kolejny BOX.</p><NotifyForm source={'produkt:' + p.slug} /></div>
                )}
              </div>
              <ul className="trust"><li><Icon n="truck" size={18} />{st === 'open' && p.ships_text ? p.ships_text : 'InPost Paczkomaty'}</li><li><Icon n="pin" size={18} />Odbiór: Spartan Chorzów</li><li><Icon n="card" size={18} />Bezpieczna płatność</li></ul>
            </Rv>
          </div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="sec-tight"><div className="wrap">
          <Head title={<>Zobacz <span className="glowtext">także</span></>} />
          <div className="pgrid" data-n={Math.min(others.length, 3)}>{others.map((o) => <Rv key={o.slug}><ProductCard p={o} /></Rv>)}</div>
        </div></section>
      )}
    </>
  );
}
