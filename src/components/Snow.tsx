'use client';
import { useEffect, useRef, useState } from 'react';

// Padający śnieg: prawdziwe, sześcioramienne płatki (kryształki) rysowane na canvasie. Przełącznik w lewym dolnym rogu.
type Sprite = HTMLCanvasElement;
function drawFlake(size: number, kind: number, color: string): Sprite {
  const dpr = 2, c = document.createElement('canvas');
  c.width = c.height = Math.ceil(size * dpr); const g = c.getContext('2d')!;
  g.scale(dpr, dpr); g.translate(size / 2, size / 2);
  g.strokeStyle = color; g.fillStyle = color; g.lineCap = 'round';
  const R = size / 2 - 1;
  g.lineWidth = Math.max(0.7, size / 16);
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate((i * Math.PI) / 3);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
    if (kind === 0) { // klasyczna gwiazdka z rozwidleniami
      for (const f of [0.42, 0.68]) { const y = -R * f, l = R * (f < 0.5 ? 0.36 : 0.26); g.beginPath(); g.moveTo(0, y); g.lineTo(-l * 0.8, y - l * 0.6); g.moveTo(0, y); g.lineTo(l * 0.8, y - l * 0.6); g.stroke(); }
    } else if (kind === 1) { // pierzasta
      for (const f of [0.3, 0.5, 0.7]) { const y = -R * f, l = R * 0.22; g.beginPath(); g.moveTo(-l, y - l * 0.7); g.lineTo(0, y); g.lineTo(l, y - l * 0.7); g.stroke(); }
    } else if (kind === 2) { // z rombami na końcach
      const y = -R * 0.72; g.beginPath(); g.moveTo(0, -R); g.lineTo(R * 0.14, y); g.lineTo(0, -R * 0.5); g.lineTo(-R * 0.14, y); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, -R * 0.3); g.lineTo(-R * 0.2, -R * 0.45); g.moveTo(0, -R * 0.3); g.lineTo(R * 0.2, -R * 0.45); g.stroke();
    } else { // prosta z kropką
      g.beginPath(); g.arc(0, -R, Math.max(0.8, size / 14), 0, 6.283); g.fill();
      g.beginPath(); g.moveTo(-R * 0.22, -R * 0.55); g.lineTo(0, -R * 0.4); g.lineTo(R * 0.22, -R * 0.55); g.stroke();
    }
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, Math.max(1, size / 14), 0, 6.283); g.fill();
  return c;
}

export function Snow({ heavy = false }: { heavy?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState<boolean | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('am-snow');
    setOn(saved && !heavy ? saved === '1' : !matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, [heavy]);

  useEffect(() => {
    if (!on) return;
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    let w = 0, h = 0, raf = 0, last = 0, sprites: Sprite[][] = [], theme = '';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const SIZES = heavy ? [8, 12, 18, 28, 44] : [9, 13, 18, 26, 36];
    const build = () => {
      const lt = document.documentElement.dataset.theme === 'light'; theme = lt ? 'l' : 'd';
      const col = lt ? 'rgba(40,110,240,.92)' : 'rgba(240,247,255,.96)';
      sprites = SIZES.map((s) => [0, 1, 2, 3].map((k) => drawFlake(s, k, col)));
    };
    type Flake = { x: number; y: number; z: number; k: number; v: number; s: number; p: number; a: number; rot: number; vr: number; o: number };
    let flakes: Flake[] = [];
    const make = (top = false): Flake => {
      const z = Math.min(4, Math.floor(Math.pow(Math.random(), 1.5) * 5));
      return { x: Math.random() * w, y: top ? -40 : Math.random() * h, z, k: Math.floor(Math.random() * 4), v: (heavy ? 34 + z * 16 : 20 + z * 9) + Math.random() * 22, s: 0.4 + Math.random() * 0.9, p: Math.random() * 6.28, a: 10 + z * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.1, o: 0.45 + z * 0.12 };
    };
    const resize = () => {
      w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = heavy ? Math.round(Math.min(260, Math.max(90, (w * h) / 7000))) : Math.round(Math.min(90, Math.max(28, (w * h) / 22000)));
      flakes = Array.from({ length: n }, () => make());
    };
    build(); resize();
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
      const now = document.documentElement.dataset.theme === 'light' ? 'l' : 'd';
      if (now !== theme) build();
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt; f.p += f.s * dt; f.rot += f.vr * dt;
        if (heavy) f.x += (Math.sin(t / 2600) * 26 + 14) * dt * (0.4 + f.z * 0.25);
        if (f.x > w + 40) f.x = -40; else if (f.x < -40) f.x = w + 40;
        const x = f.x + Math.sin(f.p) * f.a;
        if (f.y > h + 40) Object.assign(f, make(true));
        const sp = sprites[f.z][f.k], sz = SIZES[f.z];
        ctx.globalAlpha = f.o; ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.rot); ctx.drawImage(sp, -sz / 2, -sz / 2, sz, sz); ctx.restore();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    raf = requestAnimationFrame(frame);
    addEventListener('resize', resize); document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', vis); };
  }, [on, heavy]);

  const toggle = () => { const n = !on; setOn(n); localStorage.setItem('am-snow', n ? '1' : '0'); };
  if (on === null) return null;
  return (
    <>
      {on && <canvas ref={ref} className={heavy ? 'snow is-heavy' : 'snow'} aria-hidden="true" />}
      <button type="button" className={'snow-btn' + (on ? ' is-on' : '')} onClick={toggle} aria-pressed={on} aria-label={on ? 'Wyłącz śnieg' : 'Włącz śnieg'} title={on ? 'Wyłącz śnieg' : 'Włącz śnieg'}>
        <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((r) => <path key={r} transform={`rotate(${r} 16 16)`} d="M16 16V2.5M16 6.5l-2.8-2.4M16 6.5l2.8-2.4M16 10.8l-3.6-2.9M16 10.8l3.6-2.9" />)}
          <path d="M16 13.2l2.42 1.4v2.8L16 18.8l-2.42-1.4v-2.8Z" />
          {!on && <path d="M4 4l24 24" strokeWidth="2.4" />}
        </svg>
      </button>
    </>
  );
}
