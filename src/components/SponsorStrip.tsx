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
function Group({ title, list, from }: { title: string; list: Partner[]; from: string }) {
  if (!list.length) return null;
  return <div className={`rv ${from}`}><h3 className="sf-h">{title}</h3><div className="sf-grid">{list.map((p) => <LogoTile key={p.slug} p={p} />)}</div></div>;
}
const HIDE = ['/partnerzy', '/konto', '/koszyk', '/zamowienie'];

export function SponsorStrip({ partners }: { partners: Partner[] }) {
  const path = usePathname();
  if (HIDE.some((h) => path === h || path.startsWith(h + '/'))) return null;
  const by = (g: Partner['group']) => partners.filter((p) => p.group === g);
  return (
    <section className="sfoot" aria-label="Partnerzy, sponsorzy i kluby">
      <div className="wrap">
        <div className="rv rv-t"><div className="eyebrow">Razem tworzymy tę drogę</div><h2 className="h2">Partnerzy, sponsorzy <span className="glowtext">i kluby</span></h2></div>
        <div className="sf-groups">
          <Group title="Partnerzy" list={by('partner')} from="rv-l" />
          <Group title="Sponsorzy" list={by('sponsor')} from="rv-r" />
          <Group title="Kluby" list={by('klub')} from="rv-l" />
          <div className="sf-two">
            {by('inni').map((p, i) => (
              <div key={p.slug} className={`glass sf-feature rv ${i % 2 ? 'rv-r' : 'rv-l'}`}><LogoTile p={p} /><div><b>{p.name}</b>{p.role && <small>{p.role}</small>}<p>{p.slug === 'artnox' ? 'Prowadzi karierę MATRIXA od jej początku.' : p.slug === 'digital-owczarzak' ? 'Strona, sklep, branding i materiały wizualne.' : p.text}</p></div></div>
            ))}
          </div>
        </div>
        <div className="rv" style={{ marginTop: 40 }}><Link href="/wspolpraca" className="btn btn-primary">Zostań partnerem</Link></div>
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
