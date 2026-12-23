import type { Metadata } from 'next';
import { Head, PageHero, Rv } from '@/components/Sections';
import { TrainingForm } from '@/components/Forms';
import { Icon } from '@/components/Icons';
import { TRAINING_LEVELS } from '@/content/site';

export const metadata: Metadata = { title: 'Treningi', description: 'Treningi personalne z Michałem „MATRIX” Królikiem: indywidualnie, w parze lub w małej grupie. Każdy poziom zaawansowania.' };

const FORMS = [
  { i: 'user', t: 'Indywidualnie', x: 'Cała uwaga na Tobie. Najszybsza droga do poprawy techniki.', n: '1 na 1' },
  { i: 'users', t: 'W parze', x: 'Trenujesz z partnerem lub partnerką i od razu ćwiczycie w praktyce.', n: '2 osoby' },
  { i: 'grid', t: 'Mała grupa', x: 'Energia zespołu, a jednocześnie czas na poprawki dla każdej osoby.', n: 'kilka osób' },
];
const NEXT = [['Wysyłasz zgłoszenie', 'Trzy krótkie kroki. Zajmie Ci to około dwóch minut.'], ['Ustalamy szczegóły', 'Odzywam się, dobieramy miejsce, termin i cenę.'], ['Zaczynamy trening', 'Pracujemy według planu dopasowanego do Twojego celu.']];

export default function Trening() {
  return (
    <>
      <PageHero cut="/img/matrix-gard.webp" img="/img/hero/trening.webp" pos="60% 40%" eyebrow="Treningi personalne" title={<>Trenuj <span className="glowtext">ze mną</span></>} text="Nie musisz być zawodnikiem ani mieć doświadczenia. Dopasujemy trening do Twojego poziomu, celu i grafiku.">
        <div className="btn-row"><a href="#zapisy" className="btn btn-primary">Zapisz się na trening</a></div>
      </PageHero>

      <section className="sec-tight"><div className="wrap">
        <Head title={<>Wybierz <span className="glowtext">formę treningu</span></>} />
        <div className="grid g3">{FORMS.map((f) => <div key={f.t} className="card card-hover icard"><div className="ic-top"><span className="sq"><Icon n={f.i} size={24} /></span><span className="tag">{f.n}</span></div><h3 className="h3">{f.t}</h3><p>{f.x}</p></div>)}</div>
      </div></section>

      <section className="sec-tight"><div className="wrap">
        <Head title={<>Dla każdego <span className="glowtext">poziomu</span></>} />
        <div className="lvls">{TRAINING_LEVELS.map((l, i) => (
          <Rv key={l.no} from={i % 2 ? 'r' : 'l'}><div className="glass lvl"><span className="lvl-b" aria-hidden="true">{[0, 1, 2].map((k) => <i key={k} className={k <= i ? 'on' : ''} />)}</span><h3 className="h3">{l.title}</h3><p>{l.text}</p></div></Rv>
        ))}</div>
      </div></section>

      <section className="sec" id="zapisy"><div className="halo r" aria-hidden="true" /><div className="wrap form-split">
        <div className="form-side">
          <Head eyebrow="Zapisy" title={<>Zacznijmy <span className="glowtext">od rozmowy</span></>} text="Napisz, na jakim jesteś poziomie i czego szukasz." />
          <ol className="nx">{NEXT.map(([t, x], i) => <Rv key={t} from="l" d={i * 0.07}><li><i>{i + 1}</i><div><b>{t}</b><p>{x}</p></div></li></Rv>)}</ol>
        </div>
        <Rv from="r"><TrainingForm /></Rv>
      </div></section>
    </>
  );
}
