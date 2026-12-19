import type { Metadata } from 'next';
import { Head, PageHero, Rv } from '@/components/Sections';
import { TrainingForm } from '@/components/Forms';
import { TRAINING_FORMS, TRAINING_LEVELS } from '@/content/site';

export const metadata: Metadata = { title: 'Treningi personalne', description: 'Treningi personalne z Michałem „MATRIX” Królikiem: indywidualnie, w parze lub w małej grupie. Każdy poziom zaawansowania.' };

export default function Trening() {
  return (
    <>
      <PageHero eyebrow="MATRIX™ · Trening personalny" title={<>Trenuj <span className="glowtext">ze mną</span></>} text="Nie musisz być zawodnikiem. Nie musisz mieć wieloletniego doświadczenia. Niezależnie od poziomu znajdziesz tutaj miejsce dla siebie i trening dopasowany do Twoich potrzeb." />
      <section className="sec-tight"><div className="wrap">
        <div className="grid g3">{TRAINING_LEVELS.map((l, i) => <Rv key={l.no} d={i * 0.08}><div className="card card-hover" style={{ height: '100%' }}><span className="num">{l.no}</span><h3 className="h3" style={{ margin: '14px 0 10px' }}>{l.title}</h3><p className="muted" style={{ margin: 0 }}>{l.text}</p></div></Rv>)}</div>
      </div></section>
      <section className="sec-tight"><div className="wrap">
        <Rv><Head eyebrow="Wybierz formę treningu" title={<>Indywidualnie, w parze <span className="glowtext">lub w grupie</span></>} /></Rv>
        <div className="grid g3">{TRAINING_FORMS.map((f, i) => <Rv key={f} d={i * 0.07}><div className="card stat"><span className="num">0{i + 1}</span><b style={{ fontSize: 20, marginTop: 10 }}>{f}</b></div></Rv>)}</div>
      </div></section>
      <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}>
        <Rv><Head eyebrow="#TEAMMATRIX · Zgłoszenie" title={<>Zacznijmy <span className="glowtext">od rozmowy</span></>} text="Wypełnij formularz i napisz kilka słów o sobie, swoim poziomie oraz tym, czego szukasz. Wrócę do Ciebie z informacją dotyczącą treningu." /></Rv>
        <Rv><div className="card"><TrainingForm /></div></Rv>
      </div></section>
    </>
  );
}
