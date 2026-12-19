import { json, readJson, str, userOrFail } from '@/lib/api';
import { checkPassword, hashPassword, passwordProblem } from '@/lib/auth';
import { one, q } from '@/lib/db';

export async function POST(req: Request) {
  const { user, res } = await userOrFail(req);
  if (!user) return res!;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return json({ ok: false, message: 'Błędne dane.' }, 400);
  if (b.newPassword) {
    const row = await one<{ password_hash: string }>('SELECT password_hash FROM users WHERE id=$1', [user.id]);
    if (!row || !(await checkPassword(String(b.password || ''), row.password_hash))) return json({ ok: false, message: 'Obecne hasło jest nieprawidłowe.' }, 400);
    const err = passwordProblem(b.newPassword);
    if (err) return json({ ok: false, message: err }, 400);
    await q('UPDATE users SET password_hash=$1, session_version=session_version+1 WHERE id=$2', [await hashPassword(String(b.newPassword)), user.id]);
    return json({ ok: true, relogin: true });
  }
  const name = str(b.name, 120);
  if (!name) return json({ ok: false, message: 'Podaj imię.' }, 400);
  await q('UPDATE users SET name=$1, phone=$2, marketing=$3 WHERE id=$4', [name, str(b.phone, 30) || null, Boolean(b.marketing), user.id]);
  return json({ ok: true });
}
