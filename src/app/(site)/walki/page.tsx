import type { Metadata } from 'next';
import Link from 'next/link';
import { FightsSection, Head, PageHero, Rv } from '@/components/Sections';
import { GALA, LAST_FIGHT } from '@/content/site';

export const metadata: Metadata = { title: 'Walki', description: 'Bilans FAME MMA 3–1, ostatnia walka i najbliższa gala. Droga Michała „MATRIX” Królika.' };

export default function Walki() {
  return (
    <>
      <PageHero eyebrow="Moja droga · FAME MMA" title={<>Każda walka <span className="glowtext">ma znaczenie</span></>} text="Bilans, rywale, daty i historia kolejnych starć. Zwycięstwa uczą doświadczenia, a porażki pokazują, nad czym trzeba dalej pracować." />
      <section className="sec-tight"><div className="wrap">
        <Rv><div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 24, alignItems: 'center' }}>
          <div><div className="eyebrow">Najbliższa walka</div><h2 className="h3">Gala {GALA.date}</h2><p className="muted" style={{ margin: '8px 0 0' }}>{GALA.place} · {GALA.motto}</p></div>
          <Link href="/" className="btn btn-sm">Szczegóły</Link>
        </div></Rv>
      </div></section>
      <FightsSection />
      <section className="sec"><div className="wrap">
        <Rv><Head eyebrow="Ostatnia walka · FAME MMA" title={<>Moja ostatnia walka <span className="glowtext">w FAME MMA</span></>} text={LAST_FIGHT.intro} /></Rv>
        <Rv><div className="card"><div className="tagrow" style={{ margin: 0 }}><span className="tag blue">{LAST_FIGHT.event}</span><span className="tag loss">{LAST_FIGHT.result}</span></div>
          <h3 className="h3" style={{ margin: '14px 0 8px' }}>{LAST_FIGHT.title}</h3><div className="fight-meta"><span>{LAST_FIGHT.date}</span><span>{LAST_FIGHT.rules}</span></div>
          <p className="muted" style={{ margin: 0 }}>{LAST_FIGHT.body}</p></div></Rv>
        <Rv><p className="quote" style={{ marginTop: 36 }}>{LAST_FIGHT.quote}</p></Rv>
      </div></section>
    </>
  );
}
