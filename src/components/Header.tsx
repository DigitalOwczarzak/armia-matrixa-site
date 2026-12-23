'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV } from '@/content/site';
import { Icon } from '@/components/Icons';
import { NavCountdown } from '@/components/Countdown';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Search } from '@/components/Search';
import { useCart } from '@/components/Cart';

export function Header({ nextDropAt, shopOpen, loggedIn }: { nextDropAt: number | null; shopOpen: boolean; loggedIn: boolean }) {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { count, setOpen, bump } = useCart();

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 16);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
      if (e.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { document.body.style.overflow = menu || search ? 'hidden' : ''; }, [menu, search]);

  const active = (href: string) => path === href || (href !== '/' && path.startsWith(href + '/'));

  return (
    <>
      <header className={'hdr' + (solid ? ' is-solid' : '')}>
        <div className="hdr-in">
          <Link href="/" className="mlogo" aria-label="ARMIA MATRIXA™ – strona główna"><img className="mlogo-c" src="/logos/am-full-sm.webp" alt="" width="170" height="120" decoding="async" /></Link>
          <nav className="hdr-nav" aria-label="Główne">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined} className={'nav-a' + (active(n.href) ? ' is-active' : '')}>
                <span className="nav-t">{n.label}</span>
                {n.shop && nextDropAt && <NavCountdown target={nextDropAt} />}
                {n.shop && !nextDropAt && shopOpen && <span className="nav-count"><i />Drop</span>}
              </Link>
            ))}
          </nav>
          <div className="hdr-end">
            <button className="ibtn" onClick={() => setSearch(true)} aria-label="Szukaj (Ctrl+K)" title="Szukaj"><Icon n="search" size={20} /></button>
            <Link href="/konto" className="ibtn" aria-label={loggedIn ? 'Moje konto' : 'Zaloguj się'} title={loggedIn ? 'Moje konto' : 'Zaloguj się'}><Icon n="user" size={21} /></Link>
            <button id="cart-target" key={bump} className={'ibtn' + (bump ? ' bump' : '')} onClick={() => setOpen(true)} aria-label="Koszyk" title="Koszyk"><Icon n="cart" size={21} />{count > 0 && <span className="cart-n">{count}</span>}</button>
            <ThemeToggle />
            <button className="ibtn burger" onClick={() => setMenu(true)} aria-label="Menu"><Icon n="menu" size={23} /></button>
          </div>
        </div>
      </header>

      <div className={'drawer-veil' + (menu ? ' on' : '')} onClick={() => setMenu(false)} />
      <aside className={'drawer' + (menu ? ' on' : '')} aria-hidden={!menu} aria-label="Menu">
        <div className="drawer-head"><img className="mlogo-c" src="/logos/am-full-sm.webp" alt="ARMIA MATRIXA™" width="170" height="120" /><button className="ibtn" onClick={() => setMenu(false)} aria-label="Zamknij menu"><Icon n="close" size={21} /></button></div>
        <div className="drawer-body">
          <nav className="mnav">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={active(n.href) ? 'is-active' : ''}>{n.label}{n.shop && nextDropAt ? <NavCountdown target={nextDropAt} /> : <Icon n="right" size={16} />}</Link>
            ))}
            <Link href="/konto" className={active('/konto') ? 'is-active' : ''}>{loggedIn ? 'Moje konto' : 'Zaloguj się'}<Icon n="user" size={18} /></Link>
          </nav>
        </div>
      </aside>

      <Search open={search} onClose={() => setSearch(false)} />
    </>
  );
}
