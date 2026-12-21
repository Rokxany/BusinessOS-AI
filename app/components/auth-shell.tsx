import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./auth.module.css";

export function BrandMark() {
  return (
    <Link href="/login" className={styles.brandMark} aria-label="BusinessOS AI home">
      <span className={styles.logoTile} aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="M17 9.5h-4.25A3.25 3.25 0 0 0 9.5 12.75V17" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="M23 30.5h4.25a3.25 3.25 0 0 0 3.25-3.25V23" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="M30.5 17v-4.25a3.25 3.25 0 0 0-3.25-3.25H23" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="M9.5 23v4.25a3.25 3.25 0 0 0 3.25 3.25H17" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <path d="m20 13.4 6.6 6.6-6.6 6.6-6.6-6.6 6.6-6.6Z" fill="white" />
          <path d="m20 17.35 2.65 2.65L20 22.65 17.35 20 20 17.35Z" fill="#7135E8" />
        </svg>
      </span>
      <span>
        <span className={styles.brandName}>BusinessOS <em>AI</em></span>
        <span className={styles.brandCaption}>Marketplace &amp; Retail OS</span>
      </span>
    </Link>
  );
}

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className={styles.authPage}>
      <span className={styles.orbOne} aria-hidden="true" />
      <span className={styles.orbTwo} aria-hidden="true" />
      <section className={styles.authFrame}>
        <aside className={styles.brandPanel}>
          <BrandMark />
          <div className={styles.promoContent}>
            <p className={styles.eyebrow}><span /> One system. Every sales channel.</p>
            <h1 className={styles.promoTitle}>
              Run your store.<br />Grow <span className={styles.promoTitleAccent}>everywhere.</span>
            </h1>
            <p className={styles.promoText}>
              Your counter, inventory, suppliers, and online storefront—working together in real time.
            </p>

            <div className={styles.systemMap} aria-hidden="true">
              <div className={styles.systemGlow} />
              <div className={`${styles.moduleCard} ${styles.modulePos}`}>
                <span className={styles.moduleIcon}>▤</span>
                <span><strong>POS</strong><small>Fast billing</small></span>
              </div>
              <div className={`${styles.moduleCard} ${styles.moduleStock}`}>
                <span className={styles.moduleIcon}>◇</span>
                <span><strong>Inventory</strong><small>Always in sync</small></span>
              </div>
              <div className={styles.hubCore}>
                <span className={styles.hubMark}>✦</span>
                <strong>BusinessOS</strong>
                <small>Live retail engine</small>
              </div>
              <div className={`${styles.moduleCard} ${styles.moduleMarket}`}>
                <span className={styles.moduleIcon}>⌂</span>
                <span><strong>Storefront</strong><small>Sell online</small></span>
              </div>
              <div className={`${styles.moduleCard} ${styles.moduleInsight}`}>
                <span className={styles.moduleIcon}>↗</span>
                <span><strong>Insights</strong><small>Know what works</small></span>
              </div>
            </div>
          </div>
          <div className={styles.featureRow} aria-label="Platform benefits">
            <span className={styles.featureChip}><b>✓</b> Live stock</span>
            <span className={styles.featureChip}><b>✓</b> Multi-branch</span>
            <span className={styles.featureChip}><b>✓</b> Local marketplace</span>
          </div>
        </aside>
        <div className={styles.formPanel}>
          <div className={styles.formContent}>{children}</div>
        </div>
      </section>
    </main>
  );
}

export function FormHeader({
  kicker,
  title,
  subtitle,
  centered = false,
}: {
  kicker?: string;
  title: string;
  subtitle: string;
  centered?: boolean;
}) {
  return (
    <header className={`${styles.formHeader} ${centered ? styles.centered : ""}`}>
      {kicker ? <p className={styles.formKicker}>{kicker}</p> : null}
      <h2 className={styles.formTitle}>{title}</h2>
      <p className={styles.formSubtitle}>{subtitle}</p>
    </header>
  );
}

export function FormField({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete?: string;
}) {
  const icon = type === "email" ? "mail" : type === "password" ? "lock" : type === "tel" ? "phone" : "field";

  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      <div className={styles.inputWrap}>
        <span className={styles.fieldIcon} aria-hidden="true">
          {icon === "mail" ? (
            <svg viewBox="0 0 20 20"><path d="M3.5 5.5h13v9h-13zM4 6l6 4.5L16 6" /></svg>
          ) : icon === "lock" ? (
            <svg viewBox="0 0 20 20"><rect x="4.5" y="8" width="11" height="8" rx="2" /><path d="M7 8V6.5a3 3 0 0 1 6 0V8" /></svg>
          ) : icon === "phone" ? (
            <svg viewBox="0 0 20 20"><path d="M6.2 3.5 8 7 6.8 8.2c.8 2 2.3 3.5 4.3 4.3l1.2-1.2 3.3 1.8-.5 2.6c-6.4.8-11.6-4.4-10.8-10.8l1.9-1.4Z" /></svg>
          ) : (
            <svg viewBox="0 0 20 20"><circle cx="10" cy="6.5" r="3" /><path d="M4.5 16c.7-3 2.5-4.5 5.5-4.5s4.8 1.5 5.5 4.5" /></svg>
          )}
        </span>
        <input
          className={styles.input}
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
      </div>
    </div>
  );
}

export function SecureNote() {
  return (
    <div className={styles.secureNote}>
      <span className={styles.secureDot} aria-hidden="true" />
      Secure access to your BusinessOS AI workspace
    </div>
  );
}

export { styles };
