import type { Metadata } from 'next';
import { CollabForm } from '@/components/Forms';
import { Icon } from '@/components/Icons';
import { Head, PageHero, ReachStats, Rv } from '@/components/Sections';
import { COLLAB_OFFERS } from '@/content/site';

export const metadata: Metadata = { title: 'Współpraca', description: 'Sponsoring, content, produkty i eventy: zbudujmy coś dużego razem z ARMIA MATRIXA™.' };

const IC = ['trophy', 'eye', 'users', 'play', 'box', 'bolt', 'cal'];
const NEXT = [['Opisujesz pomysł', 'Zaznacz, co Cię interesuje, i dodaj kilka zdań o marce.'], ['Rozmawiamy', 'Zapoznaję się ze zgłoszeniem i wracam z konkretną odpowiedzią.'], ['Działamy', 'Ustalamy zakres, terminy i ruszamy z projektem.']];

export default function Wspolpraca() {
  return (
    <>
      <PageHero cut="/img/matrix-krzyk.webp" img="/img/hero/wspolpraca.webp" pos="50% 20%" eyebrow="Współpraca" title={<>Zbudujmy coś <span className="glowtext">dużego razem</span></>} text="Sport, społeczność i content w jednym projekcie, dopasowanym do Twojej marki.">
        <div className="btn-row"><a href="#formularz" className="btn btn-primary">Porozmawiajmy</a></div>
      </PageHero>
      <section className="sec-tight"><div className="wrap">
        <Head center title={<>Zasięg, który <span className="glowtext">pracuje</span></>} text="Ponad 110 tysięcy obserwujących i ponad 240 tysięcy polubień na TikToku." />
        <ReachStats />
      </div></section>
      <section className="sec"><div className="halo l" aria-hidden="true" /><div className="wrap split split-top">
        <div className="fq-l"><Head title={<>Co możemy <span className="glowtext">stworzyć</span></>} text="Coś więcej niż klasyczny sponsoring. Łączymy sport, markę i społeczność w konkretny projekt." /></div>
        <div className="flist">{COLLAB_OFFERS.map((o, i) => <Rv key={o.no} from="r" d={(i % 3) * 0.05}><div className="frow"><span className="sq"><Icon n={IC[i]} size={22} /></span><div><h3>{o.title}</h3><p>{o.text}</p></div></div></Rv>)}</div>
      </div></section>
      <section className="sec" id="formularz"><div className="halo r" aria-hidden="true" /><div className="wrap form-split">
        <div className="form-side">
          <Head eyebrow="Zgłoszenie" title={<>Porozmawiajmy <span className="glowtext">o współpracy</span></>} />
          <ol className="nx">{NEXT.map(([t, x], i) => <Rv key={t} from="l" d={i * 0.07}><li><i>{i + 1}</i><div><b>{t}</b><p>{x}</p></div></li></Rv>)}</ol>
        </div>
        <Rv from="r"><CollabForm /></Rv>
      </div></section>
    </>
  );
}
