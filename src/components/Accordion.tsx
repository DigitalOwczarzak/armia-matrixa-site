'use client';
import Link from 'next/link';
import { useState } from 'react';

export type AccItem = { q: string; a: string; link?: { href: string; label: string } };

export function Accordion({ items }: { items: AccItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div>
      {items.map((it, i) => (
        <div key={it.q} className={'acc' + (open === i ? ' open' : '')}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <span>{it.q}</span>
            <span className="plus" aria-hidden="true" />
          </button>
          <div className="acc-body" role="region"><div>
            <p>{it.a}{it.link && (<><br /><br /><Link className="link-arrow" href={it.link.href}>{it.link.label} →</Link></>)}</p>
          </div></div>
        </div>
      ))}
    </div>
  );
}
