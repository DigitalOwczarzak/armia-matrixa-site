import { Ticker } from '@/components/Ticker';
import { BoxStatus, BtsSection, CollabTeaser, FaqSection, FightsSection, GalaSection, Hero, JoinSection, PartnersWall, ShopCountdown, SocialSection, StorySection, TrainingTeaser } from '@/components/Sections';
import { getPartners, getProducts, getSettings, shopState } from '@/lib/content';
import { TICKER } from '@/content/site';

export default async function Home() {
  const [products, settings, partners] = await Promise.all([getProducts(), getSettings(), getPartners()]);
  const shop = shopState(products, settings);
  return (
    <>
      <Hero settings={settings} nextDropAt={shop.nextDropAt} shopOpen={shop.isOpen} />
      <Ticker items={settings.ticker?.length ? settings.ticker : TICKER} />
      <GalaSection />
      <ShopCountdown settings={settings} nextDropAt={shop.nextDropAt} shopOpen={shop.isOpen} />
      <BoxStatus progress={settings.box_progress} />
      <StorySection />
      <FightsSection limit={2} />
      <TrainingTeaser />
      <SocialSection />
      <BtsSection />
      <JoinSection />
      <PartnersWall partners={partners} />
      <CollabTeaser />
      <FaqSection />
    </>
  );
}
