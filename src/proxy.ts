import { NextResponse, type NextRequest } from 'next/server';
import { GATE_COOKIE, gateActive, gateToken, safeEqual } from '@/lib/gate';

// W Next 16 dawne `middleware.ts` nazywa się `proxy.ts`.
// Panel administratora leży pod tajnym adresem z ADMIN_PATH (np. /dowodztwo). Wewnętrznie to trasa /admin,
// ale wejście wprost na /admin zwraca 404, a bez ustawionego ADMIN_PATH panel nie istnieje.
const ADMIN_PATH = (process.env.ADMIN_PATH || '').replace(/^\/+|\/+$/g, '');

export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const notFound = () => NextResponse.rewrite(new URL('/nie-ma-takiej-strony', req.url));

  if (path === '/admin' || path.startsWith('/admin/')) return notFound();
  if (ADMIN_PATH && (path === `/${ADMIN_PATH}` || path.startsWith(`/${ADMIN_PATH}/`))) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin' + path.slice(ADMIN_PATH.length + 1);
    const res = NextResponse.rewrite(url);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }

  // Blokada przedpremierowa: wszystko poza panelem, webhookiem płatności i samą bramką wymaga hasła.
  const open = path === '/przedpremiera' || path === '/api/gate' || path === '/api/powiadom' || path === '/polityka-prywatnosci' || path === '/api/stripe/webhook' || path === '/robots.txt' || path.startsWith('/api/admin/') || path.startsWith('/api/auth/');
  if (gateActive() && !open) {
    const ok = safeEqual(req.cookies.get(GATE_COOKIE)?.value || '', await gateToken());
    if (!ok) {
      if (path.startsWith('/api/')) return NextResponse.json({ ok: false, error: 'locked' }, { status: 403 });
      const r = NextResponse.rewrite(new URL('/przedpremiera', req.url));
      r.headers.set('X-Robots-Tag', 'noindex, nofollow'); r.headers.set('Cache-Control', 'no-store');
      return r;
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|sw.js|icons/|icon.png|apple-icon.png|manifest.webmanifest|_next/image|favicon.ico|logos/|img/|products/|video/).*)'] };
