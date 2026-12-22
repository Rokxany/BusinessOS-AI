import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { DashboardConfig, IconName } from "./dashboard-data";
import styles from "./dashboard.module.css";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    store: <><path d="M4 10h16l-2-5H6l-2 5Z" /><path d="M5 10v9h14v-9M9 19v-5h6v5" /><path d="M4 10c0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0" /></>,
    branches: <><rect x="4" y="5" width="6" height="5" rx="1" /><rect x="14" y="14" width="6" height="5" rx="1" /><rect x="4" y="14" width="6" height="5" rx="1" /><path d="M7 10v4M7 12h10v2" /></>,
    box: <><path d="m4 7 8-4 8 4-8 4-8-4Z" /><path d="m4 7 8 4 8-4v10l-8 4-8-4V7Z" /><path d="M12 11v10" /></>,
    cart: <><path d="M3 4h2l2.2 10.5h9.9L20 7H6" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>,
    orders: <><path d="M7 4h10v3H7z" /><path d="M5 6v15h14V6M8 11h8M8 15h6" /></>,
    truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    supplier: <><path d="M4 19V8l8-4 8 4v11" /><path d="M8 11h8M8 15h8M10 19v-4h4v4" /></>,
    wallet: <><path d="M4 6h15v13H4z" /><path d="M4 9h15M15 13h6v4h-6a2 2 0 0 1 0-4Z" /></>,
    reports: <><path d="M5 20V10M10 20V4M15 20v-7M20 20V7" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 6a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4.6V20" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 13.5v-3l-2.1-.7-.6-1.4 1-2-2.1-2.1-2 1-1.4-.6L10.5 3h-3l-.7 2.1-1.4.6-2-1-2.1 2.1 1 2-.6 1.4-2.1.7v3l2.1.7.6 1.4-1 2 2.1 2.1 2-1 1.4.6.7 2.1h3l.7-2.1 1.4-.6 2 1 2.1-2.1-1-2 .6-1.4 2.1-.7Z" transform="scale(.82) translate(2.6 2.6)" /></>,
    shield: <><path d="M12 3 20 6v6c0 5-3.3 8-8 9-4.7-1-8-4-8-9V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    scan: <><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10" /></>,
    receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
    route: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M7.5 16.5c1.5-2 3-1.5 4.5-3s.5-3 2-4.5c.8-.8 1.7-1.3 2.5-1.5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.6 2.6L16.5 9" /></>,
    alert: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></>,
    bell: <><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5L6 17Z" /><path d="M10 20h4" /></>,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    trend: <><path d="m4 16 5-5 4 3 7-8" /><path d="M15 6h5v5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18" /></>,
  };

  return <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Logo() {
  return (
    <Link href="/dashboard" className={styles.logo}>
      <span className={styles.logoMark}>
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M17 9.5h-4.25A3.25 3.25 0 0 0 9.5 12.75V17M23 30.5h4.25a3.25 3.25 0 0 0 3.25-3.25V23M30.5 17v-4.25a3.25 3.25 0 0 0-3.25-3.25H23M9.5 23v4.25a3.25 3.25 0 0 0 3.25 3.25H17" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="m20 13.4 6.6 6.6-6.6 6.6-6.6-6.6 6.6-6.6Z" fill="white" /><path d="m20 17.35 2.65 2.65L20 22.65 17.35 20 20 17.35Z" fill="#7135e8" />
        </svg>
      </span>
      <span><strong>BusinessOS <em>AI</em></strong><small>{"Role-based Retail OS"}</small></span>
    </Link>
  );
}

function Sidebar({ config }: { config: DashboardConfig }) {
  return (
    <aside className={styles.sidebar}>
      <Logo />
      <div className={styles.roleIdentity}>
        <span><Icon name={config.ctaIcon} /></span>
        <div><small>Workspace</small><strong>{config.role}</strong></div>
      </div>
      <nav className={styles.sidebarNav} aria-label={`${config.role} navigation`}>
        {config.nav.map((item, index) => (
          <Link className={index === 0 ? styles.activeNav : undefined} href="#" key={item.label} aria-current={index === 0 ? "page" : undefined}>
            <Icon name={item.icon} /><span>{item.label}</span>{item.badge ? <b>{item.badge}</b> : null}
          </Link>
        ))}
      </nav>
      <div className={styles.sidebarFooter}>
        <span className={styles.footerIcon}><Icon name="shield" /></span>
        <div><strong>Role-secured access</strong><p>Only approved {config.role.toLowerCase()} tools are visible.</p><Link href="/dashboard">Switch preview <Icon name="arrow" /></Link></div>
      </div>
    </aside>
  );
}

