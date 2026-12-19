import type { CSSProperties } from 'react';

// Logotyp jako maska: kolor tła (biały w trybie ciemnym) płynnie zmienia się na niebieski po najechaniu.
export function Logo({ name, className = 'mlogo-img', label }: { name: string; className?: string; label?: string }) {
  return <span className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ '--m': `url(/logos/${name}.${name === 'am-mark' ? 'svg' : 'png'})` } as CSSProperties} />;
}
