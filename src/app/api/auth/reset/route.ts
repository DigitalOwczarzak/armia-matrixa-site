import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { issueEmailToken, normEmail } from '@/lib/auth';
import { isDbConfigured, one } from '@/lib/db';
import { mailLayout, sendMail } from '@/lib/mail';
import { SITE } from '@/content/site';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b || !isDbConfigured()) return json({ ok: true });
  if (!(await rateLimitShared('reset:' + clientIp(req), { limit: 5, windowMs: 3600_000 }))) return fail('rate', 429);
  const email = normEmail(b.email);
  const u = await one<{ id: number; role: string }>('SELECT id, role FROM users WHERE lower(email)=$1 AND role=\'customer\' AND email_verified_at IS NOT NULL', [email]);
  if (u) {
    const token = await issueEmailToken(u.id, 'reset', 1);
    await sendMail({ to: email, subject: 'Reset hasła · ARMIA MATRIXA™', html: mailLayout('Reset hasła', '<p>Kliknij przycisk, aby ustawić nowe hasło. Link jest ważny 1 godzinę. Jeśli to nie Ty, zignoruj tę wiadomość.</p>', { href: `${SITE.url}/konto/reset?token=${token}`, label: 'Ustaw nowe hasło' }) });
  }
  return json({ ok: true }); // zawsze ta sama odpowiedź
}
