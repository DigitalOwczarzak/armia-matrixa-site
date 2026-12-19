'use client';
import { useEffect, useState } from 'react';
import { registerSW } from '@/lib/push-client';

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: BIP | null = null;

// Rejestruje service worker (push + PWA) i pozwala zainstalować aplikację przyciskiem.
export function PwaInit() {
  useEffect(() => {
    registerSW();
    const h = (e: Event) => { e.preventDefault(); deferred = e as BIP; window.dispatchEvent(new Event('am-installable')); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  return null;
}

export function InstallApp() {
  const [can, setCan] = useState(false);
  useEffect(() => {
    const u = () => setCan(Boolean(deferred));
    u(); window.addEventListener('am-installable', u);
    return () => window.removeEventListener('am-installable', u);
  }, []);
  if (!can) return null;
  return <button className="btn" onClick={async () => { await deferred?.prompt(); deferred = null; setCan(false); }}>Zainstaluj aplikację</button>;
}
