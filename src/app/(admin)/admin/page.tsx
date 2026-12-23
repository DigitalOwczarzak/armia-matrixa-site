import { AdminApp } from '@/components/AdminApp';
import { GlassPortalLogin } from '@/components/glass-portal/GlassPortalLogin';
import { demoAllowed } from '@/lib/demo';
import { currentAdmin } from '@/lib/auth';

export default async function AdminPage() {
  const admin = await currentAdmin().catch(() => null);
  if (!admin) return <GlassPortalLogin kind="admin" gate={process.env.ADMIN_PATH || ''} demo={await demoAllowed()} />;
  return <AdminApp admin={{ email: admin.email, name: admin.name }} />;
}
