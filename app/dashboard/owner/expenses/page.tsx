"use client";

import { useMemo, useState } from "react";
import type { Expense } from "@/lib/types";
import {
  initialOwnerBranches,
  initialOwnerExpenses,
  initialSupplierPayables,
  OWNER_BRAND_NAME,
} from "@/lib/mock-data/owner-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  formatPKR,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  SlideOver,
  StatusBadge,
} from "../../_components/module-ui";

export default function OwnerExpensesPage() {
  const [activeTab, setActiveTab] = useState<"expenses" | "payables">("expenses");
  const [expenses, setExpenses] = useState<Expense[]>(initialOwnerExpenses);
  const [branchFilter, setBranchFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [branchId, setBranchId] = useState(initialOwnerBranches[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("2026-12-24");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const branchMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of initialOwnerBranches) map[b.id] = b.name;
    return map;
  }, []);

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((exp) => {
      if (branchFilter !== "all" && exp.branch_id !== branchFilter) return false;
      if (!q) return true;
      return (
        (exp.note ?? "").toLowerCase().includes(q) ||
        (branchMap[exp.branch_id] ?? "").toLowerCase().includes(q)
      );
    });
  }, [expenses, branchFilter, search, branchMap]);

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalInvoiced = initialSupplierPayables.reduce((acc, p) => acc + p.amount, 0);
  const totalPaid = initialSupplierPayables.reduce((acc, p) => acc + p.paid, 0);
  const totalOutstanding = initialSupplierPayables.reduce((acc, p) => acc + p.outstanding, 0);

  function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!branchId || !Number.isFinite(numericAmount) || numericAmount <= 0) return;

    const next: Expense = {
      id: `exp-${Date.now()}`,
      branch_id: branchId,
      amount: numericAmount,
      date,
      note: note.trim() || null,
    };
    setExpenses((prev) => [next, ...prev]);
    setToast(`Recorded expense of ${formatPKR(numericAmount)} for ${branchMap[branchId]}.`);
    setAmount("");
    setNote("");
    setDrawerOpen(false);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Finance`}
        title="Expenses & Supplier Payables"
        subtitle="Track operating branch expenses separately from supplier procurement invoices so payables are never double-counted."
        actions={
          <button type="button" className={s.primaryBtn} onClick={() => setDrawerOpen(true)}>
            <DashboardIcon name="wallet" /> Record Expense
          </button>
        }
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Operating expenses", value: formatPKR(totalExpenses), helper: `${expenses.length} recorded entries`, icon: "wallet" },
          { label: "Supplier invoiced", value: formatPKR(totalInvoiced), helper: "From procurement POs", icon: "receipt", tone: "blue" },
          { label: "Supplier paid", value: formatPKR(totalPaid), helper: "Recorded payments", icon: "check", tone: "green" },
          { label: "Payables outstanding", value: formatPKR(totalOutstanding), helper: "Due to suppliers", icon: "alert", tone: "amber" },
        ]}
      />

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <div className={s.tabs} role="tablist" aria-label="Finance view">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "expenses"}
                className={`${s.tabBtn} ${activeTab === "expenses" ? s.tabBtnActive : ""}`}
                onClick={() => setActiveTab("expenses")}
              >
                Branch Expenses ({expenses.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "payables"}
                className={`${s.tabBtn} ${activeTab === "payables" ? s.tabBtnActive : ""}`}
                onClick={() => setActiveTab("payables")}
              >
                Supplier Payables ({initialSupplierPayables.length})
              </button>
            </div>

            {activeTab === "expenses" ? (
              <>
                <label className={s.searchInputWrap}>
                  <DashboardIcon name="search" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search expense note or branch..."
                    aria-label="Search expenses"
                  />
                </label>
                <select
                  className={s.selectInput}
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  aria-label="Filter expenses by branch"
                >
                  <option value="all">All branches</option>
                  {initialOwnerBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </>
            ) : null}
          </div>
        </div>

        {activeTab === "expenses" ? (
          filteredExpenses.length === 0 ? (
            <EmptyState
              title="No expenses found"
              description="Clear your filters or record a new branch expense."
            />
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Branch</th>
                    <th>Description / Note</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className={s.mono}>{exp.date}</td>
                      <td>{branchMap[exp.branch_id] ?? exp.branch_id}</td>
                      <td>{exp.note ?? "—"}</td>
                      <td className={s.mono}>{formatPKR(exp.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Invoice & PO</th>
                  <th>Supplier</th>
                  <th>Due Date</th>
                  <th>Invoiced</th>
                  <th>Paid</th>
                  <th>Outstanding</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {initialSupplierPayables.map((row) => (
                  <tr key={row.invoice_id}>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{row.invoiceNo}</strong>
                        <small>{row.poCode}</small>
                      </div>
                    </td>
                    <td>{row.supplierName}</td>
                    <td>{row.dueDate}</td>
                    <td className={s.mono}>{formatPKR(row.amount)}</td>
                    <td className={s.mono}>{formatPKR(row.paid)}</td>
                    <td className={s.mono}>{formatPKR(row.outstanding)}</td>
                    <td>
                      <StatusBadge
                        label={row.outstanding === 0 ? "Settled" : "Balance Due"}
                        tone={row.outstanding === 0 ? "green" : "amber"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SlideOver
        open={drawerOpen}
        title="Record Operating Expense"
        subtitle="Do not log supplier PO invoices here — supplier invoices are tracked in Purchase & Receiving."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className={s.secondaryBtn} onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="expense-form" className={s.primaryBtn}>
              Save Expense
            </button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleAddExpense} className={s.pageStack}>
          <div className={s.field}>
            <label htmlFor="exp-branch">Branch</label>
            <select
              id="exp-branch"
              required
              className={s.selectInput}
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
            >
              {initialOwnerBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className={s.field}>
            <label htmlFor="exp-amount">Amount (PKR)</label>
            <input
              id="exp-amount"
              type="number"
              min={1}
              required
              className={s.textInput}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 25000"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="exp-date">Expense Date</label>
            <input
              id="exp-date"
              type="date"
              required
              className={s.textInput}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label htmlFor="exp-note">Note / Description</label>
            <textarea
              id="exp-note"
              className={s.textareaInput}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Store electricity bill, generator fuel, packaging supplies..."
            />
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
