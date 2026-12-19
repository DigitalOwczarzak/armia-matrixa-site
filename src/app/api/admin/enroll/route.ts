import QRCode from 'qrcode';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { startSession, stepUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { addHit, countHits } from '@/lib/rate-limit';
import { decryptSecret, encryptSecret, newTotpSecret, otpauthUrl, verifyTotpStep } from '@/lib/totp';

// Pierwsze logowanie administratora: pokazujemy sekret 2FA (kod QR) i włączamy go po wpisaniu poprawnego kodu.
export async function GET(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const u = await stepUser('enroll');
  if (!u || u.totp_enabled) return json({ ok: false, message: 'Sesja wygasła. Zaloguj się ponownie.' }, 401);
  let secret: string;
  if (u.totp_secret_enc) secret = await decryptSecret(u.totp_secret_enc);
  else { secret = newTotpSecret(); await q('UPDATE users SET totp_secret_enc=$1 WHERE id=$2', [await encryptSecret(secret), u.id]); }
  const uri = otpauthUrl(secret, u.email);
  return json({ ok: true, secret, qr: await QRCode.toDataURL(uri, { margin: 1, width: 380 }) });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<{ code?: string }>(req);
  const u = await stepUser('enroll');
  if (!b || !u || u.totp_enabled || !u.totp_secret_enc) return json({ ok: false, message: 'Sesja wygasła. Zaloguj się ponownie.' }, 401);
  const key = `adm:enroll:${u.id}`;
  if ((await countHits(key, 15 * 60 * 1000)) >= 6) return json({ ok: false, message: 'Zbyt wiele prób.' }, 429);
  const step = verifyTotpStep(await decryptSecret(u.totp_secret_enc), String(b.code || ''));
  if (step === null) { await addHit(key); return json({ ok: false, message: 'Nieprawidłowy kod. Sprawdź godzinę w telefonie.' }, 400);
  }
  await q('UPDATE users SET totp_enabled=true, totp_last_step=$1 WHERE id=$2', [step, u.id]);
  await startSession({ ...u, totp_enabled: true }, 'admin');
  await q("INSERT INTO audit_log (user_id, action) VALUES ($1,'admin_2fa_enrolled')", [u.id]).catch(() => {});
  return json({ ok: true });
}
