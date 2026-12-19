// Płatności Stripe Checkout (karta, BLIK, Przelewy24) przez REST, bez SDK. Klucze tylko w zmiennych środowiskowych.
import crypto from 'node:crypto';

export const isStripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY);

function flat(obj: Record<string, unknown>, prefix = '', out: [string, string][] = []) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) v.forEach((item, i) => (typeof item === 'object' ? flat(item as Record<string, unknown>, `${key}[${i}]`, out) : out.push([`${key}[${i}]`, String(item)])));
    else if (typeof v === 'object') flat(v as Record<string, unknown>, key, out);
    else out.push([key, String(v)]);
  }
  return out;
}

export async function stripe<T = Record<string, unknown>>(path: string, body?: Record<string, unknown>, method = body ? 'POST' : 'GET'): Promise<T> {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body ? new URLSearchParams(flat(body)).toString() : undefined,
  });
  const json = await r.json();
  if (!r.ok) throw new Error(json?.error?.message || 'stripe_error');
  return json as T;
}

// Weryfikacja podpisu webhooka (Stripe-Signature: t=...,v1=...), tolerancja 5 minut.
export function verifyStripeSignature(payload: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300 || !parts.v1) return false;
  const exp = crypto.createHmac('sha256', secret).update(`${t}.${payload}`).digest('hex');
  const a = Buffer.from(exp), b = Buffer.from(parts.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
