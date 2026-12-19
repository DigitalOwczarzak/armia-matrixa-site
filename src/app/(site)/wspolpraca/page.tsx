import type { Metadata } from 'next';
import { CollabForm } from '@/components/Forms';
import { Head, PageHero, ReachStats, Rv } from '@/components/Sections';
import { COLLAB_OFFERS } from '@/content/site';

export const metadata: Metadata = { title: 'Współpraca', description: 'Sponsoring, content, produkty i eventy: zbudujmy coś dużego razem z ARMIA MATRIXA™.' };

export default function Wspolpraca() {
  return (
    <>
      <PageHero eyebrow="#TEAMMATRIX · Współpraca" title={<>Zbudujmy coś <span className="glowtext">dużego razem!</span></>} text="ARMIA MATRIXA™ to nie tylko sport. To społeczność, emocje, content, marki i ludzie, którzy wspólnie tworzą kolejne etapy tej drogi. Jeśli masz pomysł na współpracę, projekt lub wspólne działanie, napisz do mnie." />
      <section className="sec-tight"><div className="wrap">
        <Rv><Head eyebrow="#TEAMMATRIX · Zasięg" title={<>ARMIA MATRIXA™ <span className="glowtext">w liczbach</span></>} text="Łącznie profile MATRIXA skupiają ponad 110 tysięcy obserwujących i ponad 240 tysięcy polubień na TikToku." /></Rv>
        <ReachStats />
      </div></section>
      <section className="sec"><div className="wrap">
        <Rv><Head eyebrow="#TEAMMATRIX · Możliwości" title={<>Co możemy <span className="glowtext">stworzyć?</span></>} text="Współpraca z ARMIA MATRIXA™ może być czymś więcej niż klasycznym sponsoringiem. Możemy połączyć sport, markę, content i społeczność w konkretny projekt dopasowany do Twojego biznesu." /></Rv>
        <div className="grid g4">{COLLAB_OFFERS.map((o, i) => <Rv key={o.no} d={(i % 4) * 0.06}><div className="card card-hover" style={{ height: '100%' }}><span className="num">{o.no}</span><h3 className="h3" style={{ margin: '12px 0 10px', fontSize: 19 }}>{o.title}</h3><p className="muted" style={{ fontSize: 14.5 }}>{o.text}</p><span className="tag">{o.tag}</span></div></Rv>)}</div>
      </div></section>
      <section className="sec" id="formularz"><div className="wrap" style={{ maxWidth: 900 }}>
        <Rv><Head eyebrow="#TEAMMATRIX · Kontakt" title={<>Porozmawiajmy <span className="glowtext">o współpracy</span></>} text="Masz markę, firmę, produkt, pomysł lub projekt, który może pasować do świata ARMIA MATRIXA™? Opisz mi swoją wizję. Zapoznam się ze zgłoszeniem i wrócę do Ciebie z konkretną odpowiedzią." /></Rv>
        <Rv><div className="card"><CollabForm /></div></Rv>
      </div></section>
    </>
  );
}
