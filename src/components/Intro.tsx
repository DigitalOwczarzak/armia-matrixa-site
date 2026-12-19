'use client';
import { useEffect } from 'react';

// Wejście na stronę: wektorowe logo (białe w ciemnym, ciemne w jasnym motywie) błyska, po czym kamera
// „wjeżdża” w logo, a przez jego kształt widać już stronę. Przy każdym załadowaniu strony; pomijane przy ograniczonym ruchu.
const INIT = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.documentElement.dataset.intro='1'}catch(e){}})()`;

export function Intro() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.intro) return;
    const done = () => { delete root.dataset.intro; };
    const t = setTimeout(done, 3300);
    const skip = (e: KeyboardEvent) => { if (e.key === 'Escape') done(); };
    window.addEventListener('keydown', skip);
    return () => { clearTimeout(t); window.removeEventListener('keydown', skip); };
  }, []);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INIT }} />
      <div className="intro" aria-hidden="true" onClick={() => { delete document.documentElement.dataset.intro; }}>
        <div className="intro-veil" />
        <div className="intro-fill" />
      </div>
    </>
  );
}
