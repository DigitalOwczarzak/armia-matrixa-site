import { CartProvider } from '@/components/Cart';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Cookies } from '@/components/Cookies';
import { RefreshAt } from '@/components/RefreshAt';
import { getProducts, getSettings, shopState } from '@/lib/content';
import { currentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [products, settings, user] = await Promise.all([getProducts(), getSettings(), currentUser().catch(() => null)]);
  const shop = shopState(products, settings);
  const now = Date.now();
  const edges = products.flatMap((p) => [p.starts_at, p.ends_at]).map((v) => (v ? Date.parse(v) : NaN)).concat(shop.nextDropAt ?? NaN).filter((t) => t > now);
  const nextEdge = edges.length ? Math.min(...edges) : null;
  return (
    <CartProvider>
      <Header nextDropAt={shop.nextDropAt} shopOpen={shop.isOpen} loggedIn={Boolean(user)} />
      <main id="main">{children}</main>
      <Footer />
      <RefreshAt at={nextEdge} />
      <Cookies />
    </CartProvider>
  );
}
