'use client';
import { useEffect } from 'react';

// Wejście na stronę: od razu wycięte, wyśrodkowane logo AM (otwór w zasłonie), przez które widać stronę. Logo powiększa się, aż odsłoni całość. Przy każdym załadowaniu strony; pomijane przy ograniczonym ruchu.
const INIT = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.dataset.intro='1'}catch(e){}})()`;

export function Intro() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.intro) return;
    const done = () => { delete root.dataset.intro; };
    const t = setTimeout(done, 2100);
    const skip = (e: KeyboardEvent) => { if (e.key === 'Escape') done(); };
    window.addEventListener('keydown', skip);
    return () => { clearTimeout(t); window.removeEventListener('keydown', skip); };
  }, []);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INIT }} />
      <div className="intro" aria-hidden="true" onClick={() => { delete document.documentElement.dataset.intro; }}>
        <div className="intro-veil" />
        <div className="intro-ring" />
      </div>
    </>
  );
}
