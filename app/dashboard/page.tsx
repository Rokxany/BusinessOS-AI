import Link from "next/link";
import { dashboardConfigs, roleSlugs } from "./dashboard-data";
import styles from "./dashboard.module.css";

export default function DashboardSelectorPage() {
  return (
    <main className={styles.selectorPage}>
      <section className={styles.selectorIntro}>
        <span>BusinessOS AI · Role previews</span>
        <h1>Choose a workspace overview</h1>
        <p>Each role opens a dedicated dashboard with its own permitted navigation. The linked module screens will be built later.</p>
      </section>
      <section className={styles.selectorGrid}>
        {roleSlugs.map((role) => {
          const config = dashboardConfigs[role];
          return <Link href={`/dashboard/${role}`} key={role}><span>{config.initials}</span><div><small>{config.product}</small><h2>{config.role}</h2><p>{config.description}</p><b>Open overview →</b></div></Link>;
        })}
        <Link href="/marketplace" className={styles.customerSelector}><span>CU</span><div><small>Marketplace workspace</small><h2>Customer</h2><p>Browse stores, compare products and manage marketplace shopping.</p><b>Open marketplace →</b></div></Link>
      </section>
    </main>
  );
}
