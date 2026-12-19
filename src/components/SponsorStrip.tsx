'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import type { Partner } from '@/content/site';
import { Logo } from '@/components/Logo';

const HIDE = ['/', '/partnerzy', '/konto', '/koszyk', '/zamowienie'];

/** Pasek z delikatnymi logotypami sponsorów, przewijany w prawo. Ukryty tam, gdzie sponsorzy są i tak wymienieni. */
export function SponsorStrip({ partners }: { partners: Partner[] }) {
  const path = usePathname();
  if (HIDE.some((h) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/')))) return null;
  const row = partners.map((p) => <Link key={p.slug} href="/partnerzy" className="ss-i" title={p.name} aria-label={p.name}><Logo name={p.logo} className="plogo-img" /></Link>);
  return (
    <section className="sstrip" aria-label="Sponsorzy i partnerzy">
      <div className="wrap"><div className="ss-head">Wspierają nas</div></div>
      <div className="ss-mask"><div className="ss-track">{row}{row}</div></div>
    </section>
  );
}
