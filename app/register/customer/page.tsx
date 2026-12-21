import Link from "next/link";
import { AuthShell, FormField, FormHeader, styles } from "../../components/auth-shell";

export default function CustomerRegistrationPage() {
  return (
    <AuthShell>
      <Link href="/register" className={styles.backLink}>← Change account type</Link>
      <FormHeader
        kicker="Customer account"
        title="Start shopping locally"
        subtitle="Create your account to discover products from stores near you."
      />

      <form className={styles.form}>
        <FormField label="Full name" name="name" placeholder="Your full name" autoComplete="name" />
        <FormField label="Email address" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
        <FormField label="Phone number" name="phone" type="tel" placeholder="+92 3XX XXXXXXX" autoComplete="tel" />
        <FormField label="Create password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" />

        <label className={styles.checkboxLabel}>
          <input type="checkbox" name="terms" />
          <span>I agree to the <span className={styles.textLink}>Terms of Service</span> and <span className={styles.textLink}>Privacy Policy</span>.</span>
        </label>

        <button className={styles.primaryButton} type="button">
          Create customer account <span className={styles.buttonArrow}>→</span>
        </button>
      </form>

      <p className={styles.footerPrompt}>
        Already registered? <Link href="/login" className={styles.textLink}>Sign in</Link>
      </p>
    </AuthShell>
  );
}
