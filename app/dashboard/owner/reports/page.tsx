"use client";

import { useState } from "react";
import {
  initialOwnerBranches,
  initialOwnerExpenses,
  OWNER_BRAND_NAME,
} from "@/lib/mock-data/owner-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  formatPKR,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
} from "../../_components/module-ui";

export default function OwnerReportsPage() {
  const [period, setPeriod] = useState("month");
  const [exported, setExported] = useState(false);

  const totalSales = initialOwnerBranches.reduce((acc, b) => acc + b.monthlySales, 0);
  const totalExpenses = initialOwnerExpenses.reduce((acc, e) => acc + e.amount, 0);
  const estGrossProfit = Math.round(totalSales * 0.21);
  const netOperating = estGrossProfit - totalExpenses;
  const maxSales = Math.max(...initialOwnerBranches.map((b) => b.monthlySales), 1);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Analytics`}
        title="Business Reports"
        subtitle="Compare branch revenue, operating expenses, and estimated net margin across all locations."
        actions={
          <>
            <select
              className={s.selectInput}
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Report period"
            >
              <option value="week">This week</option>
              <option value="month">This month</option>
              <option value="quarter">This quarter</option>
            </select>
            <button type="button" className={s.primaryBtn} onClick={() => setExported(true)}>
              <DashboardIcon name="reports" /> Export Report
            </button>
          </>
        }
      />

      {exported ? (
        <div className={s.toast}>Branch performance summary exported ({period}).</div>
      ) : null}

      <KpiStrip
        items={[
          { label: "Total sales", value: formatPKR(totalSales), helper: "POS + Marketplace", icon: "cart", tone: "purple" },
          { label: "Est. gross profit", value: formatPKR(estGrossProfit), helper: "~21% avg margin", icon: "trend", tone: "green" },
          { label: "Operating expenses", value: formatPKR(totalExpenses), helper: "Excludes supplier POs", icon: "wallet", tone: "amber" },
          { label: "Net operating", value: formatPKR(netOperating), helper: "After branch expenses", icon: "check", tone: "blue" },
        ]}
      />

      <div className={s.twoCol}>
        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Sales by Branch</h2>
              <p>Contribution across retail outlets and warehouse</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            {initialOwnerBranches.map((b) => (
              <div className={s.barRow} key={b.id}>
                <strong>{b.name}</strong>
                <div className={s.barTrack}>
                  <div
                    className={s.barFill}
                    style={{ width: `${Math.round((b.monthlySales / maxSales) * 100)}%` }}
                  />
                </div>
                <span className={s.mono}>{formatPKR(b.monthlySales)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Expenses by Branch</h2>
              <p>Operating overhead recorded this period</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            {initialOwnerBranches.map((b) => {
              const branchExp = initialOwnerExpenses
                .filter((e) => e.branch_id === b.id)
                .reduce((acc, e) => acc + e.amount, 0);
              const pct = totalExpenses > 0 ? Math.round((branchExp / totalExpenses) * 100) : 0;
              return (
                <div className={s.barRow} key={b.id}>
                  <strong>{b.name}</strong>
                  <div className={s.barTrack}>
                    <div className={s.barFill} style={{ width: `${pct}%` }} />
                  </div>
                  <span className={s.mono}>{formatPKR(branchExp)}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
