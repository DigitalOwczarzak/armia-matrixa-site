'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Partner } from '@/content/site';
import { Logo } from '@/components/Logo';

const GROUP: Record<string, string> = { partner: 'Partner', sponsor: 'Sponsor', klub: 'Klub', inni: 'Zespół' };
const TAG: Record<string, string> = {
  nowi: 'Budownictwo · nadzór · inwestycje', stofin: 'Doradztwo finansowe', gentlemen: 'Barber shop · Chorzów', rodor: 'Instalacje · fotowoltaika · pompy ciepła',
  proinwest: 'Partner biznesowy', montage: 'Partner projektu', piroshop: 'Pirotechnika i oprawa eventów', charakterni: 'Odzież sportowa i uliczna',
  musclepump: 'Suplementy i odżywki', immortal: 'Suplementy i odżywki', sibiga: 'Sprzęt i odzież do sportów walki', paco: 'Klub sportów walki · Mysłowice',
  spartan: 'Klub sportów walki · Chorzów', forma: 'Fitness i siłownia · Mikołów', artnox: 'Menadżer MATRIXA', 'digital-owczarzak': 'Strona · sklep · branding',
};
const DUR = 7000;

/** Wyróżnione slajdy sponsorów i partnerów: automatyczne, z paskiem postępu i zakładkami z logotypami. */
export function PartnerSpotlight({ partners }: { partners: Partner[] }) {
  const order = ['sponsor', 'partner', 'klub', 'inni'];
  const list = [...partners].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [key, setKey] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const go = useCallback((n: number) => { setI((n + list.length) % list.length); setKey((k) => k + 1); }, [list.length]);
  useEffect(() => {
    if (paused || list.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => go(i + 1), DUR);
    return () => clearTimeout(t);
  }, [i, key, paused, go, list.length]);
  useEffect(() => { const b = tabs.current?.children[i] as HTMLElement | undefined; b && tabs.current && tabs.current.scrollTo({ left: b.offsetLeft - 24, behavior: 'smooth' }); }, [i]);
  const p = list[i]; if (!p) return null;
  return (
    <div className="spot" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="spot-stage" key={p.slug}>
        <div className="spot-logo"><Logo name={p.logo} className="plogo-img" label={p.name} /><i className="spot-ring" aria-hidden="true" /></div>
        <div className="spot-body">
          <div className="tagrow" style={{ margin: 0 }}><span className="tag blue">{p.role || GROUP[p.group]}</span>{TAG[p.slug] && <span className="tag">{TAG[p.slug]}</span>}{p.isNew && <span className="pill-new">NOWI</span>}</div>
          <h3 className="spot-name">{p.name}</h3>
          <p className="lead spot-text">{p.text}</p>
          {p.url && <a className="btn btn-sm" href={p.url} target="_blank" rel="noopener noreferrer">{p.cta || 'Odwiedź stronę'} →</a>}
        </div>
        <div className="spot-count">{String(i + 1).padStart(2, '0')}<small>/ {String(list.length).padStart(2, '0')}</small></div>
      </div>
      <div className="spot-progress" aria-hidden="true"><i key={key + '-' + i} className={paused ? 'is-paused' : ''} style={{ ['--dur' as string]: `${DUR}ms` } as CSSProperties} /></div>
      <div className="spot-nav">
        <button className="ibtn" aria-label="Poprzedni" onClick={() => go(i - 1)}>←</button>
        <div className="spot-tabs" ref={tabs}>
          {list.map((x, n) => <button key={x.slug} className={'spot-tab' + (n === i ? ' on' : '')} onClick={() => go(n)} aria-label={x.name} aria-current={n === i}><Logo name={x.logo} className="plogo-img" /></button>)}
        </div>
        <button className="ibtn" aria-label="Następny" onClick={() => go(i + 1)}>→</button>
      </div>
    </div>
  );
}
