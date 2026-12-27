"use client";

import Link from "next/link";
import { actors, brandNames } from "@/lib/mock-data/procurement-data";
import { markNotificationsRead, supplierIdOf, useProcurement } from "@/lib/procurement-store";
import { EmptyState, moduleStyles as s, PageHeader, StatusBadge } from "../../_components/module-ui";
import { code, day } from "../../_components/procurement/shared";

export default function SupplierNotificationsPage() {
  const state = useProcurement();
  const supplierId = supplierIdOf(state, actors.supplier);
  const kinds = {
    requested: { pref: state.supplierPrefs.newRequests, text: "sent you a new request", href: "/dashboard/supplier/requests" },
    cancelled: { pref: state.supplierPrefs.cancellations, text: "cancelled an order", href: "/dashboard/supplier/history" },
    received: { pref: state.supplierPrefs.receipts, text: "confirmed receipt", href: "/dashboard/supplier/history" },
  };
  const notes = state.history
    .flatMap((h) => {
      const order = state.orders.find((o) => o.id === h.purchase_order_id);
      const kind = kinds[h.status as keyof typeof kinds];
      if (!order || order.supplier_id !== supplierId || !kind?.pref) return [];
      // A draft cancelled before sending was never visible to the supplier.
      if (!state.history.some((x) => x.purchase_order_id === order.id && x.status === "requested")) return [];
      return [{ ...h, order, kind }];
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const unread = notes.filter((n) => !state.readNotificationIds.includes(n.id));

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Supplier portal"
        title="Notifications"
        subtitle={`${unread.length} unread`}
        actions={
          <button type="button" className={s.secondaryBtn} disabled={unread.length === 0} onClick={() => markNotificationsRead(unread.map((n) => n.id))}>
            Mark all as read
          </button>
        }
      />
      <section className={s.card}>
        {notes.length === 0 ? (
          <EmptyState title="Nothing to show" description="Updates from retailers appear here." />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <tbody>
                {notes.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{brandNames[n.order.brand_id]} {n.kind.text}</strong>
                        <small>{code(n.order.id)} · {day(n.created_at)}</small>
                      </div>
                    </td>
                    <td>{state.readNotificationIds.includes(n.id) ? null : <StatusBadge label="New" tone="amber" />}</td>
                    <td><Link className={s.ghostBtn} href={n.kind.href}>Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
