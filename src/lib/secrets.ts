import { isDbConfigured, q } from '@/lib/db';

// Klucze generuje Postgres (tabela app_secrets). Zmienna środowiskowa o tym samym znaczeniu ma pierwszeństwo.
const ENV = { auth: 'AUTH_SECRET', totp: 'TOTP_ENC_SECRET' } as const;
const cache = new Map<string, string>();

export async function getSecret(key: keyof typeof ENV): Promise<string> {
  const fromEnv = process.env[ENV[key]];
  if (fromEnv && fromEnv.length >= 32) return fromEnv;
  const hit = cache.get(key);
  if (hit) return hit;
  if (!isDbConfigured()) throw new Error(`secret ${key} unavailable`);
  const rows = await q<{ value: string }>('SELECT value FROM app_secrets WHERE key = $1', [key]);
  if (!rows[0]) throw new Error(`secret ${key} missing in app_secrets`);
  cache.set(key, rows[0].value);
  return rows[0].value;
}
