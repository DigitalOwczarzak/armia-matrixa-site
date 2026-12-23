'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import type { Partner } from '@/content/site';
import { Logo } from '@/components/Logo';

/** Logotypy partnerów, sponsorów i klubów nad stopką. Ukryte tam, gdzie przeszkadzają (Wsparcie, koszyk, konto). */
export function LogoTile({ p }: { p: Partner }) {
  const l = <Logo name={p.logo} label={p.name} />;
  return p.url ? <a className="lt" href={p.url} target="_blank" rel="noopener noreferrer" title={p.name}>{l}</a> : <div className="lt" title={p.name}>{l}</div>;
}
const KIND: Record<string, string> = { partner: 'Partner', sponsor: 'Sponsor', klub: 'Klub' };
function Tile({ p, cap }: { p: Pick<Partner, 'slug' | 'name' | 'logo' | 'url'>; cap: string }) {
  const body = <><span className="sf-logo"><Logo name={p.logo} label={p.name} /></span><b>{p.name}</b><small>{cap}</small></>;
  if (!p.url) return <div className="sf-t">{body}</div>;
  return p.url.startsWith('/') ? <Link className="sf-t" href={p.url}>{body}</Link> : <a className="sf-t" href={p.url} target="_blank" rel="noopener noreferrer">{body}</a>;
}
function Group({ title, text, children, from }: { title: string; text: string; children: React.ReactNode; from: string }) {
  return <div className={`sf-g rv ${from}`}><h3 className="sf-h">{title}</h3><p className="sf-p">{text}</p><div className="sf-grid">{children}</div></div>;
}
const HIDE = ['/partnerzy', '/konto', '/koszyk', '/zamowienie'];

export function SponsorStrip({ partners }: { partners: Partner[] }) {
  const path = usePathname();
  if (HIDE.some((h) => path === h || path.startsWith(h + '/'))) return null;
  const by = (g: Partner['group']) => partners.filter((p) => p.group === g);
  const one = (slug: string) => partners.find((p) => p.slug === slug || p.logo === slug);
  const man = one('artnox'), tech = one('digital-owczarzak');
  return (
    <section className="sfoot" aria-label="Partnerzy, sponsorzy i kluby">
      <div className="wrap">
        <div className="rv rv-t sf-top">
          <div className="eyebrow">Współpraca</div>
          <h2 className="h2">Partnerzy, sponsorzy <span className="glowtext">i kluby</span></h2>
          <p className="lead">Za każdym projektem stoją konkretni ludzie, marki i partnerzy. Dziękujemy wszystkim, którzy wspierają rozwój ARMII MATRIXA™: partnerom biznesowym, sponsorom, menadżerowi i klubom.</p>
        </div>
        <div className="sf-groups">
          <Group title="Moi partnerzy" text="Marki i firmy, które wspierają MATRIXA oraz rozwój ARMII MATRIXA™." from="rv-l">{by('partner').map((p) => <Tile key={p.slug} p={p} cap={KIND.partner} />)}</Group>
          <Group title="Moi sponsorzy" text="Sponsorzy, którzy realnie wspierają sportową drogę MATRIXA, jego przygotowania i walki." from="rv-r">{by('sponsor').map((p) => <Tile key={p.slug} p={p} cap={KIND.sponsor} />)}</Group>
          <Group title="Kluby" text="Miejsca, trenerzy i drużyny, które tworzą sportowe zaplecze MATRIXA." from="rv-l">{by('klub').map((p) => <Tile key={p.slug} p={p} cap={KIND.klub} />)}</Group>
          <div className="sf-three">
            {man && <Group title="Menadżer" text="Prowadzi karierę MATRIXA od jej początku." from="rv-l"><Tile p={man} cap="Menadżer MATRIXA" /></Group>}
            {tech && <Group title="Partner techniczny" text="Strona, sklep, branding i materiały wizualne." from="rv-t"><Tile p={tech} cap="Partner techniczny" /></Group>}
            <Group title="ARMIA MATRIXA™" text="Społeczność i marka zbudowane wokół drogi MATRIXA." from="rv-r"><Tile p={{ slug: 'am', name: 'ARMIA MATRIXA™', logo: 'am-full', url: '/matrix' }} cap="Oficjalna strona" /></Group>
          </div>
        </div>
        <div className="rv" style={{ marginTop: 44 }}><Link href="/wspolpraca" className="btn btn-primary">Zostań partnerem</Link></div>
      </div>
    </section>
  );
}

export function LogoRow({ partners }: { partners: Partner[] }) {
  const row = partners.map((p) => <Logo key={p.slug} name={p.logo} label={p.name} />);
  return (
    <div className="lrow rv">
      <p className="lrow-t">Zaufali nam i są częścią tej drogi</p>
      <div className="lrow-m"><div className="lrow-track">{row}{partners.map((p) => <Logo key={'b' + p.slug} name={p.logo} />)}</div></div>
    </div>
  );
}
