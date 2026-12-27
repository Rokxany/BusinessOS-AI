"use client";

import { useState } from "react";
import type { PurchaseOrder } from "@/lib/types";
import { brandNames, type Actor } from "@/lib/mock-data/procurement-data";
import { useProcurement } from "@/lib/procurement-store";
import { DashboardIcon } from "../../dashboard-icons";
import { EmptyState, formatPKR, moduleStyles as s } from "../module-ui";
import { branchName, code, day, label, OrderBadge, orderTotals } from "./shared";

/** Searchable purchase order list with optional status tabs. */
export function OrderTable({
  actor,
  orders,
  tabs,
  onOpen,
  emptyText,
}: {
  actor: Actor;
  orders: PurchaseOrder[];
  tabs?: string[];
  onOpen: (orderId: string) => void;
  emptyText: string;
}) {
  const state = useProcurement();
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const isSupplier = actor.role === "supplier";
  const showCosts = actor.role !== "operations_staff";

  const counterpart = (o: PurchaseOrder) =>
    isSupplier ? brandNames[o.brand_id] : (state.suppliers.find((x) => x.id === o.supplier_id)?.name ?? "");
  const query = search.trim().toLowerCase();
  const rows = orders
    .filter((o) => tab === "all" || o.status === tab)
    .filter((o) => `${code(o.id)} ${counterpart(o)} ${branchName(o.branch_id)}`.toLowerCase().includes(query))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <section className={s.card}>
      <div className={s.toolbar}>
        <div className={s.toolbarGroup}>
          {tabs ? (
            <div className={s.tabs} role="tablist" aria-label="Filter by status">
              {["all", ...tabs].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  className={`${s.tabBtn} ${tab === value ? s.tabBtnActive : ""}`}
                  onClick={() => setTab(value)}
                >
                  {label(value)}
                </button>
              ))}
            </div>
          ) : null}
          <label className={s.searchInputWrap}>
            <DashboardIcon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isSupplier ? "Search PO, retailer or branch..." : "Search PO, supplier or branch..."}
              aria-label="Search purchase orders"
            />
          </label>
        </div>
        <span className={s.fieldHint}>{rows.length} orders</span>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No purchase orders here" description={emptyText} />
      ) : (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Order</th>
                <th>{isSupplier ? "Retailer" : "Supplier"}</th>
                <th>Needed by</th>
                <th>Units</th>
                {showCosts ? <th>Value</th> : null}
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const totals = orderTotals(state, o.id);
                return (
                  <tr key={o.id}>
                    <td><div className={s.primaryCell}><strong>{code(o.id)}</strong><small>{day(o.created_at)}</small></div></td>
                    <td><div className={s.primaryCell}><strong>{counterpart(o)}</strong><small>{branchName(o.branch_id)}</small></div></td>
                    <td>{day(o.requested_date)}</td>
                    <td>{totals.units}</td>
                    {showCosts ? <td className={s.mono}>{formatPKR(totals.value)}</td> : null}
                    <td><OrderBadge status={o.status} /></td>
                    <td><button type="button" className={s.ghostBtn} onClick={() => onOpen(o.id)}>View</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
