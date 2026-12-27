"use client";

import { useState } from "react";
import { resetProcurement, setSupplierPref, useProcurement } from "@/lib/procurement-store";
import { moduleStyles as s, PageHeader, ToggleSwitch } from "../../_components/module-ui";

const options = [
  { key: "newRequests", label: "New purchase requests" },
  { key: "cancellations", label: "Cancelled orders" },
  { key: "receipts", label: "Goods received by retailer" },
] as const;

export default function SupplierSettingsPage() {
  const state = useProcurement();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className={s.pageStack}>
      <PageHeader eyebrow="Supplier portal" title="Settings" subtitle="Choose which updates appear in your notifications." />
      <section className={s.card}>
        <div className={s.cardBody}>
          <div className={s.infoList}>
            {options.map((o) => (
              <div className={s.infoRow} key={o.key}>
                <span>{o.label}</span>
                <ToggleSwitch checked={state.supplierPrefs[o.key]} onChange={(next) => setSupplierPref(o.key, next)} ariaLabel={o.label} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className={s.card}>
        <div className={s.cardHeader}>
          <div>
            <h2>Demo data</h2>
            <p>Restores the sample purchase orders, invoices and suppliers in this browser.</p>
          </div>
          <button
            type="button"
            className={s.dangerBtn}
            onClick={() => {
              if (confirming) resetProcurement();
              setConfirming(!confirming);
            }}
          >
            {confirming ? "Confirm reset" : "Reset demo data"}
          </button>
        </div>
      </section>
    </div>
  );
}
