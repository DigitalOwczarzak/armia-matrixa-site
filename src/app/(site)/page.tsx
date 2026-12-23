import { LevitatingBox } from '@/components/LevitatingBox';
import { FightsSection } from '@/components/FightsSection';
import { LogoRow } from '@/components/SponsorStrip';
import { BtsSection, Head, Hero, JoinSection, ReachStats, ShopCountdown, SocialSection, StorySection, TrainingTeaser, WorldCards } from '@/components/Sections';
import { getPartners, getProducts, getSettings, shopState } from '@/lib/content';

export default async function Home() {
  const [products, settings, partners] = await Promise.all([getProducts(), getSettings(), getPartners()]);
  const shop = shopState(products, settings);
  return (
    <>
      <Hero settings={settings} nextDropAt={shop.nextDropAt} />
      <LogoRow partners={partners} />
      <WorldCards />
      <StorySection />
      <FightsSection teaser />
      <LevitatingBox products={products} />
      <ShopCountdown settings={settings} nextDropAt={shop.nextDropAt} />
      <TrainingTeaser />
      <BtsSection />
      <SocialSection />
      <section className="sec-tight"><div className="wrap"><Head center title={<>Społeczność w <span className="glowtext">liczbach</span></>} /><ReachStats /></div></section>
      <JoinSection />
    </>
  );
}
