import { clientIp, addHit, countHits } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { checkPassword, dummyCheck, normEmail, startSession } from '@/lib/auth';
import { isDbConfigured, one } from '@/lib/db';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail('bad_request');
  if (!isDbConfigured()) return json({ ok: false, message: 'Logowanie chwilowo niedostępne.' }, 503);
  const email = normEmail(b.email), password = String(b.password ?? '').slice(0, 200);
  const keys = [`login:ip:${clientIp(req)}`, `login:mail:${email}`];
  const counts = await Promise.all(keys.map((k) => countHits(k)));
  if (counts[0] >= 20 || counts[1] >= 8) return json({ ok: false, message: 'Zbyt wiele prób. Spróbuj za kilkanaście minut.' }, 429);

  const u = await one('SELECT * FROM users WHERE lower(email)=$1', [email]);
  // Konta administratora logują się wyłącznie osobnym, tajnym adresem panelu.
  const good = u && u.role === 'customer' ? await checkPassword(password, u.password_hash) : (await dummyCheck(), false);
  if (!u || !good) { await Promise.all(keys.map(addHit)).catch(() => {}); return json({ ok: false, message: 'Nieprawidłowy e-mail lub hasło.' }, 401); }
  if (!u.email_verified_at) return json({ ok: false, message: 'Potwierdź adres e-mail: link wysłaliśmy po rejestracji.' }, 403);
  await startSession(u, 'customer', Boolean(b.remember ?? true));
  return json({ ok: true });
}
