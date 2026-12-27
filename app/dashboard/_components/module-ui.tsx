"use client";

import type { ReactNode } from "react";
import type { IconName } from "../dashboard-data";
import { DashboardIcon } from "../dashboard-icons";
import styles from "./module-ui.module.css";

export type BadgeTone = "green" | "blue" | "amber" | "red" | "purple" | "gray";

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.pageHeaderText}>
        {eyebrow ? <span className={styles.pageEyebrow}>{eyebrow}</span> : null}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {actions ? <div className={styles.headerActions}>{actions}</div> : null}
    </header>
  );
}

export function KpiStrip({
  items,
}: {
  items: {
    label: string;
    value: string;
    helper: string;
    icon: IconName;
    tone?: "purple" | "green" | "amber" | "red" | "blue";
  }[];
}) {
  return (
    <section className={styles.kpiStrip}>
      {items.map((item) => (
        <article className={styles.kpiCard} key={item.label}>
          <span className={styles.kpiIcon} data-tone={item.tone ?? "purple"}>
            <DashboardIcon name={item.icon} />
          </span>
          <div>
            <small>{item.label}</small>
            <strong>{item.value}</strong>
            <p data-tone={item.tone === "purple" || item.tone === "blue" ? undefined : item.tone}>
              {item.helper}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function StatusBadge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {label}
    </span>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={styles.toggle}
      data-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.toggleThumb} />
    </button>
  );
}

export function SlideOver({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.drawer}>
        <div className={styles.drawerHeader}>
          <div>
            <h3>{title}</h3>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close panel">
            ×
          </button>
        </div>
        <div className={styles.drawerBody}>{children}</div>
        {footer ? <div className={styles.drawerFooter}>{footer}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className={styles.emptyState}>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

export { styles as moduleStyles };
