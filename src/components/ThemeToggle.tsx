'use client';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '@/components/Icons';

export function applyTheme(next: 'light' | 'dark') {
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('am-theme', next); } catch { /* tryb prywatny */ }
}

const LOGO = 'url(/logos/am-mark.svg)';
const DISC = 'radial-gradient(circle closest-side, #000 99%, transparent)';

// Nowy motyw odsłania się przez wycięte logo AM, wyśrodkowane na ekranie przez cały czas powiększania.
export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.dataset.theme === 'light'); }, []);

  const toggle = () => {
    const next = light ? 'dark' : 'light';
    const commit = () => { applyTheme(next); setLight(next === 'light'); };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return commit();
    const st = document.createElement('style');
    st.textContent = `::view-transition-new(root){-webkit-mask:${LOGO} center/0 auto no-repeat,${DISC} center/0 0 no-repeat;mask:${LOGO} center/0 auto no-repeat,${DISC} center/0 0 no-repeat}`;
    document.head.appendChild(st);
    const t = doc.startViewTransition(() => flushSync(commit)) as unknown as { ready: Promise<void>; finished: Promise<void> };
    t.ready.then(() => {
      const f = (a: string, b: string, offset: number) => ({ maskSize: `${a} auto, ${b} ${b}`, webkitMaskSize: `${a} auto, ${b} ${b}`, offset });
      document.documentElement.animate([f('0vmax', '0vmax', 0), f('46vmax', '0vmax', 0.5), f('260vmax', '170vmax', 1)] as Keyframe[], { duration: 1100, easing: 'cubic-bezier(.5,0,.3,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
    t.finished.finally(() => st.remove());
  };

  return (
    <button type="button" role="switch" aria-checked={light} aria-label={light ? 'Włącz tryb ciemny' : 'Włącz tryb jasny'} title={light ? 'Tryb ciemny' : 'Tryb jasny'} className={'tsw' + (light ? ' is-light' : '')} onClick={toggle}>
      <span className={light ? '' : 'on'}><Icon n="moon" size={16} /></span>
      <span className={light ? 'on' : ''}><Icon n="sun" size={16} /></span>
    </button>
  );
}
