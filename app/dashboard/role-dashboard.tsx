import type { CSSProperties } from "react";
import type { DashboardConfig } from "./dashboard-data";
import { DashboardIcon } from "./dashboard-icons";
import styles from "./dashboard.module.css";

function KpiCard({ item }: { item: DashboardConfig["kpis"][number] }) {
  return (
    <article className={styles.kpiCard}>
      <span className={styles.kpiIcon}>
        <DashboardIcon name={item.icon} />
      </span>
      <div>
        <small>{item.label}</small>
        <strong>{item.value}</strong>
        <p data-tone={item.tone ?? "positive"}>{item.change}</p>
      </div>
    </article>
  );
}

function PerformanceChart({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.chartPanel}`}>
      <div className={styles.panelHeading}>
        <div>
          <h2>{config.chartTitle}</h2>
          <p>{config.chartCaption}</p>
        </div>
        <div className={styles.chartTotal}>
          <small>Current period</small>
          <strong>{config.chartTotal}</strong>
        </div>
      </div>
      <div className={styles.chartArea}>
        <div className={styles.yAxis}>
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
          <span>0</span>
        </div>
        <div className={styles.bars}>
          {config.chartValues.map((value, index) => (
            <div className={styles.barColumn} key={config.chartLabels[index]}>
              <div className={styles.barTrack}>
                <i style={{ "--bar-height": `${value}%` } as CSSProperties} />
              </div>
              <span>{config.chartLabels[index]}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.chartLegend}>
        <span>
          <i />
          Current period
        </span>
        <span>
          <i />
          Previous average
        </span>
        <b>
          <DashboardIcon name="trend" /> Performance is on track
        </b>
      </div>
    </section>
  );
}

function PriorityPanel({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.priorityPanel}`}>
      <div className={styles.panelHeading}>
        <div>
          <h2>{config.priorityTitle}</h2>
          <p>Live items from your workspace</p>
        </div>
        <button type="button">View all</button>
      </div>
      <div className={styles.priorityList}>
        {config.priorities.map((item) => (
          <article key={item.title}>
            <span data-tone={item.tone}>
              <DashboardIcon
                name={
                  item.tone === "green"
                    ? "check"
                    : item.tone === "red"
                      ? "alert"
                      : item.tone === "amber"
                        ? "clock"
                        : "orders"
                }
              />
            </span>
            <div>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </div>
            <b>{item.value}</b>
          </article>
        ))}
      </div>
      <div className={styles.priorityFooter}>
        <span>
          <i /> Updated just now
        </span>
        <button type="button">
          <DashboardIcon name="arrow" />
        </button>
      </div>
    </section>
  );
}

function ActivityTable({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.tablePanel}`}>
      <div className={styles.panelHeading}>
        <div>
          <h2>{config.tableTitle}</h2>
          <p>Most recent workspace activity</p>
        </div>
        <button type="button">
          View all <DashboardIcon name="arrow" />
        </button>
      </div>
      <div className={styles.tableScroll}>
        <table>
          <thead>
            <tr>
              {config.tableHeaders.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {config.rows.map((row) => (
              <tr key={row.primary}>
                <td>
                  <strong>{row.primary}</strong>
                </td>
                <td>{row.secondary}</td>
                <td>
                  <b>{row.value}</b>
                </td>
                <td>
                  <span data-tone={row.tone}>{row.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function QuickActions({ config }: { config: DashboardConfig }) {
  return (
    <section className={`${styles.panel} ${styles.actionsPanel}`}>
      <div className={styles.panelHeading}>
        <div>
          <h2>Quick actions</h2>
          <p>Common {config.role.toLowerCase()} tasks</p>
        </div>
      </div>
      <div className={styles.actionsGrid}>
        {config.actions.map((action) => (
          <button type="button" key={action.label}>
            <span>
              <DashboardIcon name={action.icon} />
            </span>
            <b>{action.label}</b>
            <DashboardIcon name="arrow" />
          </button>
        ))}
      </div>
      <div className={styles.roleNote}>
        <span>
          <DashboardIcon name={config.slug === "owner" ? "trend" : config.slug === "rider" ? "route" : "shield"} />
        </span>
        <div>
          <strong>{config.noteTitle}</strong>
          <p>{config.noteText}</p>
        </div>
      </div>
    </section>
  );
}

export function RoleDashboard({ config }: { config: DashboardConfig }) {
  return (
    <>
      <section className={styles.welcomeBanner}>
        <div>
          <span>{config.greeting}</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <button type="button">
          <DashboardIcon name={config.ctaIcon} />
          {config.cta}
          <DashboardIcon name="arrow" />
        </button>
        <div className={styles.bannerArt}>
          <i />
          <i />
          <i />
        </div>
      </section>

      <section className={styles.kpiGrid}>
        {config.kpis.map((item) => (
          <KpiCard item={item} key={item.label} />
        ))}
      </section>
      <div className={styles.primaryGrid}>
        <PerformanceChart config={config} />
        <PriorityPanel config={config} />
      </div>
      <div className={styles.secondaryGrid}>
        <ActivityTable config={config} />
        <QuickActions config={config} />
      </div>
    </>
  );
}
