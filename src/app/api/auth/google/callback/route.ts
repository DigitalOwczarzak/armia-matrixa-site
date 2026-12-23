import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { normEmail, startSession } from '@/lib/auth';
import { one } from '@/lib/db';
import { G_COOKIE, callbackUrl, googleConfigured } from '@/lib/google';

const JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export async function GET(req: Request) {
  const back = callbackUrl(req), url = new URL(req.url);
  const go = (p: string) => { const r = NextResponse.redirect(new URL(p, back)); r.cookies.set(G_COOKIE, '', { path: '/api/auth/google', maxAge: 0 }); return r; };
  const [state, nonce, verifier] = ((await cookies()).get(G_COOKIE)?.value || '').split('.');
  const code = url.searchParams.get('code');
  if (!googleConfigured() || !code || !state || state !== url.searchParams.get('state')) return go('/konto?blad=google');
  try {
    const t = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: back, grant_type: 'authorization_code', code_verifier: verifier }),
    }).then((r) => r.json());
    const { payload } = await jwtVerify(String(t.id_token), JWKS, { audience: process.env.GOOGLE_CLIENT_ID, issuer: ['https://accounts.google.com', 'accounts.google.com'] });
    const email = normEmail(payload.email);
    if (payload.nonce !== nonce || payload.email_verified !== true || !email) return go('/konto?blad=google');
    // Google potwierdza adres. Jeśli istniało niepotwierdzone konto z cudzym hasłem, to hasło przestaje działać.
    const dead = 'off$' + crypto.randomBytes(24).toString('hex');
    const u = await one(`INSERT INTO users (email,name,password_hash,email_verified_at) VALUES ($1,$2,$3,now())
      ON CONFLICT (lower(email)) DO UPDATE SET
        password_hash=CASE WHEN users.email_verified_at IS NULL THEN $3 ELSE users.password_hash END,
        session_version=users.session_version + CASE WHEN users.email_verified_at IS NULL THEN 1 ELSE 0 END,
        email_verified_at=coalesce(users.email_verified_at,now())
      WHERE users.role='customer' RETURNING *`, [email, String(payload.name || email.split('@')[0]).slice(0, 120), dead]);
    if (!u) return go('/konto?blad=google');
    await startSession(u, 'customer', true);
    return go('/konto');
  } catch { return go('/konto?blad=google'); }
}
