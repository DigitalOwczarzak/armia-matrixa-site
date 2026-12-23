'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Dodaje klasę .in elementom .rv po wejściu w kadr (delikatne pojawianie się sekcji).
export function RevealInit() {
  const path = usePathname();
  useEffect(() => {
    // Siatki kart poniżej pierwszego ekranu: elementy wjeżdżają na zmianę z lewej i z prawej strony.
    document.querySelectorAll<HTMLElement>('.pgrid > *, .g2 > *, .g3 > *, .g4 > *, .flist > *, .soc > *').forEach((el) => {
      if (el.classList.contains('rv') || el.querySelector(':scope > .rv') || el.closest('.no-rv')) return;
      if (el.getBoundingClientRect().top < innerHeight * 0.9) return;
      const sib = Array.from(el.parentElement!.children), i = sib.indexOf(el);
      const cols = getComputedStyle(el.parentElement!).gridTemplateColumns.split(' ').length;
      const pos = cols > 1 ? (i % cols) / (cols - 1) : i % 2;
      el.classList.add('rv', pos < 0.5 ? 'rv-l' : pos > 0.5 ? 'rv-r' : 'rv-t'); el.style.setProperty('--d', `${(i % 4) * 0.07}s`);
    });
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv:not(.in)'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      let k = 0;
      for (const en of entries) if (en.isIntersecting) {
        const t = en.target as HTMLElement;
        if (!t.style.getPropertyValue('--d') || t.style.getPropertyValue('--d') === '0s') t.style.setProperty('--d', `${Math.min(k++, 6) * 0.1}s`);
        t.classList.add('in'); io.unobserve(t);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  return null;
}
