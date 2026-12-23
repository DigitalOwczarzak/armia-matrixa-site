import { clientIp, rateLimitShared } from '@/lib/rate-limit';
import { fail, json, readJson, sameOrigin } from '@/lib/api';
import { isDbConfigured, q } from '@/lib/db';

const SOURCES = new Set(['instagram', 'facebook', 'google', 'tiktok', 'youtube', 'www', 'inne']);
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless/i;

// Licznik odwiedzin. „p” = nowa podstrona, bez „p” = podtrzymanie („teraz na stronie”). Adres IP służy tylko do limitu, nie trafia do tabeli.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  if (!isDbConfigured() || BOT.test(req.headers.get('user-agent') || '')) return json({ ok: true });
  const b = await readJson<Record<string, unknown>>(req);
  const sid = String(b?.s ?? '');
  if (!/^[a-z0-9]{12,32}$/i.test(sid)) return fail('bad_request');
  try {
    if (typeof b?.p === 'string') {
      const path = b.p.split(/[?#]/)[0].slice(0, 120);
      if (!/^\/[\w\-/]*$/.test(path) || path.startsWith('/admin')) return fail('bad_request');
      if (!(await rateLimitShared('puls:' + clientIp(req), { limit: 300, windowMs: 3600_000 }))) return fail('rate', 429);
      const src = b.r == null ? null : SOURCES.has(String(b.r)) ? String(b.r) : 'inne';
      await q('INSERT INTO visits (sid,path,src) VALUES ($1,$2,$3)', [sid, path, src]);
    } else {
      await q("UPDATE visits SET seen_at=now() WHERE id=(SELECT max(id) FROM visits WHERE sid=$1) AND created_at > now()-interval '6 hours'", [sid]);
    }
  } catch { /* licznik nigdy nie psuje strony */ }
  return json({ ok: true });
}
