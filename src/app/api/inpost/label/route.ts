import { adminOrFail, fail } from '@/lib/api';
import { one } from '@/lib/db';
import { shipmentLabel } from '@/lib/inpost';

export async function GET(req: Request) {
  const { admin, res } = await adminOrFail(req);
  if (!admin) return res!;
  const id = Number(new URL(req.url).searchParams.get('id'));
  const o = await one<{ inpost_shipment_id: string | null; number: string }>('SELECT inpost_shipment_id, number FROM orders WHERE id=$1', [id]);
  if (!o?.inpost_shipment_id) return fail('not_found', 404);
  const r = await shipmentLabel(o.inpost_shipment_id);
  if (!r) return fail('label_unavailable', 502);
  return new Response(r.body, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${o.number}.pdf"`, 'Cache-Control': 'no-store' } });
}
