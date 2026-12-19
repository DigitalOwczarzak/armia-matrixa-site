import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { confirmMailbox, hashPassword, passwordProblem } from '@/lib/auth';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail('bad_request');
  const err = passwordProblem(b.password);
  if (err) return json({ ok: false, message: err }, 400);
  const u = await confirmMailbox(String(b.token || ''), 'reset', await hashPassword(String(b.password))).catch(() => null);
  if (!u || u.role !== 'customer') return json({ ok: false, message: 'Link wygasł lub był już użyty. Poproś o nowy.' }, 400);
  return json({ ok: true });
}
