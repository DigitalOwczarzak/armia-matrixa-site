import { CartProvider } from '@/components/Cart';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Cookies } from '@/components/Cookies';
import { TopBar } from '@/components/TopBar';
import { SponsorStrip } from '@/components/SponsorStrip';
import { GlobalFaq } from '@/components/GlobalFaq';
import { Assistant } from '@/components/Assistant';
import { TOPBAR } from '@/content/site';
import { Intro } from '@/components/Intro';
import { Snow } from '@/components/Snow';
import { ScrollProgress } from '@/components/ScrollProgress';
import { PwaInit } from '@/components/PwaInit';
import { Pulse } from '@/components/Pulse';
import { RefreshAt } from '@/components/RefreshAt';
import { getPartners, getProducts, getSettings, shopState } from '@/lib/content';
import { currentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [products, settings, user, partners] = await Promise.all([getProducts(), getSettings(), currentUser().catch(() => null), getPartners()]);
  const shop = shopState(products, settings);
  const now = Date.now();
  const edges = products.flatMap((p) => [p.starts_at, p.ends_at]).map((v) => (v ? Date.parse(v) : NaN)).concat(shop.nextDropAt ?? NaN).filter((t) => t > now);
  const nextEdge = edges.length ? Math.min(...edges) : null;
  return (
    <CartProvider>
      <Intro />
      {settings.pwa_enabled && <link rel="manifest" href="/manifest.webmanifest" />}
      {(settings.pwa_enabled || settings.push_enabled) && <PwaInit />}
      <TopBar items={settings.ticker?.length ? settings.ticker.map((t) => ({ i: 'spark', t })) : TOPBAR} />
      <Header nextDropAt={shop.nextDropAt} shopOpen={shop.isOpen} loggedIn={Boolean(user)} />
      <main id="main">{children}</main>
      <GlobalFaq />
      <SponsorStrip partners={partners} />
      <Footer />
      <RefreshAt at={nextEdge} />
      <Cookies />
      <Pulse />
      <ScrollProgress />
      <Snow />
      <Assistant />
    </CartProvider>
  );
}
