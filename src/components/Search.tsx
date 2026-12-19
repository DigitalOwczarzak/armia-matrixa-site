'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Hit = { title: string; text: string; href: string; tag: string };

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [term, setTerm] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => { if (open) { setTimeout(() => input.current?.focus(), 60); } else { setTerm(''); } }, [open]);
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const j = await r.json();
        setHits(j.hits ?? []); setSel(0);
      } catch { /* przerwane */ }
    }, 120);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [term, open]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter' && hits[sel]) { router.push(hits[sel].href); onClose(); }
  };

  return (
    <div className={'search-veil' + (open ? ' on' : '')} onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label="Wyszukiwarka" aria-hidden={!open}>
      <div className="search-box">
        <div className="search-input">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
          <input ref={input} value={term} onChange={(e) => setTerm(e.target.value)} onKeyDown={onKey} placeholder="Szukaj produktów, walk, partnerów…" aria-label="Szukaj" autoComplete="off" />
          <kbd>ESC</kbd>
        </div>
        <div className="search-res">
          {hits.length === 0 ? <div className="search-empty">{term ? 'Brak wyników. Spróbuj innego słowa.' : 'Zacznij pisać…'}</div> : hits.map((h, i) => (
            <Link key={h.href + h.title} href={h.href} className={i === sel ? 'sel' : ''} onClick={onClose} onMouseEnter={() => setSel(i)}>
              <span><b>{h.title}</b><small>{h.text}</small></span>
              <span className="search-tag">{h.tag}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
