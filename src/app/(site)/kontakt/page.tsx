import type { Metadata } from 'next';
import { ContactForm } from '@/components/Forms';
import { Head, PageHero, Rv } from '@/components/Sections';
import { BrandIcon } from '@/components/BrandIcon';
import { Icon } from '@/components/Icons';
import { SITE, SOCIALS } from '@/content/site';

export const metadata: Metadata = { title: 'Skontaktuj się z nami', description: 'Napisz do Michała „MATRIX” Królika: zamówienia, współpraca, sport, dropy i media.' };

export default function Kontakt() {
  return (
    <>
      <PageHero cut="/img/matrix-gard.webp" eyebrow="Kontakt" title={<>Skontaktuj się <span className="glowtext">z nami</span></>} text="Zamówienie, współpraca, media albo zwykłe pytanie. Wybierz temat i napisz, wrócimy z odpowiedzią." />
      <section className="sec-tight" style={{ paddingTop: 0 }}><div className="wrap form-split">
        <div className="form-side">
          <Rv from="l"><div className="glass cinfo">
            <a href={`mailto:${SITE.email}`}><span className="sq"><Icon n="mail" size={21} /></span><span><b>E-mail</b>{SITE.email}</span></a>
            <div><span className="sq"><Icon n="pin" size={21} /></span><span><b>Odbiór osobisty</b>Klub Spartan Chorzów</span></div>
            <div><span className="sq"><Icon n="box" size={21} /></span><span><b>Pytanie o zamówienie?</b>Podaj jego numer, przyspieszy to obsługę.</span></div>
          </div></Rv>
          <Rv from="l" d={0.1}><div className="csoc">{SOCIALS.map((s) => <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer"><span className={'bi ' + s.key}><BrandIcon n={s.key} size={20} /></span><span><b>{s.label}</b><small>{s.handle}</small></span></a>)}</div></Rv>
        </div>
        <Rv from="r"><Head title={<>Napisz <span className="glowtext">wiadomość</span></>} /><ContactForm /></Rv>
      </div></section>
    </>
  );
}
