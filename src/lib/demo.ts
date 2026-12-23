import { cookies } from 'next/headers';
import { GATE_COOKIE, gateActive, gateToken, safeEqual } from '@/lib/gate';

/** Logowanie bez danych (wersja pokazowa): tylko gdy DEMO_LOGIN=1, przed premierą i dla osoby, która wpisała hasło strony. */
export async function demoAllowed() {
  if (process.env.DEMO_LOGIN !== '1' || !gateActive()) return false;
  return safeEqual((await cookies()).get(GATE_COOKIE)?.value || '', await gateToken());
}
