'use client';
import { useEffect, useRef } from 'react';

/** Cienki pasek postępu przewijania strony przy dolnej krawędzi ekranu. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const upd = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      if (ref.current) { ref.current.style.transform = `scaleX(${p})`; ref.current.style.opacity = p > 0.003 ? '1' : '0'; }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    const ro = new ResizeObserver(on); ro.observe(document.body);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <div className="sp" aria-hidden="true"><div className="sp-bar" ref={ref} /></div>;
}
