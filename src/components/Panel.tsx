'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icons';
import { ThemeToggle } from '@/components/ThemeToggle';

/* Wspólna rama paneli (administrator i klient): szklany pasek boczny, górny pasek z wyszukiwarką i powiadomieniami. */
export type NavItem = { k: string; l: string; n?: number };
export type Hit = { k: string; t: string; s?: string; go: () => void };
export type Alert = { t: string; go: () => void };

export function PanelFrame({ title, name, sub, nav, tab, onTab, onLogout, find, alerts, toast = '', children }: {
  title: string; name: string; sub: string; nav: NavItem[]; tab: string; onTab: (k: string) => void; onLogout: () => void;
  find: (q: string) => Hit[]; alerts: Alert[]; toast?: string; children: ReactNode;
}) {
  const [slim, setSlim] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [bell, setBell] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const main = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { setSlim(localStorage.getItem('am-side') === '1'); } catch { /* tryb prywatny */ }
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); }
      if (e.key === 'Escape') { setBell(false); setMenu(false); input.current?.blur(); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  const fold = () => setSlim((v) => { try { localStorage.setItem('am-side', v ? '0' : '1'); } catch { /* tryb prywatny */ } return !v; });
  const go = (k: string) => { onTab(k); setMenu(false); main.current?.scrollTo({ top: 0 }); };
  const hits = q.trim() ? find(q.trim().toLowerCase()).slice(0, 8) : [];
  const pick = (h?: Hit) => { if (!h) return; h.go(); setQ(''); input.current?.blur(); setMenu(false); };

  return (
    <div className={'pn' + (slim ? ' is-slim' : '') + (menu ? ' is-menu' : '')}>
      <aside className="pn-side" aria-label={title}>
        <Link href="/" className="pn-logo" aria-label="Strona główna"><img src="/logos/am-full.webp" alt="ARMIA MATRIXA™" width={705} height={499} /></Link>
        <div className="pn-role">{title}</div>
        <nav className="pn-nav">
          {nav.map((i) => <button key={i.k} type="button" className={'pn-a' + (tab === i.k ? ' is-on' : '')} aria-current={tab === i.k ? 'page' : undefined} title={i.l} onClick={() => go(i.k)}><NavIcon k={i.k} /><span>{i.l}</span>{Boolean(i.n) && <em>{i.n}</em>}</button>)}
        </nav>
        <div className="pn-end">
          <Link href="/" className="pn-a"><Icon n="home" size={18} /><span>Wróć na stronę</span></Link>
          <button type="button" className="pn-a pn-out" onClick={onLogout}><Icon n="out" size={18} /><span>Wyloguj</span></button>
          <button type="button" className="pn-fold" onClick={fold} aria-expanded={!slim}><Icon n="left" size={16} /><span>Zwiń panel</span></button>
        </div>
      </aside>
      <button type="button" className="pn-veil" aria-label="Zamknij menu" tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)} />
      <div className="pn-main" ref={main}>
        <header className="pn-top">
          <button type="button" className="ibtn pn-burger" aria-label="Menu panelu" aria-expanded={menu} onClick={() => setMenu(true)}><Icon n="menu" size={20} /></button>
          <div className="pn-hi"><b>Cześć, <span className="glowtext">{name}</span></b><small>{sub}</small></div>
          <div className="pn-find">
            <Icon n="search" size={17} />
            <input ref={input} value={q} placeholder="Szukaj w panelu" aria-label="Szukaj w panelu" onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
              onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={(e) => { if (e.key === 'Enter') pick(hits[sel]); if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); } }} />
            <kbd>Ctrl K</kbd>
            {focus && q.trim() && <div className="pn-pop pn-hits">{hits.length ? hits.map((h, i) => <button key={h.k} type="button" className={i === sel ? 'is-on' : ''} onMouseDown={() => pick(h)}><b>{h.t}</b>{h.s && <small>{h.s}</small>}</button>) : <p>Brak wyników.</p>}</div>}
          </div>
          <div className="pn-bell">
            <button type="button" className="ibtn" aria-label={`Powiadomienia: ${alerts.length}`} aria-expanded={bell} onClick={() => setBell(!bell)}><Icon n="bell" size={20} />{alerts.length > 0 && <i>{alerts.length}</i>}</button>
            {bell && <div className="pn-pop">{alerts.length ? alerts.map((a) => <button key={a.t} type="button" onClick={() => { a.go(); setBell(false); }}><b>{a.t}</b></button>) : <p>Wszystko na bieżąco.</p>}</div>}
          </div>
          <ThemeToggle />
        </header>
        <div key={tab} className="pn-body">{children}</div>
      </div>
      <div className={'toast' + (toast ? ' on' : '')} role="status">{toast}</div>
    </div>
  );
}

const fmtN = (n: number) => new Intl.NumberFormat('pl-PL').format(Math.round(n));
/** Liczba, która płynnie przechodzi do nowej wartości. */
export function Roll({ to, f = fmtN, ms = 800 }: { to: number; f?: (n: number) => string; ms?: number }) {
  const [v, setV] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    const from = cur.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { cur.current = to; setV(to); return; }
    const t0 = performance.now(); let raf = 0;
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / ms); cur.current = from + (to - from) * (1 - Math.pow(1 - p, 4)); setV(cur.current); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <span className="roll">{f(v)}</span>;
}

export function Skel({ n = 4, h = 130 }: { n?: number; h?: number }) {
  return <div className="kpis">{Array.from({ length: n }, (_, i) => <div key={i} className="glass skel" style={{ height: h }} />)}</div>;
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
  msgs: 'M4 5h16v11H9l-5 4V5Z',
  data: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9c0-4.4 3.6-7 8-7s8 2.6 8 7',
  pw: 'M6 11h12v9H6v-9Zm3 0V8a3 3 0 0 1 6 0v3',
  money: 'M3 7h18v11H3V7Zm9 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 4h12',
  conv: 'M4 5h16l-6 8v6l-4-2v-4L4 5Z',
  basket: 'M4 9h16l-2 11H6L4 9Zm4 0 3-6m5 6-3-6',
};
export function NavIcon({ k, size = 19 }: { k: string; size?: number }) {
  return <svg className="nico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[k] ?? P.dash} /></svg>;
}
