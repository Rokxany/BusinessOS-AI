"use client";

import Link from "next/link";
import { useGuestReminder } from "@/app/marketplace/guest-store";
import { MarketplaceIcon } from "./marketplace-icons";
import styles from "./guest-sign-in-reminder.module.css";

export function GuestSignInReminder({ visible }: { visible: boolean }) {
  const { dismissed, dismiss } = useGuestReminder();
  if (!visible || dismissed) return null;

  return (
    <aside className={styles.reminder} aria-label="Guest sign-in reminder">
      <span className={styles.icon}><MarketplaceIcon name="user" /></span>
      <div className={styles.copy}>
        <strong>You&apos;re shopping as a guest</strong>
        <p>Sign in to save your delivery addresses, track orders, and keep your wishlist in one place.</p>
        <Link href="/login">Sign in <span aria-hidden="true">→</span></Link>
      </div>
      <button type="button" className={styles.close} onClick={dismiss} aria-label="Dismiss sign-in reminder"><MarketplaceIcon name="close" /></button>
    </aside>
  );
}
