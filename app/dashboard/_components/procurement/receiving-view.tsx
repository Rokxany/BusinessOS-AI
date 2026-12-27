"use client";

import { useState } from "react";
import { actors, type ActorKey } from "@/lib/mock-data/procurement-data";
import { useProcurement } from "@/lib/procurement-store";
import { KpiStrip, moduleStyles as s, PageHeader } from "../module-ui";
import { OrderDrawer } from "./order-drawer";
import { OrderTable } from "./order-table";
import { branchName, orderTotals } from "./shared";
import p from "./procurement.module.css";

export function ReceivingView({ role }: { role: Extract<ActorKey, "manager" | "operations"> }) {
  const actor = actors[role];
  const state = useProcurement();
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const mine = state.orders.filter((o) => o.brand_id === actor.brand_id && o.branch_id === actor.branch_id);
  const waiting = mine.filter((o) => o.status === "delivered");
  const incoming = mine.filter((o) => o.status === "dispatched");
  const received = mine.filter((o) => o.status === "received");
  const units = waiting.reduce((sum, o) => sum + orderTotals(state, o.id).units, 0);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={branchName(actor.branch_id)}
        title={role === "manager" ? "Goods Receiving" : "Stock Receiving"}
        subtitle="Check the full shipment, then receive it to add the items to branch stock."
      />
      {toast ? <div className={s.toast} role="status">{toast}</div> : null}
      <KpiStrip
        items={[
          { label: "Waiting to receive", value: String(waiting.length), helper: `${units} units`, icon: "box", tone: "amber" },
          { label: "On the way", value: String(incoming.length), helper: "Dispatched by supplier", icon: "truck", tone: "blue" },
          { label: "Received", value: String(received.length), helper: "Added to stock", icon: "check", tone: "green" },
        ]}
      />
      <OrderTable actor={actor} orders={waiting} onOpen={setOpenId} emptyText="Nothing is waiting to be received." />
      <h2 className={p.sectionTitle}>On the way and already received</h2>
      <OrderTable actor={actor} orders={[...incoming, ...received]} tabs={["dispatched", "received"]} onOpen={setOpenId} emptyText="No shipments yet." />
      <OrderDrawer actor={actor} orderId={openId} onClose={() => setOpenId(null)} onDone={setToast} />
    </div>
  );
}
