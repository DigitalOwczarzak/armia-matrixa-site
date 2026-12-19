import { AdminApp } from '@/components/AdminApp';
import { AdminLogin } from '@/components/AdminLogin';
import { currentAdmin } from '@/lib/auth';

export default async function AdminPage() {
  const admin = await currentAdmin().catch(() => null);
  if (!admin) return <AdminLogin gate={process.env.ADMIN_PATH || ''} />;
  return <AdminApp admin={{ email: admin.email, name: admin.name }} />;
}
