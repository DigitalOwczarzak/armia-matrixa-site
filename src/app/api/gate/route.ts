import { NextResponse } from 'next/server';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { fail, readJson, sameOrigin, str } from '@/lib/api';
import { GATE_COOKIE, gateActive, gateToken, safeEqual } from '@/lib/gate';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  if (!gateActive()) return NextResponse.json({ ok: true });
  if (!rateLimit('gate:' + clientIp(req), { limit: 8, windowMs: 10 * 60 * 1000 })) return fail('rate', 429);
  const b = await readJson<{ password?: string }>(req);
  const pw = str(b?.password, 200);
  const ok = safeEqual(pw.padEnd(64, '\0'), (process.env.GATE_PASSWORD || '').padEnd(64, '\0')) && pw === process.env.GATE_PASSWORD;
  if (!ok) return NextResponse.json({ ok: false, error: 'wrong' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  res.cookies.set(GATE_COOKIE, await gateToken(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  return res;
}
