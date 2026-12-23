import Link from "next/link";
import { notFound } from "next/navigation";
import { dashboardConfigs, isDashboardRole, roleSlugs } from "../../dashboard-data";
import { DashboardIcon } from "../../dashboard-icons";
import styles from "../../dashboard.module.css";

export function generateStaticParams() {
  return roleSlugs.flatMap((role) =>
    dashboardConfigs[role].nav
      .filter((item) => item.href !== `/dashboard/${role}`)
      .map((item) => ({
        role,
        module: item.href.replace(`/dashboard/${role}/`, ""),
      }))
  );
}

export default async function RoleModulePlaceholderPage({
  params,
}: {
  params: Promise<{ role: string; module: string }>;
}) {
  const { role, module } = await params;

  if (!isDashboardRole(role)) notFound();

  const config = dashboardConfigs[role];
  const targetHref = `/dashboard/${role}/${module}`;
  const navItem = config.nav.find((item) => item.href === targetHref);

  if (!navItem) notFound();

  return (
    <section className={styles.panel} style={{ padding: "28px" }}>
      <div className={styles.panelHeading}>
        <div>
          <h2>{navItem.label}</h2>
          <p>
            {config.role} workspace · Module screen ready to be implemented
          </p>
        </div>
        <Link
          href={`/dashboard/${role}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "12px",
            fontWeight: 700,
            color: "var(--accent)",
            textDecoration: "none",
          }}
        >
          Back to overview <DashboardIcon name="arrow" />
        </Link>
      </div>

      <div
        style={{
          marginTop: "16px",
          padding: "18px",
          borderRadius: "14px",
          border: "1px dashed #d6cde5",
          background: "#faf8fd",
          fontSize: "13px",
          color: "#524a62",
          lineHeight: 1.6,
        }}
      >
        <p style={{ margin: "0 0 8px" }}>
          To replace this placeholder with the real screen, create:
        </p>
        <code
          style={{
            display: "inline-block",
            padding: "4px 10px",
            borderRadius: "8px",
            background: "#f0e8ff",
            color: "#5120bd",
            fontWeight: 600,
          }}
        >
          app/dashboard/{role}/{module}/page.tsx
        </code>
        <p style={{ margin: "10px 0 0", fontSize: "12px", color: "#746d80" }}>
          The sidebar, topbar, role theme, and navigation highlighting are automatically provided by{" "}
          <code>app/dashboard/layout.tsx</code>. Import shared database types from{" "}
          <code>@/lib/types</code>.
        </p>
      </div>
    </section>
  );
}
