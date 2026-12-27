"use client";

import { useMemo, useState } from "react";
import type { BranchStock } from "@/lib/types";
import {
  initialOwnerBranches,
  initialOwnerItems,
  initialOwnerStock,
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

const LOW_STOCK_THRESHOLD = 5;

export default function OwnerInventoryPage() {
  const [stockRows, setStockRows] = useState<BranchStock[]>(initialOwnerStock);
  const [branchFilter, setBranchFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState<"all" | "low" | "out">("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deltaInput, setDeltaInput] = useState("0");
  const [overrideInput, setOverrideInput] = useState("");
  const [reasonInput, setReasonInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const branchMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of initialOwnerBranches) map[b.id] = b.name;
    return map;
  }, []);

  const itemMap = useMemo(() => {
    const map: Record<string, (typeof initialOwnerItems)[number]> = {};
    for (const i of initialOwnerItems) map[i.id] = i;
    return map;
  }, []);

  const selectedRow = useMemo(
    () => stockRows.find((r) => r.id === selectedId) ?? null,
    [stockRows, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stockRows.filter((row) => {
      if (branchFilter !== "all" && row.branch_id !== branchFilter) return false;
      if (levelFilter === "low" && !(row.quantity > 0 && row.quantity <= LOW_STOCK_THRESHOLD)) return false;
      if (levelFilter === "out" && row.quantity !== 0) return false;
      if (!q) return true;
      const item = itemMap[row.item_id];
      const brName = branchMap[row.branch_id] ?? "";
      return (
        (item?.name.toLowerCase().includes(q) ?? false) ||
        (item?.sku.toLowerCase().includes(q) ?? false) ||
        brName.toLowerCase().includes(q)
      );
    });
  }, [stockRows, branchFilter, levelFilter, search, itemMap, branchMap]);

  const metrics = useMemo(() => {
    let totalUnits = 0;
    let totalValue = 0;
    let lowCount = 0;
    let outCount = 0;
    for (const row of stockRows) {
      totalUnits += row.quantity;
      const item = itemMap[row.item_id];
      totalValue += row.quantity * (item?.cost_price ?? 0);
      if (row.quantity === 0) outCount += 1;
      else if (row.quantity <= LOW_STOCK_THRESHOLD) lowCount += 1;
    }
    return { totalUnits, totalValue, lowCount, outCount };
  }, [stockRows, itemMap]);

  function openAdjust(row: BranchStock) {
    setSelectedId(row.id);
    setDeltaInput("0");
    setOverrideInput(row.price_override != null ? String(row.price_override) : "");
    setReasonInput("");
  }

  function handleSaveAdjustment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRow) return;
    const delta = Number(deltaInput) || 0;
    const nextQty = Math.max(0, selectedRow.quantity + delta);
    const parsedOverride = overrideInput.trim() === "" ? null : Math.max(0, Number(overrideInput) || 0);

    setStockRows((prev) =>
      prev.map((r) =>
        r.id === selectedRow.id
          ? { ...r, quantity: nextQty, price_override: parsedOverride }
          : r
      )
    );
    const item = itemMap[selectedRow.item_id];
    setToast(
      `Updated ${item?.sku ?? selectedRow.item_id} at ${branchMap[selectedRow.branch_id]}: qty ${selectedRow.quantity} → ${nextQty}.`
    );
    setSelectedId(null);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Stock`}
        title="Cross-Branch Inventory"
        subtitle="Monitor live stock balances across all retail outlets and warehouses, manage branch price overrides, and log adjustments."
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Total units on hand", value: String(metrics.totalUnits), helper: "Across all branches", icon: "box" },
          { label: "Inventory valuation", value: formatPKR(metrics.totalValue), helper: "At cost price", icon: "wallet", tone: "purple" },
          { label: "Low stock alerts", value: String(metrics.lowCount), helper: `At or below ${LOW_STOCK_THRESHOLD} units`, icon: "alert", tone: "amber" },
          { label: "Out of stock", value: String(metrics.outCount), helper: "Needs replenishment", icon: "clock", tone: "red" },
        ]}
      />

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <label className={s.searchInputWrap}>
              <DashboardIcon name="search" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU, product or branch..."
                aria-label="Search inventory"
              />
            </label>
            <select
              className={s.selectInput}
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              aria-label="Filter by branch"
            >
              <option value="all">All branches</option>
              {initialOwnerBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              className={s.selectInput}
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as "all" | "low" | "out")}
              aria-label="Filter by stock level"
            >
              <option value="all">All levels</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} stock rows</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No stock rows match your filters"
            description="Switch branches or clear the stock level filter."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Branch</th>
                  <th>On Hand</th>
                  <th>Effective Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const item = itemMap[row.item_id];
                  const effectivePrice = row.price_override ?? item?.base_price ?? 0;
                  const status =
                    row.quantity === 0
                      ? { label: "Out of stock", tone: "red" as const }
                      : row.quantity <= LOW_STOCK_THRESHOLD
                        ? { label: "Low stock", tone: "amber" as const }
                        : { label: "Healthy", tone: "green" as const };
                  return (
                    <tr key={row.id}>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{item?.name ?? row.item_id}</strong>
                          <small>{item?.sku ?? ""}</small>
                        </div>
                      </td>
                      <td>{branchMap[row.branch_id] ?? row.branch_id}</td>
                      <td className={s.mono}>{row.quantity}</td>
                      <td>
                        <div className={s.primaryCell}>
                          <strong className={s.mono}>{formatPKR(effectivePrice)}</strong>
                          {row.price_override != null ? (
                            <small>Override (Base {formatPKR(item?.base_price ?? 0)})</small>
                          ) : (
                            <small>Base price</small>
                          )}
                        </div>
                      </td>
                      <td>
                        <StatusBadge label={status.label} tone={status.tone} />
                      </td>
                      <td>
                        <button type="button" className={s.ghostBtn} onClick={() => openAdjust(row)}>
                          Adjust / Price
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SlideOver
        open={Boolean(selectedRow)}
        title={selectedRow ? itemMap[selectedRow.item_id]?.name ?? "Adjust Stock" : ""}
        subtitle={selectedRow ? branchMap[selectedRow.branch_id] : undefined}
        onClose={() => setSelectedId(null)}
        footer={
          <>
            <button type="button" className={s.secondaryBtn} onClick={() => setSelectedId(null)}>
              Cancel
            </button>
            <button type="submit" form="adjust-stock-form" className={s.primaryBtn}>
              Apply Update
            </button>
          </>
        }
      >
        {selectedRow ? (
          <form id="adjust-stock-form" onSubmit={handleSaveAdjustment} className={s.pageStack}>
            <div className={s.infoList}>
              <div className={s.infoRow}>
                <span>Current Quantity</span>
                <strong>{selectedRow.quantity}</strong>
              </div>
              <div className={s.infoRow}>
                <span>Projected Quantity</span>
                <strong>{Math.max(0, selectedRow.quantity + (Number(deltaInput) || 0))}</strong>
              </div>
            </div>

            <div className={s.field}>
              <label htmlFor="stk-delta">Quantity Adjustment (delta, e.g. +10 or -2)</label>
              <input
                id="stk-delta"
                type="number"
                className={s.textInput}
                value={deltaInput}
                onChange={(e) => setDeltaInput(e.target.value)}
              />
            </div>

            <div className={s.field}>
              <label htmlFor="stk-override">Branch Price Override (PKR, leave blank for base price)</label>
              <input
                id="stk-override"
                type="number"
                min={0}
                className={s.textInput}
                value={overrideInput}
                onChange={(e) => setOverrideInput(e.target.value)}
                placeholder={`Base: ${itemMap[selectedRow.item_id]?.base_price ?? 0}`}
              />
            </div>

            <div className={s.field}>
              <label htmlFor="stk-reason">Audit Note</label>
              <textarea
                id="stk-reason"
                className={s.textareaInput}
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                placeholder="Reason for stock adjustment (recorded in inventory_movements)..."
              />
            </div>
          </form>
        ) : null}
      </SlideOver>
    </div>
  );
}
