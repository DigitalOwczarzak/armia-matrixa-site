'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Numer wizyty żyje tylko w pamięci tej karty: nic nie zapisujemy na urządzeniu.
let sid = '';
const send = (d: Record<string, unknown>) => fetch('/api/puls', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ s: sid, ...d }), keepalive: true }).catch(() => {});

function source() {
  const utm = new URLSearchParams(location.search).get('utm_source')?.toLowerCase() ?? '';
  let host = '';
  try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* brak źródła */ }
  const t = utm || host;
  if (!t || host === location.hostname) return 'www';
  for (const [k, r] of [['instagram', /instagram|^ig$/], ['facebook', /facebook|fb\.|^fb$|messenger/], ['tiktok', /tiktok/], ['youtube', /youtu/], ['google', /google/]] as const) if (r.test(t)) return k;
  return 'inne';
}

export function Pulse() {
  const path = usePathname();
  useEffect(() => {
    const first = !sid;
    if (first) sid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, '0')).join('');
    send({ p: path, ...(first ? { r: source() } : {}) });
  }, [path]);
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) send({}); }, 45_000);
    return () => clearInterval(t);
  }, []);
  return null;
}
