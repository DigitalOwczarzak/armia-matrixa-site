import { NextResponse } from 'next/server';
import { confirmMailbox } from '@/lib/auth';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get('token') || '';
  const user = token.length > 20 ? await confirmMailbox(token, 'verify').catch(() => null) : null;
  const dest = new URL(user ? '/konto?potwierdzono=1' : '/konto?blad=link', process.env.NEXT_PUBLIC_SITE_URL || url.origin);
  return NextResponse.redirect(dest);
}
