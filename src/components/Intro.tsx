'use client';
import { useEffect, useRef } from 'react';
import { AM_PATH } from '@/content/logo-path';

// Wejście na stronę: wycięte logo AM dokładnie na środku ekranu, przez które widać stronę.
// Skalowanie liczone od środka znaku (367.4 × 254.9), więc logo nie ucieka na boki.
const INIT = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.dataset.intro='1'}catch(e){}})()`;
const CX = 367.4, CY = 254.9, R = 60000;

export function Intro() {
  const g = useRef<SVGGElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const kill = useRef<() => void>(() => {});
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.intro) return;
    let raf = 0; const t0 = performance.now();
    const HOLD = 420, ZOOM = 1150;
    const done = () => { cancelAnimationFrame(raf); delete root.dataset.intro; };
    kill.current = done;
    const step = (now: number) => {
      const t = now - t0;
      const p = Math.min(1, Math.max(0, (t - HOLD) / ZOOM));
      const s = 1 + 0.03 * Math.min(1, t / HOLD) + 13 * Math.pow(p, 3.2);
      g.current?.setAttribute('transform', `scale(${s.toFixed(4)})`);
      if (svg.current) svg.current.style.opacity = String(p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4);
      if (p >= 1) return done();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const skip = (e: KeyboardEvent) => { if (e.key === 'Escape') done(); };
    addEventListener('keydown', skip);
    const safety = setTimeout(done, 3500);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); removeEventListener('keydown', skip); };
  }, []);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INIT }} />
      <div className="intro" aria-hidden="true" onClick={() => kill.current()}>
        <svg ref={svg} viewBox="-600 -600 1200 1200" preserveAspectRatio="xMidYMid meet" style={{ overflow: 'visible' }}>
          <defs><linearGradient id="ig" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#bcd8ff" /><stop offset=".5" stopColor="#4a9dff" /><stop offset="1" stopColor="#1f6bff" /></linearGradient></defs>
          <g ref={g}>
            <g transform={`translate(${-CX} ${-CY})`}>
              <path fillRule="evenodd" fill="var(--bg)" d={`M${-R} ${-R}H${R}V${R}H${-R}Z ${AM_PATH}`} />
              <path d={AM_PATH} fill="none" stroke="url(#ig)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            </g>
          </g>
        </svg>
      </div>
    </>
  );
}
