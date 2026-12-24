"use client";

import { useState } from "react";
import { DashboardIcon } from "../../dashboard-icons";
import {
  formatPKR,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
} from "../../_components/module-ui";

const brandGmvBreakdown = [
  { name: "Haier Official Store", amount: 3120000, pct: 100 },
  { name: "Ahmed Electronics", amount: 2480000, pct: 79 },
  { name: "Kifayat Grocery Mart", amount: 1740000, pct: 56 },
  { name: "Al-Fatah Appliances", amount: 1060000, pct: 34 },
];

const categoryShare = [
  { name: "Electronics & Appliances", pct: 48, orders: "8,840" },
  { name: "Grocery & Essentials", pct: 29, orders: "5,340" },
  { name: "Mobiles & Accessories", pct: 15, orders: "2,760" },
  { name: "Home & Sports", pct: 8, orders: "1,480" },
];

export default function AdminReportsPage() {
  const [period, setPeriod] = useState("30d");
  const [exported, setExported] = useState(false);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Analytics"
        title="Platform Reports"
        subtitle="Network-wide GMV, brand adoption, and category demand across BusinessOS AI."
        actions={
          <>
            <select
              className={s.selectInput}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Report period"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <button
              type="button"
              className={s.primaryBtn}
              onClick={() => setExported(true)}
            >
              <DashboardIcon name="reports" /> Export Summary
            </button>
          </>
        }
      />

      {exported ? (
        <div className={s.toast}>Platform summary CSV prepared for period ({period}).</div>
      ) : null}

      <KpiStrip
        items={[
          { label: "Platform GMV", value: "Rs. 8.4M", helper: "+16.2% vs previous period", icon: "trend", tone: "green" },
          { label: "Total orders", value: "18,420", helper: "Marketplace + POS", icon: "orders", tone: "purple" },
          { label: "Avg approval SLA", value: "6.4 hrs", helper: "Onboarding turnaround", icon: "clock", tone: "blue" },
          { label: "Fulfillment rate", value: "97.2%", helper: "Delivered on schedule", icon: "check", tone: "green" },
        ]}
      />

      <div className={s.twoCol}>
        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Top Brands by GMV</h2>
              <p>Revenue processed during selected window</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            {brandGmvBreakdown.map((row) => (
              <div className={s.barRow} key={row.name}>
                <strong>{row.name}</strong>
                <div className={s.barTrack}>
                  <div className={s.barFill} style={{ width: `${row.pct}%` }} />
                </div>
                <span className={s.mono}>{formatPKR(row.amount)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Category Order Share</h2>
              <p>Distribution across platform departments</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            {categoryShare.map((row) => (
              <div className={s.barRow} key={row.name}>
                <strong>{row.name}</strong>
                <div className={s.barTrack}>
                  <div className={s.barFill} style={{ width: `${row.pct}%` }} />
                </div>
                <span className={s.mono}>{row.pct}% ({row.orders})</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
