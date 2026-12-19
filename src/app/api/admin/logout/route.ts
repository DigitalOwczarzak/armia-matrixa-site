import { fail, json, sameOrigin } from '@/lib/api';
import { endSession } from '@/lib/auth';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('forbidden', 403);
  await endSession('admin');
  return json({ ok: true });
}
