import crypto from 'node:crypto';
import { gateOk } from '@/lib/admin-gate';
import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { mfaRequired, startSession } from '@/lib/auth';
import { isDbConfigured, one } from '@/lib/db';
import { demoAllowed } from '@/lib/demo';

// Wejście pokazowe jednym kliknięciem. Po premierze strony (LAUNCH_AT) wyłącza się samo.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  if (!(await demoAllowed())) return json({ ok: false, message: 'Tryb demo jest wyłączony. Wpisz e-mail i hasło.' }, 403);
  if (!isDbConfigured()) return json({ ok: false, message: 'Baza danych nie jest podłączona.' }, 503);
  if (!(await rateLimitShared('demo:' + clientIp(req), { limit: 40, windowMs: 3600_000 }))) return fail('rate', 429);
  const b = await readJson<Record<string, unknown>>(req);
  if (b?.kind === 'admin') {
    if (!gateOk(b.gate) || mfaRequired()) return fail('not_found', 404);
    const u = await one("SELECT * FROM users WHERE role='admin' AND email_verified_at IS NOT NULL ORDER BY id LIMIT 1");
    if (!u) return json({ ok: false, message: 'Brak konta administratora.' }, 404);
    await startSession(u, 'admin', false);
  } else {
    // Hasło konta demo jest losowe i nieznane: nie da się na nie zalogować po wyłączeniu trybu demo.
    const u = await one(`INSERT INTO users (email,name,password_hash,email_verified_at) VALUES ('demo@armiamatrixa.pl','Demo',$1,now())
      ON CONFLICT (lower(email)) DO UPDATE SET email_verified_at=coalesce(users.email_verified_at,now()) RETURNING *`, ['off$' + crypto.randomBytes(24).toString('hex')]);
    if (!u || u.role !== 'customer') return fail('demo', 500);
    await startSession(u, 'customer', false);
  }
  return json({ ok: true });
}
