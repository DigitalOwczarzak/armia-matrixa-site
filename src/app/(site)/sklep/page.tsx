import type { Metadata } from 'next';
import { BoxStatus, FaqSection, Head, PageHero, Rv, ShopCountdown } from '@/components/Sections';
import { LevitatingBox } from '@/components/LevitatingBox';
import { ProductCard } from '@/components/ProductCard';
import { getProducts, getSettings, shopState } from '@/lib/content';
import { effectiveStatus } from '@/content/shop';
import { BRAND_PILLARS, FAQ_SHOP } from '@/content/site';

export const metadata: Metadata = { title: 'Sklep', description: 'Oficjalny sklep ARMIA MATRIXA™: limitowane dropy, pre-ordery i produkty #TEAMMATRIX.' };

export default async function Sklep() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const shop = shopState(products, settings);
  const open = products.filter((p) => effectiveStatus(p) === 'open');
  const upcoming = products.filter((p) => effectiveStatus(p) === 'upcoming');
  const archive = products.filter((p) => effectiveStatus(p) === 'closed');
  return (
    <>
      <PageHero eyebrow="ARMIA MATRIXA™ · Oficjalny sklep" title={<>Noś to, <span className="glowtext">co tworzymy razem</span></>} text="Oficjalne produkty ARMIA MATRIXA™ powstają dla ludzi, którzy chcą być częścią tej historii nie tylko podczas walk. Sprawdź aktualny drop i wybierz swój element ARMII." />
      {open.length > 0 && (
        <section className="sec-tight"><div className="wrap">
          <Rv><Head eyebrow="Pre-order trwa" title={<>Aktualny <span className="glowtext">drop</span></>} /></Rv>
          <div className="pgrid">{open.map((p) => <Rv key={p.slug}><ProductCard p={p} /></Rv>)}</div>
        </div></section>
      )}
      {upcoming.length > 0 && (
        <section className="sec-tight"><div className="wrap">
          <Rv><Head eyebrow="Wkrótce" title={<>Nadchodzące <span className="glowtext">produkty</span></>} /></Rv>
          <div className="pgrid">{upcoming.map((p) => <Rv key={p.slug}><ProductCard p={p} /></Rv>)}</div>
        </div></section>
      )}
      <LevitatingBox href="/sklep/limitowany-box" cta="Szczegóły BOXa" />
      {!shop.isOpen && <ShopCountdown settings={settings} nextDropAt={shop.nextDropAt} shopOpen={false} />}
      {!shop.isOpen && <BoxStatus progress={settings.box_progress} />}
      {archive.length > 0 && (
        <section className="sec"><div className="wrap">
          <Rv><Head eyebrow="Archiwum dropów" title={<>Zakończone <span className="glowtext">pre-ordery</span></>} text="Te produkty były dostępne w ramach limitowanych dropów. Ewentualna dostępność po zakończeniu dropu zależy od kolejnych decyzji dotyczących kolekcji." /></Rv>
          <div className="pgrid">{archive.map((p) => <Rv key={p.slug}><ProductCard p={p} /></Rv>)}</div>
        </div></section>
      )}
      <section className="sec-tight"><div className="wrap">
        <Rv><Head center eyebrow="ARMIA MATRIXA™ · Limitowana edycja" title={<>To nie jest tylko <span className="glowtext">produkt</span></>} text="To część historii ARMII MATRIXA™. Limitowana kolekcja stworzona dla ludzi, którzy chcą być częścią drogi, sportu i świata #TEAMMATRIX." /></Rv>
        <div className="grid g4">{BRAND_PILLARS.map((b, i) => <Rv key={b.title} d={i * 0.07}><div className="card" style={{ height: '100%' }}><h3 className="h3" style={{ marginBottom: 10 }}>{b.title}</h3><p className="muted" style={{ margin: 0 }}>{b.text}</p></div></Rv>)}</div>
      </div></section>
      <FaqSection items={FAQ_SHOP} title={<>Wszystko, co warto wiedzieć <span className="glowtext">przed zamówieniem</span></>} />
    </>
  );
}
