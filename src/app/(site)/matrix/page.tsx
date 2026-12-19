import type { Metadata } from 'next';
import { JoinSection, PageHero, PhilosophySection, ReachStats, Rv, StorySection } from '@/components/Sections';
import { TIMELINE } from '@/content/site';

export const metadata: Metadata = { title: 'MATRIX™ – sportowiec i człowiek', description: 'Michał „MATRIX” Królik: 22-krotny Mistrz Polski w Kickboxingu i zawodnik FAME MMA. Historia, filozofia walki i droga do ARMII MATRIXA™.' };

export default function Matrix() {
  return (
    <>
      <PageHero eyebrow="MATRIX™ · Sportowiec i człowiek" title={<>Nie jestem tylko <span className="glowtext">zawodnikiem</span></>} text="To jest moja droga: sporty walki, 22 tytuły mistrza Polski w kickboxingu, FAME MMA i społeczność #TEAMMATRIX, którą budujemy razem." />
      <StorySection full />
      <section className="sec-tight"><div className="wrap">
        <div className="grid g3">{TIMELINE.map((t, i) => <Rv key={t.when} d={i * 0.08}><div className="card card-hover" style={{ height: '100%' }}><span className="num">{t.when}</span><h3 className="h3" style={{ margin: '12px 0 8px' }}>{t.title}</h3><p className="muted" style={{ margin: 0 }}>{t.text}</p></div></Rv>)}</div>
        <Rv><p className="quote" style={{ marginTop: 36 }}>Nie jestem tylko zawodnikiem. To jest moja droga.</p></Rv>
      </div></section>
      <PhilosophySection />
      <section className="sec-tight"><div className="wrap"><ReachStats /></div></section>
      <JoinSection />
    </>
  );
}
