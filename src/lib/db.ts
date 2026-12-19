import pg from 'pg';

const g = globalThis as unknown as { __amPool?: pg.Pool };

export const isDbConfigured = () => Boolean(process.env.DATABASE_URL);

export function pool(): pg.Pool {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  if (!g.__amPool) g.__amPool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 10000 });
  return g.__amPool;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;

export async function q<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const r = await pool().query(text, params as never[]);
  return r.rows as T[];
}

export async function one<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await q<T>(text, params))[0] ?? null;
}

export async function transaction<T>(work: (tx: { query: <R extends Row = Row>(s: string, a?: unknown[]) => Promise<R[]>; first: <R extends Row = Row>(s: string, a?: unknown[]) => Promise<R | null> }) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query('BEGIN');
    const query = async <R extends Row = Row>(s: string, a: unknown[] = []) => (await c.query(s, a as never[])).rows as R[];
    const first = async <R extends Row = Row>(s: string, a: unknown[] = []): Promise<R | null> => (await query<R>(s, a))[0] ?? null;
    const out = await work({ query, first });
    await c.query('COMMIT');
    return out;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
