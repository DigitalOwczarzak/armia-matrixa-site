import { json } from '@/lib/api';
import { currentUser, publicUser } from '@/lib/auth';

export async function GET() {
  return json({ user: publicUser(await currentUser().catch(() => null)) });
}
