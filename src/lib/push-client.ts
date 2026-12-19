'use client';
// Przeglądarkowa strona powiadomień push: rejestracja service workera, zgoda i zapis subskrypcji na koncie.
const b64 = (s: string) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

export type PushSupport = 'ok' | 'unsupported' | 'ios-install' | 'denied' | 'disabled';

export function pushSupport(): PushSupport {
  if (typeof window === 'undefined') return 'unsupported';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return 'ios-install';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return 'ok';
}

export async function registerSW() {
  if (!('serviceWorker' in navigator)) return null;
  try { return await navigator.serviceWorker.register('/sw.js', { scope: '/' }); } catch { return null; }
}

export async function hasSubscription(): Promise<boolean> {
  if (!('serviceWorker' in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/');
    return Boolean(reg && (await reg.pushManager.getSubscription()) && Notification.permission === 'granted');
  } catch { return false; }
}

export async function enablePush(): Promise<{ ok: true } | { ok: false; message: string }> {
  const sup = pushSupport();
  if (sup === 'ios-install') return { ok: false, message: 'Na iPhonie dodaj stronę do ekranu głównego (Udostępnij → Do ekranu początkowego), otwórz ją stamtąd i włącz powiadomienia.' };
  if (sup === 'unsupported') return { ok: false, message: 'Ta przeglądarka nie obsługuje powiadomień push. Użyj Chrome, Edge, Firefox lub Safari 16.4+.' };
  if (sup === 'denied') return { ok: false, message: 'Powiadomienia są zablokowane w ustawieniach przeglądarki. Odblokuj je dla tej strony i spróbuj ponownie.' };
  const k = await fetch('/api/push/key').then((r) => r.json()).catch(() => null);
  if (!k?.enabled) return { ok: false, message: 'Powiadomienia są chwilowo wyłączone.' };
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return { ok: false, message: 'Bez zgody na powiadomienia nie możemy Cię zapisać. Zezwól i spróbuj ponownie.' };
  const reg = (await registerSW()) ?? (await navigator.serviceWorker.ready);
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.key) });
  const r = await fetch('/api/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: sub.toJSON() }) });
  if (!r.ok) return { ok: false, message: 'Nie udało się zapisać powiadomień. Zaloguj się i spróbuj ponownie.' };
  return { ok: true };
}

export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration('/');
  const sub = await reg?.pushManager.getSubscription();
  if (sub) {
    await fetch('/api/push/subscribe', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
    await sub.unsubscribe().catch(() => {});
  }
}
