'use client';
import { useEffect, useState } from 'react';

export function useCountdown(target: string | number | null) {
  const t = target ? (typeof target === 'number' ? target : Date.parse(target)) : NaN;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null || !Number.isFinite(t)) return { ready: false, done: false, d: 0, h: 0, m: 0, s: 0, total: 0 };
  const total = Math.max(0, t - now);
  const s = Math.floor(total / 1000);
  return { ready: true, done: total <= 0, total, d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function Countdown({ target, big = false, doneText = 'Start!' }: { target: string | number | null; big?: boolean; doneText?: string }) {
  const c = useCountdown(target);
  if (c.ready && c.done) return <div className="cd-done">{doneText}</div>;
  const cells: [string, string][] = [[c.ready ? pad(c.d) : '--', 'dni'], [c.ready ? pad(c.h) : '--', 'godz'], [c.ready ? pad(c.m) : '--', 'min'], [c.ready ? pad(c.s) : '--', 'sek']];
  return (
    <div className={'cd' + (big ? ' is-big' : '')} role="timer" aria-live="off">
      {cells.map(([n, l]) => (
        <div className="cd-cell" key={l}><span className="cd-n">{n}</span><span className="cd-l">{l}</span></div>
      ))}
    </div>
  );
}

// Kompaktowe odliczanie w menu przy SKLEP.
export function NavCountdown({ target }: { target: string | number | null }) {
  const c = useCountdown(target);
  if (!c.ready || c.done) return null;
  return <span className="nav-count" title="Do startu kolejnego pre-orderu"><i />{c.d > 0 ? `${c.d}d ` : ''}{pad(c.h)}:{pad(c.m)}:{pad(c.s)}</span>;
}
