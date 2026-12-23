'use client';
import { useEffect, useState, type ReactNode } from 'react';

export type LegalSec = { id: string; t: string; c: ReactNode };

/** Strona prawna: przyklejony spis treści po lewej, sekcje po prawej, podświetlanie aktualnej sekcji. */
export function LegalPage({ title, lead, updated, secs }: { title: ReactNode; lead: string; updated: string; secs: LegalSec[] }) {
  const [cur, setCur] = useState(secs[0].id);
  useEffect(() => {
    const on = () => {
      let id = secs[0].id;
      for (const s of secs) { const el = document.getElementById(s.id); if (el && el.getBoundingClientRect().top < 190) id = s.id; }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = secs[secs.length - 1].id;
      setCur(id);
    };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [secs]);
  return (
    <section className="ph legal">
      <div className="wrap">
        <header className="rv rv-l"><h1 className="display">{title}</h1><p className="lead">{lead}</p></header>
        <div className="legal-g">
          <nav className="glass toc" aria-label="Spis treści"><b>Spis treści</b><ol>{secs.map((s, i) => <li key={s.id}><a href={'#' + s.id} className={cur === s.id ? 'on' : ''} aria-current={cur === s.id ? 'location' : undefined}><i>{i + 1}</i>{s.t}</a></li>)}</ol><small>Aktualizacja: {updated}</small></nav>
          <div className="legal-b">{secs.map((s, i) => <section key={s.id} id={s.id} className="glass"><h2><span className="glowtext">{i + 1}. {s.t}</span></h2>{s.c}</section>)}</div>
        </div>
      </div>
    </section>
  );
}
