import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { Head, PageHero, Rv } from '@/components/Sections';

export const metadata: Metadata = { title: 'Panel', description: 'Panel ARMIA MATRIXA™: zamówienia, statusy paczek, wiadomości i pierwszeństwo przy dropach w jednym miejscu.' };

const F = [
  { i: 'box', t: 'Zamówienia i statusy', x: 'Od opłacenia, przez pakowanie, po paczkomat. Widzisz każdy etap i historię zakupów.' },
  { i: 'bell', t: 'Pierwszeństwo przy dropach', x: 'Zapisujesz się w kolejce i dostajesz powiadomienie, zanim sprzedaż ruszy dla wszystkich.' },
  { i: 'chat', t: 'Wiadomości', x: 'Zgłoszenia, treningi i pytania w jednym miejscu, bez szukania po skrzynce.' },
  { i: 'bolt', t: 'Szybsze zakupy', x: 'Imię, e-mail i telefon uzupełnią się same. Kolejne zamówienie zajmuje chwilę.' },
  { i: 'grid', t: 'Działa jak aplikacja', x: 'Dodaj stronę do ekranu telefonu i wchodź do panelu jednym dotknięciem.' },
  { i: 'shield', t: 'Bezpieczne konto', x: 'Szyfrowane połączenie, a hasło zapisane wyłącznie jako skrót.' },
];
const STEPS = [['Załóż konto', 'Przez e-mail lub Google.'], ['Włącz powiadomienia', 'Dowiesz się o dropie pierwszy.'], ['Korzystaj', 'Zamówienia i wiadomości masz pod ręką.']];
const NAV = [['home', 'Pulpit'], ['box', 'Zamówienia'], ['bell', 'Dropy'], ['chat', 'Wiadomości'], ['user', 'Moje dane']];

function Preview() {
  return (
    <div className="pv" role="img" aria-label="Podgląd panelu klienta z przykładowymi danymi">
      <aside className="glass pv-s"><img src="/logos/am-color.png" alt="" width={62} height={40} />{NAV.map(([i, t], k) => <span key={t} className={k === 0 ? 'on' : ''}><Icon n={i} size={16} />{t}</span>)}</aside>
      <div className="pv-m">
        <div className="glass pv-t"><b>Cześć, wojowniku!</b><span className="tag">Przykładowy widok</span></div>
        <div className="pv-k">{[['cart', 'Zamówienia', '3'], ['bell', 'Miejsce w kolejce', '#12'], ['truck', 'W drodze', '1']].map(([i, t, v]) => <div className="glass" key={t}><span className="sq"><Icon n={i} size={18} /></span><div><small>{t}</small><b>{v}</b></div></div>)}</div>
        <div className="glass pv-o"><div className="pv-oh"><b>Smycz TEAM MATRIX™</b><span className="tag blue">W drodze</span></div><div className="pv-p">{['Opłacone', 'Spakowane', 'W drodze', 'Odebrane'].map((x, i) => <span key={x} className={i < 3 ? 'on' : ''}><i />{x}</span>)}</div></div>
      </div>
    </div>
  );
}

export default function PanelInfo() {
  return (
    <>
      <PageHero center eyebrow="Panel" title={<>Twoje centrum <span className="glowtext">dowodzenia</span></>} text="Zamówienia, dropy i wiadomości w jednym miejscu. Konto w Armii Matrixa™ jest darmowe.">
        <div className="btn-row"><Link href="/konto" className="btn btn-primary">Zaloguj się</Link><Link href="/konto?tryb=rejestracja" className="btn">Załóż konto</Link></div>
      </PageHero>
      <section style={{ paddingBottom: 30 }}><div className="wrap"><Rv from="z"><Preview /></Rv></div></section>
      <section className="sec"><div className="wrap">
        <Head center title={<>Co masz <span className="glowtext">w panelu</span></>} />
        <div className="grid g3">{F.map((f) => <div key={f.t} className="card card-hover icard"><span className="sq"><Icon n={f.i} size={23} /></span><h3 className="h3">{f.t}</h3><p>{f.x}</p></div>)}</div>
      </div></section>
      <section className="sec-tight"><div className="wrap"><Rv from="z"><div className="cta"><h2 className="h2">Trzy kroki <span className="glowtext">i gotowe</span></h2>
        <ol className="nx nx-row">{STEPS.map(([t, x], i) => <li key={t}><i>{i + 1}</i><div><b>{t}</b><p>{x}</p></div></li>)}</ol>
        <div className="btn-row"><Link href="/konto?tryb=rejestracja" className="btn btn-primary">Załóż konto</Link></div></div></Rv></div></section>
    </>
  );
}
