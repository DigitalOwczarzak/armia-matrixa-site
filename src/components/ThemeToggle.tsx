'use client';
import { useEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

export function applyTheme(next: 'light' | 'dark') {
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('am-theme', next); } catch { /* tryb prywatny */ }
}

// Przełącznik z animacją: nowy motyw „rozlewa się” okręgiem od przycisku (View Transitions API).
// Bez obsługi API albo przy reduced-motion motyw zmienia się natychmiast.
export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.dataset.theme === 'light'); }, []);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const next = light ? 'dark' : 'light';
    const commit = () => { applyTheme(next); setLight(next === 'light'); };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reduced) return commit();
    // Nowy motyw odsłania się przez wycięty, wektorowy logotyp, który powiększa się od środka ekranu.
    const root = document.documentElement;
    root.classList.add('logo-vt');
    const t = doc.startViewTransition(() => flushSync(commit));
    t.ready.then(() => {
      root.animate(
        { maskSize: ['0px auto', '560vmax auto'], webkitMaskSize: ['0px auto', '560vmax auto'] } as unknown as PropertyIndexedKeyframes,
        { duration: 1500, easing: 'cubic-bezier(.7,0,.25,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
    (t as unknown as { finished: Promise<void> }).finished.finally(() => root.classList.remove('logo-vt'));
  };

  return (
    <button type="button" role="switch" aria-checked={light} aria-label={light ? 'Włącz tryb ciemny' : 'Włącz tryb jasny'} className={'tswitch' + (light ? ' is-light' : '')} onClick={toggle}>
      <span className="tswitch-thumb" aria-hidden="true" />
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
    </button>
  );
}
