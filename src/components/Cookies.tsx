'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

// Strona nie używa ciasteczek marketingowych ani analitycznych; informujemy tylko o technicznych (motyw, koszyk, sesja).
export function Cookies() {
  const [show, setShow] = useState(false);
  useEffect(() => { try { setShow(!localStorage.getItem('am-cookies')); } catch { /* */ } }, []);
  if (!show) return null;
  return (
    <div role="dialog" aria-label="Informacja o plikach cookie" style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 84, zIndex: 120, width: 'min(460px, calc(100vw - 24px))', padding: '18px 20px', borderRadius: 6, background: 'var(--surface-solid)', border: '1px solid var(--line-strong)', boxShadow: 'var(--shadow)' }}>
      <p style={{ margin: '0 0 12px', fontSize: 14 }} className="muted">Używamy wyłącznie plików niezbędnych do działania strony: motyw, koszyk i logowanie. Bez śledzenia reklamowego. <Link href="/polityka-prywatnosci" style={{ textDecoration: 'underline' }}>Szczegóły</Link></p>
      <button className="btn btn-sm btn-primary" onClick={() => { try { localStorage.setItem('am-cookies', '1'); } catch { /* */ } setShow(false); }}>Rozumiem</button>
    </div>
  );
}
