import Link from "next/link";
import { AuthShell, FormField, FormHeader, styles } from "../components/auth-shell";

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Link href="/login" className={styles.backLink}>← Back to sign in</Link>
      <FormHeader
        kicker="Create a new password"
        title="Reset your password"
        subtitle="Choose a strong password that you haven’t used for this account before."
      />

      <form className={styles.form}>
        <FormField label="New password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" />
        <FormField label="Confirm new password" name="confirmPassword" type="password" placeholder="Re-enter your password" autoComplete="new-password" />
        <button className={styles.primaryButton} type="button">
          Update password <span className={styles.buttonArrow}>→</span>
        </button>
      </form>
    </AuthShell>
  );
}
