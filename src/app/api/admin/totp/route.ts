import { addHit, countHits } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { startSession, stepUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { decryptSecret, verifyTotpStep } from '@/lib/totp';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<{ code?: string }>(req);
  const u = await stepUser('mfa');
  if (!b || !u || !u.totp_enabled || !u.totp_secret_enc) return json({ ok: false, message: 'Sesja logowania wygasła. Zaloguj się ponownie.' }, 401);
  const key = `adm:totp:${u.id}`;
  if ((await countHits(key, 15 * 60 * 1000)) >= 6) return json({ ok: false, message: 'Zbyt wiele błędnych kodów. Spróbuj za 15 minut.' }, 429);
  const step = verifyTotpStep(await decryptSecret(u.totp_secret_enc), String(b.code || ''));
  // Ten sam kod nie może zadziałać dwa razy (ochrona przed podglądem i powtórzeniem).
  if (step === null || (u.totp_last_step != null && step <= Number(u.totp_last_step))) { await addHit(key); return json({ ok: false, message: 'Nieprawidłowy kod.' }, 401); }
  await q('UPDATE users SET totp_last_step=$1 WHERE id=$2', [step, u.id]);
  await startSession(u, 'admin');
  await q("INSERT INTO audit_log (user_id, action) VALUES ($1,'admin_login')", [u.id]).catch(() => {});
  return json({ ok: true });
}
