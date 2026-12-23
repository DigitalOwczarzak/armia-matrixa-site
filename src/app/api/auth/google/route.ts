import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { G_COOKIE, callbackUrl, googleConfigured } from '@/lib/google';

export async function GET(req: Request) {
  const back = callbackUrl(req);
  if (!googleConfigured()) return NextResponse.redirect(new URL('/konto?blad=google', back));
  const state = crypto.randomBytes(24).toString('base64url'), nonce = crypto.randomBytes(24).toString('base64url');
  const verifier = crypto.randomBytes(48).toString('base64url');
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: back, response_type: 'code', scope: 'openid email profile', state, nonce, prompt: 'select_account',
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
  }).toString();
  const res = NextResponse.redirect(u);
  res.cookies.set(G_COOKIE, [state, nonce, verifier].join('.'), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth/google', maxAge: 600 });
  return res;
}
