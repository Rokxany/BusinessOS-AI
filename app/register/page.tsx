import Link from "next/link";
import { AuthShell, FormHeader, SecureNote, styles } from "../components/auth-shell";

export default function RegisterPage() {
  return (
    <AuthShell>
      <Link href="/login" className={styles.backLink}>← Back to sign in</Link>
      <FormHeader
        kicker="Join BusinessOS AI"
        title="How will you use the platform?"
        subtitle="Choose the account that matches what you want to do."
      />

      <div className={styles.accountChoices}>
        <Link href="/register/customer" className={styles.choiceCard}>
          <span className={styles.choiceIcon} aria-hidden="true">⌁</span>
          <span className={styles.choiceCopy}>
            <strong>Shop as a customer</strong>
            <span>Discover nearby stores, compare products, and place orders.</span>
          </span>
          <span className={styles.choiceArrow}>→</span>
        </Link>

        <Link href="/register/business" className={styles.choiceCard}>
          <span className={styles.choiceIcon} aria-hidden="true">▦</span>
          <span className={styles.choiceCopy}>
            <strong>Register your business</strong>
            <span>Run POS, inventory, branches, suppliers, and your storefront.</span>
          </span>
          <span className={styles.choiceArrow}>→</span>
        </Link>
      </div>

      <p className={styles.footerPrompt}>
        Staff and supplier accounts are invited by an authorized business owner.
      </p>
      <SecureNote />
    </AuthShell>
  );
}
