'use client';
import { useEffect, useRef, useState } from 'react';

// Padający śnieg (canvas) z przełącznikiem w lewym dolnym rogu. Wyłączony domyślnie przy „ogranicz ruch”.
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState<boolean | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('am-snow');
    setOn(saved ? saved === '1' : !matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!on) return;
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    let w = 0, h = 0, raf = 0, last = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    type Flake = { x: number; y: number; r: number; v: number; s: number; p: number };
    let flakes: Flake[] = [];
    const make = (top = false): Flake => ({ x: Math.random() * w, y: top ? -10 : Math.random() * h, r: 0.8 + Math.random() * 2.6, v: 24 + Math.random() * 46, s: 0.4 + Math.random() * 1.1, p: Math.random() * 6.28 });
    const resize = () => {
      w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(150, Math.max(46, (w * h) / 14000)));
      flakes = Array.from({ length: n }, () => make());
    };
    resize();
    const light = () => document.documentElement.dataset.theme === 'light';
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      ctx.clearRect(0, 0, w, h);
      const lt = light();
      for (const f of flakes) {
        f.y += f.v * dt; f.p += f.s * dt; f.x += Math.sin(f.p) * 14 * dt;
        if (f.y > h + 8) Object.assign(f, make(true));
        if (f.x < -8) f.x = w + 8; else if (f.x > w + 8) f.x = -8;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = lt ? `rgba(30,100,235,${0.25 + f.r / 6})` : `rgba(235,244,255,${0.35 + f.r / 5})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    raf = requestAnimationFrame(frame);
    addEventListener('resize', resize); document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis); };
  }, [on]);

  const toggle = () => { const n = !on; setOn(n); localStorage.setItem('am-snow', n ? '1' : '0'); };
  if (on === null) return null;
  return (
    <>
      {on && <canvas ref={ref} className="snow" aria-hidden="true" />}
      <button type="button" className={'snow-btn' + (on ? ' is-on' : '')} onClick={toggle} aria-pressed={on} aria-label={on ? 'Wyłącz śnieg' : 'Włącz śnieg'} title={on ? 'Wyłącz śnieg' : 'Włącz śnieg'}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 2v20M4.2 7l15.6 10M4.2 17 19.8 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" />{!on && <path d="M3 3l18 18" strokeWidth="2.2" />}</svg>
      </button>
    </>
  );
}
