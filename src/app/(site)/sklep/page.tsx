import type { Metadata } from 'next';
import { Head, PageHero, Rv, ShopCountdown } from '@/components/Sections';
import { LevitatingBox } from '@/components/LevitatingBox';
import { ProductCard } from '@/components/ProductCard';
import { Icon } from '@/components/Icons';
import { getProducts, getSettings, shopState } from '@/lib/content';
import { effectiveStatus } from '@/content/shop';
import { BRAND_PILLARS } from '@/content/site';

export const metadata: Metadata = { title: 'Sklep', description: 'Oficjalny sklep ARMIA MATRIXA™: limitowane dropy, pre-ordery i produkty #TEAMMATRIX.' };

export default async function Sklep() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const shop = shopState(products, settings);
  const list = products.filter((p) => effectiveStatus(p) !== 'closed');
  const icons = ['clock', 'shield', 'glove', 'users'];
  return (
    <>
      <PageHero center eyebrow="Oficjalny sklep" title={<>Noś to, <span className="glowtext">co tworzymy razem</span></>} text="Oficjalne produkty ARMIA MATRIXA™ dla ludzi, którzy chcą być częścią tej historii nie tylko podczas walk." />
      <LevitatingBox products={products} />
      {list.length > 0 && (
        <section className="sec-tight" id="produkty"><div className="wrap">
          <Head eyebrow="Dostępne teraz" title={<>Produkty <span className="glowtext">w sprzedaży</span></>} />
          <div className="pgrid" data-n={Math.min(list.length, 3)}>{list.map((p, i) => <Rv key={p.slug} from={i % 2 ? 'r' : 'l'}><ProductCard p={p} /></Rv>)}</div>
        </div></section>
      )}
      <ShopCountdown settings={settings} nextDropAt={shop.nextDropAt} />
      <section className="sec-tight"><div className="wrap">
        <Head center title={<>To nie jest tylko <span className="glowtext">produkt</span></>} text="Każda rzecz z logo Armii wspiera sportową drogę MATRIXA." />
        <div className="grid g4">{BRAND_PILLARS.map((b, i) => <div key={b.title} className="card card-hover icard"><span className="sq"><Icon n={icons[i]} size={23} /></span><h3 className="h3" style={{ fontSize: 17 }}>{b.title}</h3><p>{b.text}</p></div>)}</div>
      </div></section>
    </>
  );
}
