import { NextResponse } from 'next/server';
import { currentAdmin, currentUser } from '@/lib/auth';

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export const fail = (error: string, status = 400) => json({ ok: false, error }, status);

// Chroni mutacje przed CSRF z innej domeny: żądania z przeglądarki muszą pochodzić z tego samego hosta.
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // narzędzia serwerowe (np. webhooki) nie wysyłają Origin
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    const text = await req.text();
    if (text.length > 100_000) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export const str = (v: unknown, max = 500) => String(v ?? '').trim().slice(0, max);

export async function adminOrFail(req: Request) {
  if (!sameOrigin(req)) return { admin: null, res: fail('forbidden', 403) };
  const admin = await currentAdmin();
  if (!admin) return { admin: null, res: fail('unauthorized', 401) };
  return { admin, res: null };
}
export async function userOrFail(req: Request) {
  if (!sameOrigin(req)) return { user: null, res: fail('forbidden', 403) };
  const user = await currentUser();
  if (!user) return { user: null, res: fail('unauthorized', 401) };
  return { user, res: null };
}
