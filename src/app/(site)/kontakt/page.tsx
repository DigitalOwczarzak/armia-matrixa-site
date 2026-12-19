import type { Metadata } from 'next';
import { ContactForm } from '@/components/Forms';
import { FaqSection, Head, PageHero, Rv } from '@/components/Sections';
import { CONTACT_TOPICS, SOCIALS } from '@/content/site';

export const metadata: Metadata = { title: 'Skontaktuj się z nami', description: 'Napisz do Michała „MATRIX” Królika: zamówienia, współpraca, sport, dropy i media.' };

const STEPS = [['01', 'Wyślij wiadomość', 'Wypełnij formularz i opisz konkretnie, czego potrzebujesz. Im więcej informacji, tym łatwiej odpowiedzieć.'], ['02', 'Analizuję zgłoszenie', 'Zapoznam się z wiadomością, sprawdzę temat i przygotuję odpowiedź dopasowaną do sprawy.'], ['03', 'Wracam z odpowiedzią', 'Odpowiem na wiadomość i ustalimy kolejne kroki, jeśli temat będzie wymagał dalszego działania.']];

export default function Kontakt() {
  return (
    <>
      <PageHero eyebrow="#TEAMMATRIX · Kontakt" title={<>Skontaktuj się <span className="glowtext">ze mną</span></>} text="Masz pytanie dotyczące zamówienia, produktu lub dostępności? Chcesz nawiązać współpracę albo porozmawiać o wspólnym projekcie? Napisz przez formularz. W przypadku zamówienia podaj numer zamówienia: ułatwi to i przyspieszy obsługę." />
      <section className="sec-tight"><div className="wrap">
        <Rv><Head eyebrow="W jakiej sprawie?" title={<>Wybierz <span className="glowtext">temat</span></>} /></Rv>
        <div className="tagrow" style={{ marginTop: 0 }}>{CONTACT_TOPICS.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
      </div></section>
      <section className="sec-tight"><div className="wrap" style={{ maxWidth: 900 }}>
        <Rv><Head eyebrow="Napisz do mnie" title={<>Twoja <span className="glowtext">wiadomość</span></>} /></Rv>
        <Rv><div className="card"><ContactForm /></div></Rv>
      </div></section>
      <section className="sec-tight"><div className="wrap">
        <Rv><Head eyebrow="Kontakt · prosto i konkretnie" title={<>Jak przebiega <span className="glowtext">zgłoszenie?</span></>} /></Rv>
        <div className="grid g3">{STEPS.map(([n, t, x], i) => <Rv key={n} d={i * 0.08}><div className="card" style={{ height: '100%' }}><span className="num">{n}</span><h3 className="h3" style={{ margin: '12px 0 8px' }}>{t}</h3><p className="muted" style={{ margin: 0 }}>{x}</p></div></Rv>)}</div>
        <div className="tagrow" style={{ marginTop: 28 }}>{SOCIALS.map((s) => <a key={s.key} className="tag" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</div>
      </div></section>
      <FaqSection />
    </>
  );
}
