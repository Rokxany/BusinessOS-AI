"use client";

import { useState } from "react";
import { branches, items, type Actor } from "@/lib/mock-data/procurement-data";
import { changeStatus, saveDraft, useProcurement } from "@/lib/procurement-store";
import { formatPKR, moduleStyles as s } from "../module-ui";
import { code, Drawer, itemById, orderLines } from "./shared";
import p from "./procurement.module.css";

type Line = { itemId: string; qty: string; cost: string };
const blank: Line = { itemId: "", qty: "1", cost: "" };

/** Mount only while open so each use starts from the right values. */
export function OrderForm({
  actor,
  orderId,
  onClose,
  onDone,
}: {
  actor: Actor;
  orderId?: string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const state = useProcurement();
  const existing = state.orders.find((o) => o.id === orderId);
  const showCosts = actor.role !== "operations_staff";
  const myBranches = branches.filter(
    (b) => b.brand_id === actor.brand_id && (actor.role === "business_owner" || b.id === actor.branch_id),
  );
  const suppliers = state.suppliers.filter((x) =>
    state.brandSuppliers.some((l) => l.brand_id === actor.brand_id && l.supplier_id === x.id && l.active),
  );
  const products = items.filter((i) => i.brand_id === actor.brand_id && i.is_active);

  const [branchId, setBranchId] = useState(existing?.branch_id ?? myBranches[0]?.id ?? "");
  const [supplierId, setSupplierId] = useState(existing?.supplier_id ?? "");
  const [requestedDate, setRequestedDate] = useState(existing?.requested_date ?? "");
  const [lines, setLines] = useState<Line[]>(() =>
    existing
      ? orderLines(state, existing.id).map((l) => ({ itemId: l.item_id, qty: String(l.qty), cost: String(l.unit_cost) }))
      : [blank],
  );
  const [error, setError] = useState<string | null>(null);
  // Set once the draft is stored, so retrying a failed send does not create a second order.
  const [savedId, setSavedId] = useState(orderId);

  const update = (index: number, patch: Partial<Line>) =>
    setLines((all) => all.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  const total = lines.reduce((sum, l) => sum + (Number(l.qty) || 0) * (Number(l.cost) || 0), 0);

  function submit(send: boolean) {
    const saved = saveDraft(actor, {
      orderId: savedId,
      branchId,
      supplierId,
      requestedDate,
      lines: lines.map((l) => ({
        itemId: l.itemId,
        qty: Number(l.qty),
        unitCost: l.cost === "" ? (itemById(l.itemId)?.cost_price ?? 0) : Number(l.cost),
      })),
    });
    if (!saved.ok) return setError(saved.error);
    setSavedId(saved.id);
    if (send) {
      const sent = changeStatus(actor, saved.id!, "requested");
      if (!sent.ok) return setError(sent.error);
    }
    onDone(send ? `${code(saved.id!)} sent to the supplier.` : `${code(saved.id!)} saved as draft.`);
    onClose();
  }

  return (
    <Drawer
      open
      title={existing ? `Edit ${code(existing.id)}` : "New purchase order"}
      subtitle="Save a draft, or send it straight to the supplier."
      onClose={onClose}
      footer={
        <>
          <button type="button" className={s.secondaryBtn} onClick={() => submit(false)}>Save draft</button>
          <button type="button" className={s.primaryBtn} onClick={() => submit(true)}>Send to supplier</button>
        </>
      }
    >
      <div className={s.field}>
        <label htmlFor="po-supplier">Supplier</label>
        <select id="po-supplier" className={s.selectInput} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
          <option value="">Choose a supplier</option>
          {suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <div className={s.formGrid}>
        <div className={s.field}>
          <label htmlFor="po-branch">Branch</label>
          <select id="po-branch" className={s.selectInput} value={branchId} disabled={myBranches.length < 2} onChange={(e) => setBranchId(e.target.value)}>
            {myBranches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div className={s.field}>
          <label htmlFor="po-date">Needed by</label>
          <input id="po-date" type="date" className={s.textInput} value={requestedDate} onChange={(e) => setRequestedDate(e.target.value)} />
        </div>
      </div>

      <h4 className={p.sectionTitle}>{showCosts ? "Product, quantity, unit cost" : "Product, quantity"}</h4>
      {lines.map((line, index) => (
        <div key={index} className={`${p.line} ${showCosts ? "" : p.lineNoCost}`}>
          <select
            aria-label={`Product ${index + 1}`}
            className={s.selectInput}
            value={line.itemId}
            onChange={(e) => update(index, { itemId: e.target.value, cost: String(itemById(e.target.value)?.cost_price ?? "") })}
          >
            <option value="">Choose a product</option>
            {products.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <input aria-label={`Quantity ${index + 1}`} type="number" min={1} step={1} className={s.textInput} value={line.qty} onChange={(e) => update(index, { qty: e.target.value })} />
          {showCosts ? (
            <input aria-label={`Unit cost ${index + 1}`} type="number" min={0} className={s.textInput} value={line.cost} onChange={(e) => update(index, { cost: e.target.value })} />
          ) : null}
          <button type="button" className={s.ghostBtn} aria-label={`Remove line ${index + 1}`} disabled={lines.length === 1} onClick={() => setLines((all) => all.filter((_, i) => i !== index))}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className={`${s.ghostBtn} ${p.action}`} onClick={() => setLines((all) => [...all, blank])}>Add another product</button>

      {showCosts ? (
        <div className={s.infoList}><div className={s.infoRow}><span>Order value</span><strong>{formatPKR(total)}</strong></div></div>
      ) : null}
      {error ? <div className={p.error} role="alert">{error}</div> : null}
    </Drawer>
  );
}
