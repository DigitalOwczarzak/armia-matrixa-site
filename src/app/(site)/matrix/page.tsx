import type { Metadata } from 'next';
import Link from 'next/link';
import { JoinSection, PageHero, PhilosophySection, ReachStats, Rv, StorySection, Head } from '@/components/Sections';

export const metadata: Metadata = { title: 'O nas', description: 'Michał „MATRIX” Królik: 22-krotny Mistrz Polski w Kickboxingu i zawodnik FAME MMA. Historia, filozofia walki i droga do ARMII MATRIXA™.' };

export default function Matrix() {
  return (
    <>
      <PageHero cut="/img/matrix-krzyk.webp" img="/img/hero/trening2.webp" pos="40% 40%" eyebrow="O nas" title={<>Nie jestem tylko <span className="glowtext">zawodnikiem</span></>} text="Sporty walki, 22 tytuły Mistrza Polski w kickboxingu, FAME MMA i społeczność #TEAMMATRIX, którą budujemy razem.">
        <div className="btn-row"><Link href="/walki" className="btn btn-primary">Zobacz walki</Link><Link href="/trening" className="btn">Trenuj ze mną</Link></div>
      </PageHero>
      <StorySection full />
      <PhilosophySection />
      <section className="sec-tight"><div className="wrap"><Head center title={<>Armia w <span className="glowtext">liczbach</span></>} /><ReachStats /><Rv><p className="quote">To jest moja droga. Razem piszemy jej dalszy ciąg.</p></Rv></div></section>
      <JoinSection />
    </>
  );
}
