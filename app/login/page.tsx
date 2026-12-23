import Link from "next/link";
import { AuthShell, FormField, FormHeader, SecureNote, styles } from "../components/auth-shell";

export default function LoginPage() {
  return (
    <AuthShell>
      <FormHeader
        kicker="Welcome back"
        title="Sign in to your workspace"
        subtitle="Manage your store, orders, and marketplace from one place."
      />

      <form className={styles.form}>
        <FormField label="Email address" name="email" type="email" placeholder="you@business.com" autoComplete="email" />
        <FormField label="Password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" />

        <div className={styles.formOptions}>
          <label className={styles.checkboxLabel}>
            <input type="checkbox" name="remember" />
            Remember me
          </label>
          <Link href="/forgot-password" className={styles.textLink}>
            Forgot password?
          </Link>
        </div>

        <button className={styles.primaryButton} type="button">
          Sign in <span className={styles.buttonArrow}>→</span>
        </button>
      </form>

      <div className={styles.divider}>New to BusinessOS AI?</div>
      <Link href="/register" className={styles.secondaryButton}>
        Create an account
      </Link>
      <p className={styles.footerPrompt}>
        <Link href="/marketplace" className={styles.textLink}>Continue shopping as a guest →</Link>
      </p>

      <p className={styles.footerPrompt}>
        Need help? <span className={styles.textLink}>Contact support</span>
      </p>
      <SecureNote />
    </AuthShell>
  );
}
