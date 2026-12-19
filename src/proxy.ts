import { NextResponse, type NextRequest } from 'next/server';

// W Next 16 dawne `middleware.ts` nazywa się `proxy.ts`.
// Panel administratora leży pod tajnym adresem z ADMIN_PATH (np. /dowodztwo). Wewnętrznie to trasa /admin,
// ale wejście wprost na /admin zwraca 404, a bez ustawionego ADMIN_PATH panel nie istnieje.
const ADMIN_PATH = (process.env.ADMIN_PATH || '').replace(/^\/+|\/+$/g, '');

export default function proxy(req: NextRequest) {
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
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|sw.js|icons/|_next/image|favicon.ico|logos/|img/|products/|video/).*)'] };
