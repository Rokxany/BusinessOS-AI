import { notFound } from "next/navigation";
import { dashboardConfigs, isDashboardRole, roleSlugs } from "../dashboard-data";
import { RoleDashboard } from "../role-dashboard";

export function generateStaticParams() {
  return roleSlugs.map((role) => ({ role }));
}

export default async function DashboardPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;

  if (!isDashboardRole(role)) notFound();

  return <RoleDashboard config={dashboardConfigs[role]} />;
}
