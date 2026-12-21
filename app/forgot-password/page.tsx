import Link from "next/link";
import { AuthShell, FormField, FormHeader, SecureNote, styles } from "../components/auth-shell";

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <Link href="/login" className={styles.backLink}>← Back to sign in</Link>
      <FormHeader
        kicker="Account recovery"
        title="Forgot your password?"
        subtitle="Enter your account email and we’ll send you a secure reset link."
      />

      <form className={styles.form}>
        <FormField label="Email address" name="email" type="email" placeholder="you@business.com" autoComplete="email" />
        <Link href="/reset-password" className={styles.primaryButton}>
          Send reset link <span className={styles.buttonArrow}>→</span>
        </Link>
      </form>

      <p className={styles.footerPrompt}>
        Remembered it? <Link href="/login" className={styles.textLink}>Return to sign in</Link>
      </p>
      <SecureNote />
    </AuthShell>
  );
}
