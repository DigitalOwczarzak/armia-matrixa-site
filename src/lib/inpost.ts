// InPost ShipX: tworzenie przesyłek do Paczkomatów. Token i ID organizacji z panelu InPost (Moje konto > API).
const base = () => (process.env.INPOST_SANDBOX === '1' ? 'https://sandbox-api-shipx-pl.easypack24.net' : 'https://api-shipx-pl.easypack24.net');
export const inpostConfigured = () => Boolean(process.env.INPOST_API_TOKEN && process.env.INPOST_ORG_ID);
const headers = () => ({ Authorization: `Bearer ${process.env.INPOST_API_TOKEN}`, 'Content-Type': 'application/json' });

export async function createShipment(o: { number: string; email: string; phone: string; name: string; locker: string }): Promise<{ ok: true; id: string; tracking?: string } | { ok: false; message: string }> {
  const parts = o.name.trim().split(/\s+/);
  const phone = o.phone.replace(/\D/g, '').replace(/^48(?=\d{9}$)/, '').slice(-9);
  try {
    const r = await fetch(`${base()}/v1/organizations/${process.env.INPOST_ORG_ID}/shipments`, {
      method: 'POST', headers: headers(), signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        receiver: { first_name: parts[0] || o.name, last_name: parts.slice(1).join(' ') || '-', email: o.email, phone },
        parcels: { template: 'small' }, service: 'inpost_locker_standard',
        custom_attributes: { target_point: o.locker }, reference: o.number,
      }),
    });
    const j = (await r.json().catch(() => ({}))) as { id?: number | string; tracking_number?: string; message?: string; details?: unknown };
    if (!r.ok || !j.id) return { ok: false, message: 'InPost: ' + (j.message || JSON.stringify(j.details || '').slice(0, 200) || `błąd ${r.status}`) };
    return { ok: true, id: String(j.id), tracking: j.tracking_number || undefined };
  } catch {
    return { ok: false, message: 'InPost: brak połączenia z API.' };
  }
}

export async function shipmentLabel(id: string): Promise<Response | null> {
  try {
    const r = await fetch(`${base()}/v1/shipments/${encodeURIComponent(id)}/label?format=pdf`, { headers: headers(), signal: AbortSignal.timeout(20000) });
    return r.ok ? r : null;
  } catch { return null; }
}
