"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { dashboardConfigs, isDashboardRole, type DashboardConfig } from "./dashboard-data";
import { DashboardIcon } from "./dashboard-icons";
import styles from "./dashboard.module.css";

function Logo() {
  return (
    <Link href="/dashboard" className={styles.logo}>
      <span className={styles.logoMark}>
        <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path
            d="M17 9.5h-4.25A3.25 3.25 0 0 0 9.5 12.75V17M23 30.5h4.25a3.25 3.25 0 0 0 3.25-3.25V23M30.5 17v-4.25a3.25 3.25 0 0 0-3.25-3.25H23M9.5 23v4.25a3.25 3.25 0 0 0 3.25 3.25H17"
            stroke="white"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="m20 13.4 6.6 6.6-6.6 6.6-6.6-6.6 6.6-6.6Z" fill="white" />
          <path d="m20 17.35 2.65 2.65L20 22.65 17.35 20 20 17.35Z" fill="#7135e8" />
        </svg>
      </span>
      <span>
        <strong>
          BusinessOS <em>AI</em>
        </strong>
        <small>Role-based Retail OS</small>
      </span>
    </Link>
  );
}

function Sidebar({ config, pathname }: { config: DashboardConfig; pathname: string }) {
  const roleRoot = `/dashboard/${config.slug}`;

  return (
    <aside className={styles.sidebar}>
      <Logo />
      <div className={styles.roleIdentity}>
        <span>
          <DashboardIcon name={config.ctaIcon} />
        </span>
        <div>
          <small>Workspace</small>
          <strong>{config.role}</strong>
        </div>
      </div>
      <nav className={styles.sidebarNav} aria-label={`${config.role} navigation`}>
        {config.nav.map((item) => {
          const isActive =
            item.href === roleRoot
              ? pathname === roleRoot
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              className={isActive ? styles.activeNav : undefined}
              href={item.href}
              key={item.href}
              aria-current={isActive ? "page" : undefined}
            >
              <DashboardIcon name={item.icon} />
              <span>{item.label}</span>
              {item.badge ? <b>{item.badge}</b> : null}
            </Link>
          );
        })}
      </nav>
      <div className={styles.sidebarFooter}>
        <span className={styles.footerIcon}>
          <DashboardIcon name="shield" />
        </span>
        <div>
          <strong>Role-secured access</strong>
          <p>Only approved {config.role.toLowerCase()} tools are visible.</p>
          <Link href="/dashboard">
            Switch preview <DashboardIcon name="arrow" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

function Topbar({ config }: { config: DashboardConfig }) {
  return (
    <header className={styles.topbar}>
      <button className={styles.mobileMenu} type="button" aria-label="Open navigation">
        ☰
      </button>
      <button className={styles.scopeButton} type="button">
        <DashboardIcon name={config.slug === "rider" ? "route" : "store"} />
        <span>{config.scope}</span>
        <small>⌄</small>
      </button>
      <label className={styles.searchBox}>
        <DashboardIcon name="search" />
        <input aria-label="Search workspace" placeholder="Search orders, products, people or reports..." />
        <kbd>⌘ K</kbd>
      </label>
      <button className={styles.dateButton} type="button">
        <DashboardIcon name="calendar" />
        <span>Oct 07 – Oct 13</span>
      </button>
      <button className={styles.notificationButton} type="button" aria-label="Notifications">
        <DashboardIcon name="bell" />
        <i />
      </button>
      <button className={styles.profileButton} type="button">
        <span>{config.initials}</span>
        <b>{config.user}</b>
        <small>⌄</small>
      </button>
    </header>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const roleSegment = segments[0] === "dashboard" ? segments[1] : undefined;

  if (!roleSegment || !isDashboardRole(roleSegment)) {
    return <>{children}</>;
  }

  const config = dashboardConfigs[roleSegment];

  return (
    <main className={`${styles.dashboard} ${styles[`role_${config.slug}`]}`}>
      <Sidebar config={config} pathname={pathname} />
      <section className={styles.workspace}>
        <Topbar config={config} />
        <div className={styles.content}>{children}</div>
      </section>
    </main>
  );
}
