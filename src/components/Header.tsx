'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV } from '@/content/site';
import { Logo } from '@/components/Logo';
import { NavCountdown } from '@/components/Countdown';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Search } from '@/components/Search';
import { useCart } from '@/components/Cart';

export function Header({ nextDropAt, shopOpen, loggedIn }: { nextDropAt: number | null; shopOpen: boolean; loggedIn: boolean }) {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { count, setOpen } = useCart();

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { document.body.style.overflow = menu || search ? 'hidden' : ''; }, [menu, search]);

  const active = (href: string) => path === href || path.startsWith(href + '/');

  return (
    <>
      <header className={'hdr' + (solid ? ' is-solid' : '')}>
        <div className="wrap hdr-in">
          <Link href="/" className="mlogo" aria-label="ARMIA MATRIXA™ – strona główna"><img className="mlogo-c" src="/logos/am-color.webp" alt="" width="64" height="45" decoding="async" /></Link>
          <nav className="hdr-nav" aria-label="Główne">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={'nav-a' + (active(n.href) ? ' is-active' : '') + (n.shop ? ' nav-shop' : '')}>
                {n.label}
                {n.shop && !shopOpen && <NavCountdown target={nextDropAt} />}
                {n.shop && shopOpen && <span className="nav-count"><i />Drop</span>}
              </Link>
            ))}
          </nav>
          <div className="hdr-end">
            <button className="ibtn" onClick={() => setSearch(true)} aria-label="Szukaj (Ctrl+K)"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg></button>
            <ThemeToggle />
            <Link href="/konto" className="ibtn" aria-label={loggedIn ? 'Moje konto' : 'Zaloguj się'}><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg></Link>
            <button className="ibtn" onClick={() => setOpen(true)} aria-label="Koszyk"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>{count > 0 && <span className="cart-n">{count}</span>}</button>
            <button className="ibtn burger" onClick={() => setMenu(true)} aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
          </div>
        </div>
      </header>

      <div className={'drawer-veil' + (menu ? ' on' : '')} onClick={() => setMenu(false)} />
      <aside className={'drawer' + (menu ? ' on' : '')} aria-hidden={!menu} aria-label="Menu">
        <div className="drawer-head"><img className="mlogo-c" src="/logos/am-color.webp" alt="ARMIA MATRIXA™" width="64" height="45" /><button className="ibtn" onClick={() => setMenu(false)} aria-label="Zamknij menu"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
        <div className="drawer-body">
          <nav className="mnav">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>{n.label}{n.shop ? (shopOpen ? <span className="nav-count"><i />Drop</span> : <NavCountdown target={nextDropAt} />) : <span>→</span>}</Link>
            ))}
            <Link href="/konto">{loggedIn ? 'Moje konto' : 'Zaloguj się'}<span>→</span></Link>
          </nav>
        </div>
      </aside>

      <Search open={search} onClose={() => setSearch(false)} />
    </>
  );
}
