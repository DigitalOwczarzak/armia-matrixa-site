import { isDbConfigured, q } from '@/lib/db';

const hits = new Map<string, number[]>();

// Limiter w pamięci instancji: wystarcza do spowolnienia spamu w formularzach.
export function rateLimit(key: string, { limit = 5, windowMs = 10 * 60 * 1000 } = {}) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list.slice(-limit - 1));
  if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
  return list.length <= limit;
}

export function clientIp(req: Request) {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
}

export async function countHits(key: string, windowMs = 15 * 60 * 1000): Promise<number> {
  if (!isDbConfigured()) return 0;
  try {
    const rows = await q<{ n: number }>('SELECT count(*)::int AS n FROM rate_hits WHERE key = $1 AND at > now() - make_interval(secs => $2)', [key, windowMs / 1000]);
    return rows[0]?.n ?? 0;
  } catch {
    return Infinity; // brak bazy przy logowaniu = blokada, nie przepuszczenie
  }
}

export async function addHit(key: string) {
  if (!isDbConfigured()) return;
  await q('INSERT INTO rate_hits (key) VALUES ($1)', [key]);
  if (Math.random() < 0.02) await q("DELETE FROM rate_hits WHERE at < now() - interval '1 day'");
}

// Limit współdzielony między instancjami, gdy baza działa; inaczej pamięć instancji (formularze publiczne).
export async function rateLimitShared(key: string, opts: { limit?: number; windowMs?: number } = {}) {
  if (!isDbConfigured()) return rateLimit(key, opts);
  try {
    await addHit(key);
    return (await countHits(key, opts.windowMs ?? 10 * 60 * 1000)) <= (opts.limit ?? 5);
  } catch {
    return rateLimit(key, opts);
  }
}
