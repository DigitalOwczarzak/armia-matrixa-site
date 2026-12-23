import type { CSSProperties } from 'react';

// Logotyp jako maska: biały (w jasnym motywie granatowy), po najechaniu przechodzi w niebieski gradient z przelatującym światłem.
export function Logo({ name, className = 'lg', label }: { name: string; className?: string; label?: string }) {
  return <span className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ '--m': `url(/logos/${name}.${name === 'am-mark' ? 'svg' : name === 'am-full' ? 'webp' : 'png'})` } as CSSProperties} />;
}
