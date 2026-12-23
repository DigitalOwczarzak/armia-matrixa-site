// Blokada „przedpremierowa”: do czasu startu strona jest dostępna po haśle. Hasło i sekret tylko w zmiennych środowiskowych.
export const GATE_COOKIE = 'am-gate';
export const launchAt = () => Date.parse(process.env.LAUNCH_AT || '2027-01-02T19:20:00+01:00');
export const gateActive = () => Boolean(process.env.GATE_PASSWORD) && Date.now() < launchAt();

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');

// Wartość ciasteczka zależy od hasła i sekretu: zmiana hasła unieważnia wszystkie zapamiętane logowania.
export async function gateToken() {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.GATE_SECRET || 'gate'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('gate-v1:' + (process.env.GATE_PASSWORD || ''))));
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
