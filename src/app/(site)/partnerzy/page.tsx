import type { Metadata } from 'next';
import Link from 'next/link';
import { PartnerSpotlight } from '@/components/Spotlight';
import { Head, PageHero, PartnerLogo, Rv } from '@/components/Sections';
import { getPartners } from '@/lib/content';
import { PARTNER_GROUPS } from '@/content/site';

export const metadata: Metadata = { title: 'Partnerzy', description: 'Ludzie, marki i kluby, które tworzą drogę MATRIXA i rozwój projektu ARMIA MATRIXA™.' };

export default async function Partnerzy() {
  const partners = await getPartners();
  return (
    <>
      <PageHero eyebrow="#TEAMMATRIX · Wsparcie" title={<>Ludzie, którzy <span className="glowtext">tworzą tę drogę</span></>} text="ARMIA MATRIXA™ nie powstałaby bez ludzi, marek, klubów, sponsorów i partnerów, którzy są częścią tej historii. Każdy z nich dokłada swoją cegiełkę do sportowej drogi MATRIXA oraz rozwoju całego projektu.">
        <div className="btn-row" style={{ marginTop: 28 }}><Link href="/wspolpraca" className="btn btn-primary">Zostań partnerem</Link><Link href="/kontakt" className="btn">Skontaktuj się ze mną</Link></div>
      </PageHero>
      <section className="sec-tight"><div className="wrap"><Rv><Head eyebrow="W świetle reflektorów" title={<>Poznaj ludzi i marki <span className="glowtext">za Armią</span></>} /></Rv><Rv><PartnerSpotlight partners={partners} /></Rv></div></section>
      {PARTNER_GROUPS.map((g) => {
        const list = partners.filter((p) => p.group === g.key);
        if (!list.length) return null;
        return (
          <section className="sec-tight" key={g.key}><div className="wrap">
            <Rv><Head eyebrow={g.no} title={g.title} text={g.text} /></Rv>
            <div className="grid g2">
              {list.map((p) => (
                <Rv key={p.slug}>
                  <div className="card card-hover pcard2">
                    <PartnerLogo p={p} />
                    <div>
                      <span className="num">{p.role || g.title.replace(/y$/, '').replace('Kluby', 'Klub')}{p.isNew && <span className="pill-new">NOWI</span>}</span>
                      <h3 className="h3" style={{ margin: '8px 0 10px' }}>{p.name}</h3>
                      <p className="muted" style={{ fontSize: 14.5 }}>{p.text}</p>
                      {p.url && <a className="link-arrow" href={p.url} target="_blank" rel="noopener noreferrer">{(p.cta || 'Odwiedź stronę')} →</a>}
                    </div>
                  </div>
                </Rv>
              ))}
            </div>
          </div></section>
        );
      })}
      <section className="sec"><div className="wrap"><Rv><div className="card" style={{ textAlign: 'center', padding: 'clamp(32px,6vw,72px)' }}>
        <div className="eyebrow">#TEAMMATRIX</div><h2 className="h2">Chcesz być częścią <span className="glowtext">tej drogi?</span></h2>
        <p className="lead" style={{ margin: '20px auto 28px' }}>ARMIA MATRIXA™ cały czas się rozwija. Jeśli jesteś marką, firmą, klubem lub osobą, która chce stworzyć z nami coś konkretnego, odezwij się.</p>
        <Link href="/wspolpraca" className="btn btn-primary">Współpraca</Link>
      </div></Rv></div></section>
    </>
  );
}
