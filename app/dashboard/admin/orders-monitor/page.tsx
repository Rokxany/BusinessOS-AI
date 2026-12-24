"use client";

import { useMemo, useState } from "react";
import type { OrderStatus } from "@/lib/types";
import { initialAdminOrders } from "@/lib/mock-data/admin-data";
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

function orderTone(status: OrderStatus) {
  if (status === "fulfilled") return "green" as const;
  if (status === "confirmed") return "blue" as const;
  if (status === "cancelled") return "red" as const;
  return "gray" as const;
}

export default function AdminOrdersMonitorPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => initialAdminOrders.find((o) => o.id === selectedId) ?? null,
    [selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialAdminOrders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.brandName.toLowerCase().includes(q) ||
        o.buyerName.toLowerCase().includes(q)
      );
    });
  }, [statusFilter, search]);

  const gmv = initialAdminOrders
    .filter((o) => o.status !== "cancelled" && o.status !== "draft")
    .reduce((acc, o) => acc + o.total, 0);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Oversight"
        title="Orders Monitor"
        subtitle="Read-only platform-wide feed of customer marketplace orders across all connected brands and branches."
      />

      <KpiStrip
        items={[
          { label: "Monitored orders", value: String(initialAdminOrders.length), helper: "Recent B2C feed", icon: "orders" },
          { label: "Active GMV", value: formatPKR(gmv), helper: "Confirmed & fulfilled", icon: "trend", tone: "green" },
          { label: "In fulfillment", value: String(initialAdminOrders.filter((o) => o.status === "confirmed").length), helper: "Confirmed orders", icon: "truck", tone: "blue" },
          { label: "Cancelled", value: String(initialAdminOrders.filter((o) => o.status === "cancelled").length), helper: "Stock auto-restored", icon: "alert", tone: "red" },
        ]}
      />

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <div className={s.tabs} role="tablist" aria-label="Filter order status">
              {(["all", "confirmed", "fulfilled", "draft", "cancelled"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab}
                  className={`${s.tabBtn} ${statusFilter === tab ? s.tabBtnActive : ""}`}
                  onClick={() => setStatusFilter(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <label className={s.searchInputWrap}>
              <DashboardIcon name="search" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order code, brand or customer..."
                aria-label="Search orders"
              />
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No orders match your filter"
            description="Try selecting another order status tab."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Brand & Branch</th>
                  <th>Customer</th>
                  <th>Fulfillment</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>View</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td className={s.mono}>{order.orderCode}</td>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{order.brandName}</strong>
                        <small>{order.branchName}</small>
                      </div>
                    </td>
                    <td>{order.buyerName}</td>
                    <td>
                      <StatusBadge
                        label={order.fulfillment === "delivery" ? "Delivery" : "Pickup"}
                        tone={order.fulfillment === "delivery" ? "purple" : "blue"}
                      />
                    </td>
                    <td>{order.payment_method}</td>
                    <td className={s.mono}>{formatPKR(order.total)}</td>
                    <td>
                      <StatusBadge
                        label={order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        tone={orderTone(order.status)}
                      />
                    </td>
                    <td>
                      <button type="button" className={s.ghostBtn} onClick={() => setSelectedId(order.id)}>
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SlideOver
        open={Boolean(selected)}
        title={selected?.orderCode ?? ""}
        subtitle={selected ? `${selected.brandName} · ${selected.branchName}` : undefined}
        onClose={() => setSelectedId(null)}
        footer={
          <button type="button" className={s.secondaryBtn} onClick={() => setSelectedId(null)}>
            Close
          </button>
        }
      >
        {selected ? (
          <div className={s.infoList}>
            <div className={s.infoRow}><span>Customer</span><strong>{selected.buyerName}</strong></div>
            <div className={s.infoRow}><span>Status</span><strong>{selected.status}</strong></div>
            <div className={s.infoRow}><span>Fulfillment</span><strong>{selected.fulfillment}</strong></div>
            <div className={s.infoRow}><span>Payment Method</span><strong>{selected.payment_method}</strong></div>
            <div className={s.infoRow}><span>Line Items</span><strong>{selected.itemCount}</strong></div>
            <div className={s.infoRow}><span>Order Total</span><strong>{formatPKR(selected.total)}</strong></div>
            <div className={s.infoRow}><span>Created At</span><strong>{selected.created_at.slice(0, 16).replace("T", " ")}</strong></div>
          </div>
        ) : null}
      </SlideOver>
    </div>
  );
}
