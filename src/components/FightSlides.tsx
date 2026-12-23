'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { FIGHTS } from '@/content/site';
import { Icon } from '@/components/Icons';

const METHOD: Record<string, string> = { TKO: 'przed czasem', DEC: 'decyzja sędziów' };
const DET: Record<string, string> = { 'MAJORITY': 'większościowa', '3 RUNDY': 'pełne 3 rundy', '0:48 · R1': '48 sekund, runda 1' };

/** Moja droga: przestrzenne slajdy plakatów z walk, z autoodtwarzaniem, strzałkami, klawiaturą i przeciąganiem. */
export function FightSlides() {
  const [i, setI] = useState(FIGHTS.length - 1);
  const [hold, setHold] = useState(false);
  const x0 = useRef<number | null>(null);
  const moved = useRef(false);
  const go = useCallback((d: number) => setI((c) => (c + d + FIGHTS.length) % FIGHTS.length), []);
  useEffect(() => {
    if (hold || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => go(1), 5200);
    return () => clearInterval(t);
  }, [hold, go]);
  const down = (e: PointerEvent) => { x0.current = e.clientX; moved.current = false; setHold(true); };
  const up = (e: PointerEvent) => { if (x0.current !== null && Math.abs(e.clientX - x0.current) > 45) { moved.current = true; go(e.clientX < x0.current ? 1 : -1); } x0.current = null; };
  const f = FIGHTS[i];
  return (
    <div className="fs" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} role="group" aria-roledescription="karuzela" aria-label="Moja droga w FAME MMA"
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}>
      <div className="fs-stage" onPointerDown={down} onPointerUp={up}>
        {FIGHTS.map((x, k) => {
          let o = k - i; const n = FIGHTS.length; if (o > n / 2) o -= n; if (o < -n / 2) o += n;
          return (
            <button key={x.no} type="button" className={'fs-card' + (o === 0 ? ' is-on' : '')} style={{ '--o': o, '--a': Math.abs(o) } as CSSProperties} onClick={() => { if (!moved.current) setI(k); }} aria-label={`${x.event}: MATRIX vs ${x.opponent}`} aria-current={o === 0}>
              <img src={x.poster} alt="" width={1080} height={1350} loading="lazy" draggable={false} />
              <span className={'tag ' + (x.win ? 'win' : 'loss')}>{x.win ? 'Zwycięstwo' : 'Przegrana'}</span>
            </button>
          );
        })}
      </div>
      <div className="glass fs-info" key={i} aria-live="polite">
        <div className="fs-meta"><span className="tag blue">{f.event}</span><span className="tag">{f.date}</span><span className="tag">{f.rules}</span></div>
        <h3>Matrix vs {f.opponent}</h3>
        <p><b style={{ color: 'var(--text)' }}>{f.method}, {METHOD[f.method]} ({DET[f.detail] ?? f.detail}).</b> {f.text}</p>
      </div>
      <div className="fs-ctl">
        <button type="button" className="arr" onClick={() => go(-1)} aria-label="Poprzednia walka"><Icon n="left" size={18} /></button>
        <div className="fs-dots">{FIGHTS.map((x, k) => <button key={x.no} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={x.event} />)}</div>
        <button type="button" className="arr" onClick={() => go(1)} aria-label="Następna walka"><Icon n="right" size={18} /></button>
      </div>
    </div>
  );
}
