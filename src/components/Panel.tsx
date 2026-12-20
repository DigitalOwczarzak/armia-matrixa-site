'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

/* Wspólne elementy paneli (admin + klient): ekran startowy z odsłonięciem, liczniki, szkielety, ikony, panel marki przy logowaniu. */
type Phase = 'boot' | 'go' | 'live';
const PhaseCtx = createContext<Phase>('live');
export const usePhase = () => useContext(PhaseCtx);

export function PanelShell({ className, title, children }: { className: string; title: string; children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('boot');
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const quick = matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(root.dataset.intro);
    if (quick) { setPhase('live'); setGone(true); return; }
    const a = setTimeout(() => setPhase('go'), 1250), b = setTimeout(() => setPhase('live'), 1250 + 1000), c = setTimeout(() => setGone(true), 1250 + 1100);
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c); };
  }, []);
  return (
    <PhaseCtx.Provider value={phase}>
      <div className={className + ' pshell'} data-boot={phase}>
        {children}
      </div>
      {!gone && (
        <div className={'pboot' + (phase !== 'boot' ? ' out' : '')} aria-hidden="true">
          <div className="pboot-in">
            <div className="pboot-ring"><img src="/logos/am-color.webp" alt="" width="132" height="93" /></div>
            <div className="pboot-t">{title}</div>
            <div className="pboot-bar"><i /></div>
            <div className="pboot-s">Ładowanie panelu…</div>
          </div>
        </div>
      )}
    </PhaseCtx.Provider>
  );
}

/** Liczba, która narasta od zera (ease-out) po zakończeniu ekranu startowego. */
export function Roll({ to, f = (n: number) => new Intl.NumberFormat('pl-PL').format(Math.round(n)), ms = 1100 }: { to: number; f?: (n: number) => string; ms?: number }) {
  const phase = usePhase();
  const [v, setV] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (phase === 'boot') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    const t0 = performance.now();
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / ms); setV(to * (1 - Math.pow(1 - p, 4))); if (p < 1) raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [to, phase, ms]);
  return <span className="roll">{f(v)}</span>;
}

export function Skel({ n = 6, h = 96 }: { n?: number; h?: number }) {
  return <div className="kpis">{Array.from({ length: n }, (_, i) => <div key={i} className="card skel" style={{ height: h, animationDelay: `${i * 0.08}s` }} />)}</div>;
}

const P: Record<string, string> = {
  dash: 'M4 13h6V4H4v9Zm10 7h6V4h-6v16ZM4 20h6v-3H4v3Z',
  orders: 'M5 8h14l-1.2 12H6.2L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  products: 'M3 12 12 3h8v8l-9 9-8-8Zm13-5h.01',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
  submissions: 'M4 6h16v12H4V6Zm0 1 8 6 8-6',
  partners: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 1a2.5 2.5 0 1 0 0-5M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 .2 6 1.6 6 5.5',
  push: 'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7Zm4 10a2 2 0 0 0 4 0',
  subscribers: 'M4 20V9l8-5 8 5v11M9 20v-6h6v6',
  mailing: 'm4 12 16-8-5 16-3-7-8-1Z',
  customers: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9c0-4.4 3.6-7 8-7s8 2.6 8 7',
  security: 'M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6l-8-3Zm-3 9 2.2 2.2L15.5 10',
  orders2: 'M5 8h14l-1.2 12H6.2L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  msgs: 'M4 5h16v11H9l-5 4V5Z',
  data: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9c0-4.4 3.6-7 8-7s8 2.6 8 7',
  pw: 'M6 11h12v9H6v-9Zm3 0V8a3 3 0 0 1 6 0v3',
  shop: 'M3 9h18l-1.5 10h-15L3 9Zm3-5h12l3 5H3l3-5Z',
  out: 'M10 5H5v14h5M15 8l4 4-4 4M9 12h10',
};
export function NavIcon({ k }: { k: string }) {
  return <svg className="nico" viewBox="0 0 24 24" aria-hidden="true"><path d={P[k] ?? P.dash} /></svg>;
}

export function LoginBrand({ kind }: { kind: 'admin' | 'customer' }) {
  const admin = kind === 'admin';
  return (
    <div className="lg2-brand">
      <div className="lg2-orb a" /><div className="lg2-orb b" />
      <div className="lg2-logo gb"><img src="/logos/am-color.webp" alt="ARMIA MATRIXA™" width="170" height="120" /></div>
      <div className="eyebrow">{admin ? 'Centrum dowodzenia' : 'Strefa klienta'} · #TEAMMATRIX</div>
      <h2 className="lg2-h">{admin ? <>Panel <span className="glowtext">administratora</span></> : <>Twoje konto <span className="glowtext">w Armii</span></>}</h2>
      <ul className="lg2-list">
        {(admin
          ? ['Zamówienia, produkty i klienci w jednym miejscu', 'Statystyki sprzedaży i strony na żywo', 'Mailing, zgłoszenia i powiadomienia push']
          : ['Status zamówień krok po kroku i dokument zamówienia', 'Wiadomości i odpowiedzi od zespołu MATRIXA', 'Szybsze zakupy i pierwszeństwo w dropach']
        ).map((t, i) => <li key={i} style={{ animationDelay: `${0.5 + i * 0.14}s` }}><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t}</li>)}
      </ul>
      <div className="lg2-mini" aria-hidden="true">{[38, 62, 44, 78, 56, 92, 70].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${0.8 + i * 0.08}s` }} />)}</div>
    </div>
  );
}
