import { LevitatingBox } from '@/components/LevitatingBox';
import { BoxStatus, BtsSection, CollabTeaser, FaqSection, FightsSection, GalaSection, ReachStats, Head, Rv, Hero, JoinSection, PartnersWall, ShopCountdown, SocialSection, StorySection, TrainingTeaser } from '@/components/Sections';
import { getPartners, getProducts, getSettings, shopState } from '@/lib/content';

export default async function Home() {
  const [products, settings, partners] = await Promise.all([getProducts(), getSettings(), getPartners()]);
  const shop = shopState(products, settings);
  return (
    <>
      <Hero settings={settings} nextDropAt={shop.nextDropAt} shopOpen={shop.isOpen} />
      <GalaSection />
      <ShopCountdown settings={settings} nextDropAt={shop.nextDropAt} shopOpen={shop.isOpen} />
      <LevitatingBox />
      <BoxStatus progress={settings.box_progress} />
      <StorySection />
      <FightsSection limit={2} />
      <TrainingTeaser />
      <section className="sec-tight"><div className="wrap"><Rv><Head eyebrow="#TEAMMATRIX · Liczby" title={<>Społeczność, która <span className="glowtext">rośnie z każdym dniem</span></>} /></Rv><ReachStats /></div></section>
      <SocialSection />
      <BtsSection />
      <JoinSection />
      <PartnersWall partners={partners} />
      <CollabTeaser />
      <FaqSection />
    </>
  );
}
