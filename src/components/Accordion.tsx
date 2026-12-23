'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/Icons';

export type AccItem = { q: string; a: string; link?: { href: string; label: string } };

export function Accordion({ items }: { items: AccItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="fq-list">
      {items.map((it, i) => (
        <div key={it.q} className="rv rv-r" style={{ '--d': `${Math.min(i, 6) * 0.06}s` } as React.CSSProperties}><div className={'acc' + (open === i ? ' open' : '')}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span>{it.q}</span>
            <span className="acc-x" aria-hidden="true"><Icon n="plus" size={17} /></span>
          </button>
          <div className="acc-body" inert={open !== i}><div><div className="acc-in">
            <p>{it.a}</p>{it.link && <Link className="link-arrow" href={it.link.href}>{it.link.label} →</Link>}
          </div></div></div>
        </div></div>
      ))}
    </div>
  );
}
