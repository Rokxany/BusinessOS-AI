import Link from "next/link";
import { AuthShell, FormHeader, styles } from "../components/auth-shell";

export default function BusinessPendingPage() {
  return (
    <AuthShell>
      <div className={styles.centered}>
        <div className={styles.statusIcon} aria-hidden="true">✓</div>
        <FormHeader
          kicker="Registration received"
          title="Your business is under review"
          subtitle="We’ll verify your business details and email you when your workspace is ready."
          centered
        />
      </div>

      <div className={styles.statusSteps}>
        <div className={styles.statusStep}>
          <span className={styles.stepDot}>✓</span>
          <span>Registration submitted successfully</span>
        </div>
        <div className={styles.statusStep}>
          <span className={`${styles.stepDot} ${styles.stepDotPending}`}>2</span>
          <span>Business verification by the platform team</span>
        </div>
        <div className={styles.statusStep}>
          <span className={`${styles.stepDot} ${styles.stepDotPending}`}>3</span>
          <span>Workspace and storefront activation</span>
        </div>
      </div>

      <Link href="/login" className={styles.primaryButton}>Return to sign in</Link>
      <p className={styles.footerPrompt}>Typical review time: 1–2 business days</p>
    </AuthShell>
  );
}
