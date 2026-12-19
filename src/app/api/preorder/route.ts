import { json, userOrFail } from '@/lib/api';
import { one, q } from '@/lib/db';

const status = async (userId: number) => {
  const mine = await one<{ position: number; notified_at: string | null }>(
    `SELECT position, notified_at FROM (SELECT user_id, notified_at, row_number() OVER (ORDER BY id)::int AS position FROM preorder_signups WHERE drop_key='next') t WHERE user_id=$1`, [userId]);
  const devices = (await one<{ n: number }>('SELECT count(*)::int AS n FROM push_subscriptions WHERE user_id=$1', [userId]))?.n ?? 0;
  const total = (await one<{ n: number }>(`SELECT count(*)::int AS n FROM preorder_signups WHERE drop_key='next'`))?.n ?? 0;
  return { signedUp: Boolean(mine), position: mine?.position ?? null, devices, total };
};

export async function GET(req: Request) {
  const { user, res } = await userOrFail(req);
  if (!user) return res!;
  return json({ ok: true, ...(await status(user.id)) });
}

// Zapis wymaga konta i włączonych powiadomień na przynajmniej jednym urządzeniu.
export async function POST(req: Request) {
  const { user, res } = await userOrFail(req);
  if (!user) return res!;
  const st = await status(user.id);
  if (st.signedUp) return json({ ok: true, ...st });
  if (st.devices < 1) return json({ ok: false, message: 'Najpierw włącz powiadomienia na tym urządzeniu.' }, 400);
  await q(`INSERT INTO preorder_signups (user_id) VALUES ($1) ON CONFLICT (user_id, drop_key) DO NOTHING`, [user.id]);
  return json({ ok: true, ...(await status(user.id)) });
}

export async function DELETE(req: Request) {
  const { user, res } = await userOrFail(req);
  if (!user) return res!;
  await q(`DELETE FROM preorder_signups WHERE user_id=$1 AND drop_key='next'`, [user.id]);
  return json({ ok: true, ...(await status(user.id)) });
}
