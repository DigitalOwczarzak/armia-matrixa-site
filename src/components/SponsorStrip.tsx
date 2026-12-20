'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import type { Partner } from '@/content/site';
import { Logo } from '@/components/Logo';

/** Blok sponsorów i partnerów na dole każdej podstrony (poza WSPARCIEM, koszykiem i panelami). Układ jak na stronie Wsparcie. */
function Tile({ p }: { p: Partner }) {
  const body = <><span className="sf-logo"><Logo name={p.logo} className="plogo-img" /></span><span className="sf-name">{p.name}</span></>;
  return p.url ? <a className="sf-tile" href={p.url} target="_blank" rel="noopener noreferrer" title={p.name}>{body}</a> : <div className="sf-tile" title={p.name}>{body}</div>;
}
function Group({ title, text, list }: { title: string; text: string; list: Partner[] }) {
  if (!list.length) return null;
  return (
    <div className="sf-group rv">
      <h3 className="sf-h"><span>{title}</span></h3>
      <p className="sf-t">{text}</p>
      <div className="sf-grid">{list.map((p) => <Tile key={p.slug} p={p} />)}</div>
    </div>
  );
}
function Feature({ p, label }: { p: Partner; label: string }) {
  return (
    <div className="sf-group rv">
      <h3 className="sf-h"><span>{label}</span></h3>
      <div className="sf-feature">
        <span className="sf-logo"><Logo name={p.logo} className="plogo-img" /></span>
        <div><b>{p.name}</b>{p.role && <small>{p.role}</small>}<p>{p.text}</p>{p.url && <a href={p.url} target="_blank" rel="noopener noreferrer">{p.cta || 'Odwiedź stronę'} →</a>}</div>
      </div>
    </div>
  );
}

const HIDE = ['/', '/partnerzy', '/konto', '/koszyk', '/zamowienie'];

export function SponsorStrip({ partners }: { partners: Partner[] }) {
  const path = usePathname();
  if (HIDE.some((h) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/')))) return null;
  const by = (g: Partner['group']) => partners.filter((p) => p.group === g);
  const manager = partners.find((p) => p.slug === 'artnox');
  const tech = partners.find((p) => p.slug === 'digital-owczarzak');
  return (
    <section className="sfoot" aria-label="Partnerzy, sponsorzy i kluby">
      <div className="wrap">
        <div className="sf-top rv"><div className="eyebrow">#TEAMMATRIX</div><h2 className="sf-title">Partnerzy · Sponsorzy · Kluby</h2><p className="sf-lead">Za każdym naszym projektem stoją konkretni ludzie, marki i partnerzy. Dziękujemy wszystkim, którzy wspierają rozwój projektu ARMIA MATRIXA™.</p></div>
        <Group title="Moi partnerzy" text="Marki i firmy, które wspierają ARMIĘ MATRIXA™ oraz kolejne projekty i działania wokół sportowej drogi MATRIXA." list={by('partner')} />
        <Group title="Moi sponsorzy" text="Sponsorzy, którzy realnie wspierają sportową drogę, przygotowania, rozwój oraz kolejne wyzwania." list={by('sponsor')} />
        <Group title="Kluby" text="Sportowe zaplecze, trenerzy i zespoły, które tworzą codzienną pracę i przygotowania." list={by('klub')} />
        {manager && <Feature p={manager} label="Menadżer" />}
        {tech && <Feature p={tech} label="Partner techniczny" />}
        <div className="sf-cta rv"><b>Chcesz dołączyć do projektu ARMIA MATRIXA™ jako sponsor lub partner?</b><Link href="/wspolpraca" className="btn btn-primary">Współpraca</Link></div>
      </div>
    </section>
  );
}
