import crypto from 'node:crypto';

// Panel jest dostępny tylko pod tajnym adresem (ADMIN_PATH). Logowanie wymaga znajomości tego adresu, hasła i kodu 2FA.
export function gateOk(gate: unknown) {
  const secret = process.env.ADMIN_PATH || '';
  if (!secret || typeof gate !== 'string') return false;
  const a = crypto.createHash('sha256').update(secret).digest(), b = crypto.createHash('sha256').update(gate).digest();
  return crypto.timingSafeEqual(a, b);
}
