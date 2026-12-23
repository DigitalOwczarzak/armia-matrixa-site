import type { Metadata } from 'next';
import Link from 'next/link';
import { CareerStats } from '@/components/Stats';
import { RecordCard } from '@/components/FightsSection';
import { Head, PageHero, ReachStats, Rv } from '@/components/Sections';

export const metadata: Metadata = { title: 'Statystyki', description: 'Zasięgi w social mediach, bilans FAME MMA i liczby, które budują drogę MATRIXA.' };

export default function Statystyki() {
  return (
    <>
      <PageHero cut="/img/matrix-krzyk.webp" eyebrow="Statystyki" title={<>Liczby, za którymi <span className="glowtext">stoją ludzie</span></>} text="Zasięgi, tytuły i bilans walk. Każda cyfra to ktoś, kto jest częścią #TEAMMATRIX." />
      <section className="sec-tight" style={{ paddingTop: 0 }}><div className="wrap"><ReachStats /></div></section>
      <section className="sec-tight"><div className="wrap">
        <Head center title={<>Kariera <span className="glowtext">w liczbach</span></>} />
        <Rv from="l"><RecordCard /></Rv>
        <Rv from="r" d={0.08}><div style={{ marginTop: 18 }}><CareerStats items={[{ label: 'tytuły Mistrza Polski w kickboxingu', to: 22, suffix: '×' }, { label: 'tys. obserwujących łącznie', to: 110, suffix: '+' }, { label: 'partnerów, sponsorów i klubów', to: 16 }]} /></div></Rv>
        <div style={{ textAlign: 'center', marginTop: 28 }}><Link href="/walki" className="btn">Zobacz wszystkie walki</Link></div>
      </div></section>
    </>
  );
}
