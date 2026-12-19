import { fail, json, readJson, str, userOrFail } from '@/lib/api';
import { q } from '@/lib/db';

type Sub = { endpoint?: string; keys?: { p256dh?: string; auth?: string } };

export async function POST(req: Request) {
  const { user, res } = await userOrFail(req);
  if (!user) return res!;
  const b = await readJson<{ subscription?: Sub }>(req);
  const s = b?.subscription;
  if (!s?.endpoint || !s.keys?.p256dh || !s.keys?.auth || !/^https:\/\//.test(s.endpoint)) return fail('bad_request');
  await q(
    `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, ua) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (endpoint) DO UPDATE SET user_id=EXCLUDED.user_id, p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth, ua=EXCLUDED.ua`,
    [user.id, s.endpoint.slice(0, 600), s.keys.p256dh, s.keys.auth, str(req.headers.get('user-agent'), 200)]);
  return json({ ok: true });
}

export async function DELETE(req: Request) {
  const { user, res } = await userOrFail(req);
  if (!user) return res!;
  const b = await readJson<{ endpoint?: string }>(req);
  if (b?.endpoint) await q('DELETE FROM push_subscriptions WHERE endpoint=$1 AND user_id=$2', [b.endpoint, user.id]);
  return json({ ok: true });
}
