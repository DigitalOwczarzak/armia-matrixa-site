import type { Metadata } from 'next';
import Link from 'next/link';
import { PartnerSpotlight } from '@/components/Spotlight';
import { LogoTile } from '@/components/SponsorStrip';
import { Head, PageHero, Rv } from '@/components/Sections';
import { getPartners } from '@/lib/content';
import { PARTNER_GROUPS } from '@/content/site';

export const metadata: Metadata = { title: 'Wsparcie', description: 'Ludzie, marki i kluby, które tworzą drogę MATRIXA i rozwój projektu ARMIA MATRIXA™.' };

export default async function Partnerzy() {
  const partners = await getPartners();
  return (
    <>
      <PageHero cut="/img/matrix-krzyk.webp" img="/img/hero/matrix.webp" pos="46% 30%" eyebrow="Wsparcie" title={<>Ludzie, którzy <span className="glowtext">tworzą tę drogę</span></>} text="Marki, kluby, sponsorzy i partnerzy. Każdy z nich dokłada swoją cegiełkę do sportowej drogi MATRIXA.">
        <div className="btn-row"><Link href="/wspolpraca" className="btn btn-primary">Zostań partnerem</Link></div>
      </PageHero>
      <section className="sec-tight"><div className="wrap"><Rv from="z"><PartnerSpotlight partners={partners} /></Rv></div></section>
      {PARTNER_GROUPS.map((g) => {
        const list = partners.filter((p) => p.group === g.key);
        if (!list.length) return null;
        return (
          <section className="sec-tight" key={g.key}><div className="wrap">
            <Head title={<span className="glowtext">{g.title}</span>} text={g.text} />
            <div className="grid g2">
              {list.map((p) => (
                <div className="card card-hover ptn" key={p.slug}>
                  <LogoTile p={p} />
                  <div><h3 className="h3">{p.name}</h3>{p.role && <small>{p.role}</small>}<p>{p.text}</p>{p.url && <a className="link-arrow" href={p.url} target="_blank" rel="noopener noreferrer">{p.cta || 'Odwiedź stronę'} →</a>}</div>
                </div>
              ))}
            </div>
          </div></section>
        );
      })}
      <section className="sec"><div className="wrap"><Rv from="z"><div className="cta"><h2 className="h2">Chcesz być częścią <span className="glowtext">tej drogi?</span></h2><p className="lead">Jeśli jesteś marką, firmą lub klubem i masz pomysł na wspólny projekt, odezwij się.</p><div className="btn-row"><Link href="/wspolpraca" className="btn btn-primary">Przejdź do współpracy</Link></div></div></Rv></div></section>
    </>
  );
}