function Topbar({ config }: { config: DashboardConfig }) {
  return (
    <header className={styles.topbar}>
      <button className={styles.mobileMenu} type="button" aria-label="Open navigation">☰</button>
      <button className={styles.scopeButton} type="button"><Icon name={config.slug === "rider" ? "route" : "store"} /><span>{config.scope}</span><small>⌄</small></button>
      <label className={styles.searchBox}><Icon name="search" /><input aria-label="Search workspace" placeholder="Search orders, products, people or reports..." /><kbd>⌘ K</kbd></label>
      <button className={styles.dateButton} type="button"><Icon name="calendar" /><span>Oct 07 – Oct 13</span></button>
      <button className={styles.notificationButton} type="button" aria-label="Notifications"><Icon name="bell" /><i /></button>
      <button className={styles.profileButton} type="button"><span>{config.initials}</span><b>{config.user}</b><small>⌄</small></button>
    </header>
  );
}

function KpiCard({ item }: { item: DashboardConfig["kpis"][number] }) {
  return (
    <article className={styles.kpiCard}>
      <span className={styles.kpiIcon}><Icon name={item.icon} /></span>
      <div><small>{item.label}</small><strong>{item.value}</strong><p data-tone={item.tone ?? "positive"}>{item.change}</p></div>
    </article>
  );
}

function PerformanceChart({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.chartPanel}`}>
      <div className={styles.panelHeading}>
        <div><h2>{config.chartTitle}</h2><p>{config.chartCaption}</p></div>
        <div className={styles.chartTotal}><small>Current period</small><strong>{config.chartTotal}</strong></div>
      </div>
      <div className={styles.chartArea}>
        <div className={styles.yAxis}><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0</span></div>
        <div className={styles.bars}>
          {config.chartValues.map((value, index) => (
            <div className={styles.barColumn} key={config.chartLabels[index]}>
              <div className={styles.barTrack}><i style={{ "--bar-height": `${value}%` } as CSSProperties} /></div>
              <span>{config.chartLabels[index]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.chartLegend}><span><i />Current period</span><span><i />Previous average</span><b><Icon name="trend" /> Performance is on track</b></div>
    </section>
  );
}

function PriorityPanel({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.priorityPanel}`}>
      <div className={styles.panelHeading}><div><h2>{config.priorityTitle}</h2><p>Live items from your workspace</p></div><button type="button">View all</button></div>
      <div className={styles.priorityList}>
        {config.priorities.map((item) => (
          <article key={item.title}>
            <span data-tone={item.tone}><Icon name={item.tone === "green" ? "check" : item.tone === "red" ? "alert" : item.tone === "amber" ? "clock" : "orders"} /></span>
            <div><strong>{item.title}</strong><p>{item.detail}</p></div><b>{item.value}</b>
          </article>
        ))}
      </div>
      <div className={styles.priorityFooter}><span><i /> Updated just now</span><button type="button"><Icon name="arrow" /></button></div>
    </section>
  );
}

function ActivityTable({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.tablePanel}`}>
      <div className={styles.panelHeading}><div><h2>{config.tableTitle}</h2><p>Most recent workspace activity</p></div><button type="button">View all <Icon name="arrow" /></button></div>
      <div className={styles.tableScroll}>
        <table>
          <thead><tr>{config.tableHeaders.map((header) => <th key={header}>{header}</th>)}</tr></thead>
          <tbody>{config.rows.map((row) => <tr key={row.primary}><td><strong>{row.primary}</strong></td><td>{row.secondary}</td><td><b>{row.value}</b></td><td><span data-tone={row.tone}>{row.status}</span></td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

function QuickActions({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.actionsPanel}`}>
      <div className={styles.panelHeading}><div><h2>Quick actions</h2><p>Common {config.role.toLowerCase()} tasks</p></div></div>
      <div className={styles.actionsGrid}>
        {config.actions.map((action) => <button type="button" key={action.label}><span><Icon name={action.icon} /></span><b>{action.label}</b><Icon name="arrow" /></button>)}
      </div>
      <div className={styles.roleNote}><span><Icon name={config.slug === "owner" ? "trend" : config.slug === "rider" ? "route" : "shield"} /></span><div><strong>{config.noteTitle}</strong><p>{config.noteText}</p></div></div>
    </section>
  );
}

export function RoleDashboard({ config }: { config: DashboardConfig }) {
  return (
    <main className={`${styles.dashboard} ${styles[`role_${config.slug}`]}`}>
      <Sidebar config={config} />
      <section className={styles.workspace}>
        <Topbar config={config} />
        <div className={styles.content}>
          <section className={styles.welcomeBanner}>
            <div><span>{config.greeting}</span><h1>{config.title}</h1><p>{config.description}</p></div>
            <button type="button"><Icon name={config.ctaIcon} />{config.cta}<Icon name="arrow" /></button>
            <div className={styles.bannerArt}><i /><i /><i /></div>
          </section>

          <section className={styles.kpiGrid}>{config.kpis.map((item) => <KpiCard item={item} key={item.label} />)}</section>
          <div className={styles.primaryGrid}><PerformanceChart config={config} /><PriorityPanel config={config} /></div>
          <div className={styles.secondaryGrid}><ActivityTable config={config} /><QuickActions config={config} /></div>
        </div>
      </section>
    </main>
  );
}
