"use client";

import { useState } from "react";
import type { PurchaseOrderStatus } from "@/lib/types";
import { actors } from "@/lib/mock-data/procurement-data";
import { supplierIdOf, useProcurement } from "@/lib/procurement-store";
import { moduleStyles as s, PageHeader } from "../module-ui";
import { OrderDrawer } from "./order-drawer";
import { OrderTable } from "./order-table";

/** One supplier stage: the orders in the given statuses, with the next action in the drawer. */
export function SupplierOrders({
  title,
  subtitle,
  statuses,
  emptyText,
}: {
  title: string;
  subtitle: string;
  statuses: PurchaseOrderStatus[];
  emptyText: string;
}) {
  const actor = actors.supplier;
  const state = useProcurement();
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const supplierId = supplierIdOf(state, actor);
  // Suppliers never see drafts, including drafts cancelled before they were sent.
  const orders = state.orders.filter(
    (o) =>
      o.supplier_id === supplierId &&
      statuses.includes(o.status) &&
      state.history.some((h) => h.purchase_order_id === o.id && h.status === "requested"),
  );

  return (
    <div className={s.pageStack}>
      <PageHeader eyebrow="Supplier portal" title={title} subtitle={subtitle} />
      {toast ? <div className={s.toast} role="status">{toast}</div> : null}
      <OrderTable
        actor={actor}
        orders={orders}
        tabs={statuses.length > 1 ? statuses : undefined}
        onOpen={setOpenId}
        emptyText={emptyText}
      />
      <OrderDrawer actor={actor} orderId={openId} onClose={() => setOpenId(null)} onDone={setToast} />
    </div>
  );
}
