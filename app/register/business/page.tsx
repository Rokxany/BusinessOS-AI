import Link from "next/link";
import { AuthShell, FormField, FormHeader, styles } from "../../components/auth-shell";

export default function BusinessRegistrationPage() {
  return (
    <AuthShell>
      <Link href="/register" className={styles.backLink}>← Change account type</Link>
      <FormHeader
        kicker="Business registration"
        title="Bring your store online"
        subtitle="Tell us about your business. Your storefront will be activated after approval."
      />

      <form className={styles.form}>
        <div className={styles.fieldGrid}>
          <FormField label="Owner name" name="ownerName" placeholder="Full name" autoComplete="name" />
          <FormField label="Phone number" name="phone" type="tel" placeholder="+92 3XX XXXXXXX" autoComplete="tel" />
        </div>
        <FormField label="Work email" name="email" type="email" placeholder="owner@business.com" autoComplete="email" />
        <FormField label="Business name" name="businessName" placeholder="e.g. Ahmed Electronics" autoComplete="organization" />
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label htmlFor="businessType">Business type</label>
            <select className={styles.select} id="businessType" name="businessType" defaultValue="">
              <option value="" disabled>Select type</option>
              <option>Grocery &amp; essentials</option>
              <option>Electronics &amp; appliances</option>
              <option>Mobiles &amp; accessories</option>
              <option>Fashion</option>
              <option>Health &amp; beauty</option>
              <option>General retail</option>
            </select>
          </div>
          <FormField label="City" name="city" placeholder="Karachi" autoComplete="address-level2" />
        </div>
        <FormField label="Create password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" />

        <label className={styles.checkboxLabel}>
          <input type="checkbox" name="terms" />
          <span>I confirm that I am authorized to register this business and agree to the platform terms.</span>
        </label>

        <Link href="/business-pending" className={styles.primaryButton}>
          Submit registration <span className={styles.buttonArrow}>→</span>
        </Link>
      </form>
    </AuthShell>
  );
}
