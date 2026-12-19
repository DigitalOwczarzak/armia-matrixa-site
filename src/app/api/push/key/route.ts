import { json } from '@/lib/api';
import { vapid } from '@/lib/push';
import { getSettings } from '@/lib/content';

export async function GET() {
  const s = await getSettings();
  if (!s.push_enabled) return json({ ok: true, enabled: false });
  try { return json({ ok: true, enabled: true, key: (await vapid()).publicKey }); }
  catch { return json({ ok: true, enabled: false }); }
}
