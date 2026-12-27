"use client";

import { useState, type ReactNode } from "react";
import type { PurchaseOrderStatus } from "@/lib/types";
import { brandNames, type Actor } from "@/lib/mock-data/procurement-data";
import { allowedTransitions, canReceive, changeStatus, receiveOrder, useProcurement, type Result } from "@/lib/procurement-store";
import { formatPKR, moduleStyles as s } from "../module-ui";
import { branchName, code, day, Drawer, itemById, OrderBadge, orderLines, orderTotals } from "./shared";
import p from "./procurement.module.css";

const actionLabels: Partial<Record<PurchaseOrderStatus, string>> = {
  requested: "Send to supplier",
  cancelled: "Cancel order",
  accepted: "Accept",
  rejected: "Reject",
  processing: "Start processing",
  dispatched: "Mark dispatched",
  delivered: "Mark delivered",
};

export function OrderDrawer({
  actor,
  orderId,
  onClose,
  onDone,
  onEdit,
  extra,
}: {
  actor: Actor;
  orderId: string | null;
  onClose: () => void;
  onDone: (message: string) => void;
  onEdit?: (orderId: string) => void;
  extra?: ReactNode;
}) {
  const state = useProcurement();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return null;

  const isSupplier = actor.role === "supplier";
  const showCosts = actor.role !== "operations_staff";
  const totals = orderTotals(state, order.id);
  const transitions = allowedTransitions(state, actor, order);
  const receivable = !isSupplier && canReceive(actor, order);
  const supplier = state.suppliers.find((x) => x.id === order.supplier_id);

  const close = () => {
    setError(null);
    setConfirming(null);
    onClose();
  };
  const finish = (result: Result, message: string) => {
    if (!result.ok) return setError(result.error);
    close();
    onDone(message);
  };
  // Reject, cancel and receive cannot be undone, so they take a second click.
  const run = (key: string, needsConfirm: boolean, action: () => Result, message: string) => {
    setError(null);
    if (needsConfirm && confirming !== key) return setConfirming(key);
    finish(action(), message);
  };

  return (
    <Drawer
      open
      title={code(order.id)}
      subtitle={`${isSupplier ? brandNames[order.brand_id] : supplier?.name} · ${branchName(order.branch_id)}`}
      onClose={close}
      footer={
        <>
          {onEdit && order.status === "draft" ? (
            <button type="button" className={s.secondaryBtn} onClick={() => { close(); onEdit(order.id); }}>
              Edit draft
            </button>
          ) : null}
          {transitions.map((next) => {
            const negative = next === "rejected" || next === "cancelled";
            return (
              <button
                key={next}
                type="button"
                className={negative ? s.dangerBtn : s.primaryBtn}
                onClick={() => run(next, negative, () => changeStatus(actor, order.id, next), `${code(order.id)} is now ${next}.`)}
              >
                {confirming === next ? `Confirm ${next === "rejected" ? "reject" : "cancel"}` : actionLabels[next]}
              </button>
            );
          })}
          {receivable ? (
            <button
              type="button"
              className={s.primaryBtn}
              onClick={() => run("receive", true, () => receiveOrder(actor, order.id), `${code(order.id)} received and added to stock.`)}
            >
              {confirming === "receive" ? "Confirm: full shipment checked" : "Receive goods"}
            </button>
          ) : null}
          {transitions.length === 0 && !receivable ? (
            <button type="button" className={s.secondaryBtn} onClick={close}>Close</button>
          ) : null}
        </>
      }
    >
      <div className={s.infoList}>
        <div className={s.infoRow}><span>Status</span><OrderBadge status={order.status} /></div>
        <div className={s.infoRow}><span>Created</span><strong>{day(order.created_at)}</strong></div>
        <div className={s.infoRow}><span>Needed by</span><strong>{day(order.requested_date)}</strong></div>
        <div className={s.infoRow}><span>Units</span><strong>{totals.units}</strong></div>
        {showCosts ? <div className={s.infoRow}><span>Order value</span><strong>{formatPKR(totals.value)}</strong></div> : null}
      </div>

      <h4 className={p.sectionTitle}>Items</h4>
      <div className={s.infoList}>
        {orderLines(state, order.id).map((line) => {
          const inStock = state.stock.find((x) => x.branch_id === order.branch_id && x.item_id === line.item_id)?.quantity ?? 0;
          return (
            <div className={s.infoRow} key={line.id}>
              <span>
                {itemById(line.item_id)?.name}
                {receivable ? ` (stock ${inStock} → ${inStock + line.qty})` : ""}
              </span>
              <strong>
                {line.qty}
                {showCosts ? ` × ${formatPKR(line.unit_cost)}` : ""}
              </strong>
            </div>
          );
        })}
      </div>

      {extra}

      <h4 className={p.sectionTitle}>Status history</h4>
      <ul className={p.timeline}>
        {state.history.filter((h) => h.purchase_order_id === order.id).map((h) => (
          <li key={h.id}>{h.status}<span>{day(h.created_at)}</span></li>
        ))}
        {order.status === "draft" ? <li>Draft<span>Not sent yet</span></li> : null}
      </ul>

      {error ? <div className={p.error} role="alert">{error}</div> : null}
    </Drawer>
  );
}
