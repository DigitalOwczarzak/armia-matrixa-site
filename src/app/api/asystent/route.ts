import { clientIp, rateLimit } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin, str } from '@/lib/api';
import { getProducts, getSettings } from '@/lib/content';
import { answer } from '@/lib/assistant';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  if (!rateLimit('ai:' + clientIp(req), { limit: 30, windowMs: 10 * 60 * 1000 })) return fail('rate', 429);
  const b = await readJson<{ q?: string }>(req);
  const q = str(b?.q, 300);
  if (q.length < 2) return fail('bad_request');
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const r = answer(q, products, settings);
  return json({ ok: true, a: r.a, links: r.links });
}
