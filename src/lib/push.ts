import * as webpush from 'web-push';
import { isDbConfigured, one, q } from '@/lib/db';
import { SITE } from '@/content/site';

// Klucze VAPID: zmienne środowiskowe mają pierwszeństwo, w przeciwnym razie generujemy je raz i trzymamy w app_secrets.
let cached: { publicKey: string; privateKey: string } | null = null;

export async function vapid() {
  if (cached) return cached;
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (pub && priv) return (cached = { publicKey: pub, privateKey: priv });
  if (!isDbConfigured()) throw new Error('vapid unavailable');
  const rows = await q<{ key: string; value: string }>(`SELECT key, value FROM app_secrets WHERE key IN ('vapid_public','vapid_private')`);
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  if (m.vapid_public && m.vapid_private) return (cached = { publicKey: m.vapid_public, privateKey: m.vapid_private });
  const k = webpush.generateVAPIDKeys();
  await q(`INSERT INTO app_secrets (key, value) VALUES ('vapid_public',$1),('vapid_private',$2) ON CONFLICT (key) DO NOTHING`, [k.publicKey, k.privateKey]);
  const again = await q<{ key: string; value: string }>(`SELECT key, value FROM app_secrets WHERE key IN ('vapid_public','vapid_private')`);
  const mm = Object.fromEntries(again.map((r) => [r.key, r.value]));
  return (cached = { publicKey: mm.vapid_public, privateKey: mm.vapid_private });
}

export type PushPayload = { title: string; body: string; url?: string; tag?: string };
type Sub = { id: number; endpoint: string; p256dh: string; auth: string };

/** Wysyła powiadomienie na jedno urządzenie. Zwraca true, gdy dotarło; martwe subskrypcje (404/410) usuwa. */
export async function sendPush(sub: Sub, payload: PushPayload): Promise<boolean> {
  const k = await vapid();
  webpush.setVapidDetails(`mailto:${process.env.MAIL_TO || 'kontakt@armiamatrixa.pl'}`, k.publicKey, k.privateKey);
  try {
    await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify({ url: SITE.url, ...payload }), { TTL: 60 * 60 * 24, urgency: 'high' });
    await q('UPDATE push_subscriptions SET last_ok_at = now() WHERE id = $1', [sub.id]);
    return true;
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) await q('DELETE FROM push_subscriptions WHERE id = $1', [sub.id]);
    else console.error('push error', code);
    return false;
  }
}

/** Personalizacja: {imie} → imię klienta (pierwszy człowiek z konta), {kolejka} → numer w kolejce. */
export const personalize = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/** Powiadamia po kolei, w kolejności zapisu. Zwraca liczby wysłanych/pominiętych. */
export async function notifySignups(opts: { title: string; body: string; url: string; onlyNew?: boolean }) {
  const rows = await q<{ signup_id: number; position: number; name: string; id: number; endpoint: string; p256dh: string; auth: string }>(
    `SELECT s.id AS signup_id, row_number() OVER (ORDER BY s.id)::int AS position, u.name, p.id, p.endpoint, p.p256dh, p.auth
       FROM preorder_signups s JOIN users u ON u.id = s.user_id JOIN push_subscriptions p ON p.user_id = s.user_id
      WHERE s.drop_key = 'next' ${opts.onlyNew ? 'AND s.notified_at IS NULL' : ''}
      ORDER BY s.id, p.id`);
  let sent = 0, failed = 0;
  const done = new Set<number>();
  for (const r of rows) {
    const first = (r.name || '').trim().split(/\s+/)[0] || 'Zawodniku';
    const ok = await sendPush(r, { title: personalize(opts.title, { imie: first, kolejka: r.position }), body: personalize(opts.body, { imie: first, kolejka: r.position }), url: opts.url, tag: 'drop' });
    if (ok) { sent++; done.add(r.signup_id); } else failed++;
  }
  if (done.size) await q('UPDATE preorder_signups SET notified_at = now() WHERE id = ANY($1::bigint[])', [[...done]]);
  return { sent, failed, signups: new Set(rows.map((r) => r.signup_id)).size };
}

export async function userPushCount(userId: number) {
  return (await one<{ n: number }>('SELECT count(*)::int AS n FROM push_subscriptions WHERE user_id = $1', [userId]))?.n ?? 0;
}
