import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin, str } from '@/lib/api';
import { EMAIL_RE, hashPassword, issueEmailToken, normEmail, passwordProblem } from '@/lib/auth';
import { isDbConfigured, one, q } from '@/lib/db';
import { isMailConfigured, mailLayout, sendMail } from '@/lib/mail';
import { SITE } from '@/content/site';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail('bad_request');
  if (!isDbConfigured()) return json({ ok: false, message: 'Rejestracja chwilowo niedostępna.' }, 503);
  if (!(await rateLimitShared('reg:' + clientIp(req), { limit: 6, windowMs: 3600_000 }))) return fail('rate', 429);

  const name = str(b.name, 120), email = normEmail(b.email), phone = str(b.phone, 30);
  const pwErr = passwordProblem(b.password);
  if (!name || !EMAIL_RE.test(email)) return json({ ok: false, message: 'Podaj imię i poprawny e-mail.' }, 400);
  if (pwErr) return json({ ok: false, message: pwErr }, 400);
  if (!b.terms) return json({ ok: false, message: 'Zaakceptuj regulamin i politykę prywatności.' }, 400);
  const canMail = isMailConfigured();
  if (!canMail && process.env.NODE_ENV === 'production') return json({ ok: false, message: 'Rejestracja chwilowo niedostępna (poczta nie jest skonfigurowana).' }, 503);

  const existing = await one('SELECT id FROM users WHERE lower(email)=$1', [email]);
  if (!existing) {
    const hash = await hashPassword(String(b.password));
    const u = await one<{ id: number }>(
      `INSERT INTO users (email,name,phone,password_hash,marketing,email_verified_at) VALUES ($1,$2,$3,$4,$5, ${canMail ? 'NULL' : 'now()'}) RETURNING id`,
      [email, name, phone || null, hash, Boolean(b.marketing)]);
    if (u && canMail) {
      const token = await issueEmailToken(u.id, 'verify', 48);
      await sendMail({ to: email, subject: 'Potwierdź konto · ARMIA MATRIXA™', html: mailLayout('Witaj w Armii!', '<p>Kliknij przycisk, aby potwierdzić adres e-mail i aktywować konto. Link jest ważny 48 godzin.</p>', { href: `${SITE.url}/api/auth/verify?token=${token}`, label: 'Potwierdź konto' }) });
    }
  }
  // Ta sama odpowiedź dla nowego i istniejącego adresu: nie ujawniamy, kto ma konto.
  return json({ ok: true, verified: !canMail });
}
