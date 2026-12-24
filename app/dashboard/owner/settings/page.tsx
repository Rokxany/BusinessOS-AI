"use client";

import { useState } from "react";
import { OWNER_BRAND_NAME } from "@/lib/mock-data/owner-data";
import {
  moduleStyles as s,
  PageHeader,
  StatusBadge,
  ToggleSwitch,
} from "../../_components/module-ui";

export default function OwnerSettingsPage() {
  const [brandName, setBrandName] = useState(OWNER_BRAND_NAME);
  const [receiptFooter, setReceiptFooter] = useState(
    "Thank you for shopping at Ahmed Electronics. 7-day exchange with original receipt."
  );
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [allowPickup, setAllowPickup] = useState(true);
  const [allowCod, setAllowCod] = useState(true);
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Preferences`}
        title="Business Settings"
        subtitle="Manage brand profile, POS receipt footer, and marketplace fulfillment preferences."
      />

      {saved ? <div className={s.toast}>Business settings saved.</div> : null}

      <form onSubmit={handleSave} className={s.twoCol}>
        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Brand Profile & Receipts</h2>
              <p>Displayed on POS receipts and customer storefront</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            <div className={s.field}>
              <label htmlFor="own-brand">Brand Name</label>
              <input
                id="own-brand"
                className={s.textInput}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label htmlFor="own-footer">POS Receipt Footer</label>
              <textarea
                id="own-footer"
                className={s.textareaInput}
                value={receiptFooter}
                onChange={(e) => setReceiptFooter(e.target.value)}
              />
            </div>

            <div>
              <button type="submit" className={s.primaryBtn}>
                Save Preferences
              </button>
            </div>
          </div>
        </section>

        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Channels & Alerts</h2>
              <p>Platform-approved channels and store notifications</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            <div className={s.infoList}>
              <div className={s.infoRow}>
                <span>Brand Approval Status</span>
                <StatusBadge label="Approved" tone="green" />
              </div>
              <div className={s.infoRow}>
                <span>Marketplace Channel</span>
                <StatusBadge label="Enabled by Admin" tone="purple" />
              </div>
              <div className={s.infoRow}>
                <span>B2B Procurement Channel</span>
                <StatusBadge label="Enabled by Admin" tone="blue" />
              </div>
            </div>

            <div className={s.infoRow}>
              <span>Notify owner on low stock (≤ 5 units)</span>
              <ToggleSwitch
                checked={lowStockAlerts}
                onChange={setLowStockAlerts}
                ariaLabel="Low stock notifications"
              />
            </div>
            <div className={s.infoRow}>
              <span>Accept Marketplace self-pickup orders</span>
              <ToggleSwitch
                checked={allowPickup}
                onChange={setAllowPickup}
                ariaLabel="Allow self-pickup"
              />
            </div>
            <div className={s.infoRow}>
              <span>Accept Cash on Delivery (COD)</span>
              <ToggleSwitch
                checked={allowCod}
                onChange={setAllowCod}
                ariaLabel="Allow COD"
              />
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
