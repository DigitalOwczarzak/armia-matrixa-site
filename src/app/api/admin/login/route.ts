import crypto from 'node:crypto';
import { addHit, clientIp, countHits } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { checkPassword, dummyCheck, mfaRequired, normEmail, setStepCookie, startSession } from '@/lib/auth';
import { isDbConfigured, one } from '@/lib/db';

// Panel jest dostępny tylko pod tajnym adresem (ADMIN_PATH). Logowanie wymaga znajomości tego adresu, hasła i kodu 2FA.
export function gateOk(gate: unknown) {
  const secret = process.env.ADMIN_PATH || '';
  if (!secret || typeof gate !== 'string') return false;
  const a = crypto.createHash('sha256').update(secret).digest(), b = crypto.createHash('sha256').update(gate).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b || !gateOk(b.gate)) return fail('not_found', 404);
  if (!isDbConfigured()) return json({ ok: false, message: 'Baza danych nie jest podłączona.' }, 503);
  const email = normEmail(b.email), password = String(b.password ?? '').slice(0, 200);
  const keys = [`adm:ip:${clientIp(req)}`, `adm:mail:${email}`];
  const counts = await Promise.all(keys.map((k) => countHits(k, 30 * 60 * 1000)));
  if (counts[0] >= 10 || counts[1] >= 5) return json({ ok: false, message: 'Zbyt wiele prób. Spróbuj za 30 minut.' }, 429);

  const u = await one('SELECT * FROM users WHERE lower(email)=$1 AND role=\'admin\' AND email_verified_at IS NOT NULL', [email]);
  const good = u ? await checkPassword(password, u.password_hash) : (await dummyCheck(), false);
  if (!u || !good) { await Promise.all(keys.map(addHit)).catch(() => {}); return json({ ok: false, message: 'Nieprawidłowe dane logowania.' }, 401); }
  if (!mfaRequired()) { await startSession(u, 'admin', false); return json({ ok: true, step: 'done' }); }
  await setStepCookie(u.totp_enabled ? 'mfa' : 'enroll', u.id, u.session_version);
  return json({ ok: true, step: u.totp_enabled ? 'totp' : 'enroll' });
}
