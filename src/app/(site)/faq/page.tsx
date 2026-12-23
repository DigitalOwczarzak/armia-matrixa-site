import type { Metadata } from 'next';
import { Accordion } from '@/components/Accordion';
import { PageHero } from '@/components/Sections';
import { FAQ_MAIN, FAQ_SHOP } from '@/content/site';

export const metadata: Metadata = { title: 'FAQ' };

const SETS = [
  { t: <>O <span className="glowtext">Matrixie</span></>, x: 'Kim jest MATRIX, skąd pseudonim i czym jest Armia.', l: FAQ_MAIN },
  { t: <>Sklep i <span className="glowtext">pre-ordery</span></>, x: 'Jak kupować, kiedy startują dropy i jak wysyłamy paczki.', l: FAQ_SHOP },
];

export default function Faq() {
  return (
    <>
      <PageHero center eyebrow="FAQ" title={<>Masz <span className="glowtext">pytania?</span></>} text="Zanim napiszesz, sprawdź najczęściej pojawiające się pytania." />
      {SETS.map((s, i) => <section className="sec-tight" key={i}><div className="wrap fq"><div className="fq-l rv rv-l"><h2 className="h2">{s.t}</h2><p className="lead" style={{ marginTop: 14 }}>{s.x}</p></div><Accordion items={s.l} /></div></section>)}
    </>
  );
}
