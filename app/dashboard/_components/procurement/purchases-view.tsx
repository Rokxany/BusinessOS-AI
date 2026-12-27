"use client";

import { useState } from "react";
import { actors, type ActorKey } from "@/lib/mock-data/procurement-data";
import { paidOn, useProcurement } from "@/lib/procurement-store";
import { DashboardIcon } from "../../dashboard-icons";
import { formatPKR, KpiStrip, moduleStyles as s, PageHeader } from "../module-ui";
import { InvoicePanel } from "./invoice-panel";
import { OrderDrawer } from "./order-drawer";
import { OrderForm } from "./order-form";
import { OrderTable } from "./order-table";
import { branchName } from "./shared";

/** Owner purchase orders, and branch purchase requests for managers and operations. */
export function PurchasesView({ role }: { role: Extract<ActorKey, "owner" | "manager" | "operations"> }) {
  const actor = actors[role];
  const isOwner = role === "owner";
  const state = useProcurement();
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<{ orderId?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const orders = state.orders.filter(
    (o) => o.brand_id === actor.brand_id && (isOwner || o.branch_id === actor.branch_id),
  );
  const count = (...statuses: string[]) => String(orders.filter((o) => statuses.includes(o.status)).length);
  const outstanding = state.invoices
    .filter((i) => orders.some((o) => o.id === i.purchase_order_id))
    .reduce((sum, i) => sum + i.amount - paidOn(state, i.id), 0);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={isOwner ? "Procurement" : branchName(actor.branch_id!)}
        title={isOwner ? "Purchases & Receiving" : "Purchase Requests"}
        subtitle={isOwner ? "Order from suppliers, follow each order and record invoices and payments." : "Request stock for your branch and follow each order."}
        actions={
          <button type="button" className={s.primaryBtn} onClick={() => setForm({})}>
            <DashboardIcon name="box" /> {isOwner ? "New purchase order" : "New request"}
          </button>
        }
      />
      {toast ? <div className={s.toast} role="status">{toast}</div> : null}
      <KpiStrip
        items={[
          { label: "Drafts", value: count("draft"), helper: "Not sent yet", icon: "orders" },
          { label: "With supplier", value: count("requested", "accepted", "processing", "dispatched"), helper: "In progress", icon: "truck", tone: "blue" },
          { label: "To receive", value: count("delivered"), helper: "Delivered, not checked in", icon: "box", tone: "amber" },
          isOwner
            ? { label: "Outstanding", value: formatPKR(outstanding), helper: "Due to suppliers", icon: "alert" as const, tone: "red" as const }
            : { label: "Received", value: count("received"), helper: "Added to stock", icon: "check" as const, tone: "green" as const },
        ]}
      />
      <OrderTable
        actor={actor}
        orders={orders}
        tabs={["draft", "requested", "accepted", "processing", "dispatched", "delivered", "received", "rejected", "cancelled"]}
        onOpen={setOpenId}
        emptyText="Try another status, or create a new order."
      />
      <OrderDrawer
        actor={actor}
        orderId={openId}
        onClose={() => setOpenId(null)}
        onDone={setToast}
        onEdit={(orderId) => setForm({ orderId })}
        extra={isOwner && openId ? <InvoicePanel key={openId} actor={actor} orderId={openId} /> : null}
      />
      {form ? <OrderForm actor={actor} orderId={form.orderId} onClose={() => setForm(null)} onDone={setToast} /> : null}
    </div>
  );
}
