import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin, str } from '@/lib/api';
import { EMAIL_RE, normEmail } from '@/lib/auth';
import { isDbConfigured, q } from '@/lib/db';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const body = await readJson<Record<string, unknown>>(req);
  if (!body) return fail('bad_request');
  if (body.website) return json({ ok: true });
  if (!(await rateLimitShared('notify:' + clientIp(req), { limit: 6, windowMs: 3600_000 }))) return fail('rate', 429);
  const email = normEmail(body.email);
  if (!EMAIL_RE.test(email) || !body.consent) return json({ ok: false, message: 'Podaj poprawny e-mail i zaznacz zgodę.' }, 400);
  if (!isDbConfigured()) return json({ ok: false, message: 'Zapis chwilowo niedostępny. Spróbuj później.' }, 503);
  await q(`INSERT INTO subscribers (email, source) VALUES ($1,$2) ON CONFLICT (lower(email)) DO UPDATE SET status='active'`, [email, str(body.source, 60) || 'sklep']);
  return json({ ok: true });
}
