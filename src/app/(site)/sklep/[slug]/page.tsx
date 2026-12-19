import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Countdown } from '@/components/Countdown';
import { NotifyForm } from '@/components/Forms';
import { ProductBuy } from '@/components/ProductBuy';
import { ProductCard, STATUS_LABEL } from '@/components/ProductCard';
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
  const st = effectiveStatus(p);
  const others = all.filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <div className="crumbs"><Link href="/sklep">Sklep</Link> / {p.name}</div>
          <div className="pdp">
            <Rv className="pdp-gallery">
              <div className="pdp-main">{p.images[0] ? <img src={p.images[0]} alt={p.name} /> : <div className="pcard-ph">{p.drop_name}</div>}</div>
            </Rv>
            <Rv d={0.1}>
              <div className="tagrow" style={{ margin: '0 0 16px' }}><span className={'tag ' + (st === 'open' ? 'blue' : '')}>{STATUS_LABEL[st]}</span><span className="tag">{p.drop_name}</span></div>
              <h1 className="h2" style={{ fontSize: 'clamp(28px,4vw,52px)' }}>{p.name}</h1>
              <p className="muted" style={{ margin: '14px 0 18px' }}>{p.tagline}</p>
              <div className="price" style={{ fontSize: 34, marginBottom: 20 }}>{p.price_cents != null ? money(p.price_cents) : 'Cena w kolejnym dropie'}{p.compare_cents ? <s>{money(p.compare_cents)}</s> : null}</div>
              <p>{p.description}</p>
              {p.includes.length > 0 && <ul className="list-check" style={{ margin: '20px 0 26px' }}>{p.includes.map((i) => <li key={i}>{i}</li>)}</ul>}
              {st === 'open' && p.price_cents != null ? (
                <>
                  <ProductBuy p={p} />
                  {p.ends_at && <div className="notice warn" style={{ marginTop: 22 }}><div className="lbl" style={{ marginBottom: 10 }}>Pre-order kończy się za</div><Countdown target={p.ends_at} doneText="Pre-order zakończony" /></div>}
                  {p.ships_text && <p className="muted" style={{ marginTop: 18, fontSize: 14 }}>Pre-order: produkt nie jest wysyłany od razu. {p.ships_text}{p.free_shipping ? ' · darmowa wysyłka' : ''}.</p>}
                </>
              ) : st === 'upcoming' ? (
                <div className="notice">
                  {p.starts_at && <><div className="lbl" style={{ marginBottom: 10 }}>Start sprzedaży za</div><Countdown target={p.starts_at} /></>}
                  <div style={{ marginTop: 18 }}><NotifyForm source={'produkt:' + p.slug} /></div>
                </div>
              ) : (
                <div className="notice"><b>Sprzedaż zakończona.</b><p className="muted" style={{ margin: '8px 0 16px' }}>Ten produkt był dostępny w ramach dropu „{p.drop_name}”. Zapisz się, a damy znać o kolejnym.</p><NotifyForm source={'produkt:' + p.slug} /></div>
              )}
            </Rv>
          </div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="sec"><div className="wrap">
          <Rv><Head eyebrow="Zobacz także" title={<>Pozostałe <span className="glowtext">produkty</span></>} /></Rv>
          <div className="pgrid">{others.map((o) => <Rv key={o.slug}><ProductCard p={o} /></Rv>)}</div>
        </div></section>
      )}
    </>
  );
}
