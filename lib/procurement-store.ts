"use client";

// Browser-persisted stand-in for the backend. The rules mirror database/setup.sql
// (update_purchase_status, receive_purchase and the guard triggers).
import { useSyncExternalStore } from "react";
import type { PurchaseOrder, PurchaseOrderStatus, Supplier } from "@/lib/types";
import {
  initialProcurementState,
  items,
  type Actor,
  type ProcurementState,
} from "@/lib/mock-data/procurement-data";

const KEY = "businessos.procurement.v1";

let cache: ProcurementState | null = null;
const listeners = new Set<() => void>();

function read(): ProcurementState {
  if (cache) return cache;
  cache = initialProcurementState;
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved) cache = { ...initialProcurementState, ...JSON.parse(saved) };
  } catch {
    // Unreadable or blocked storage: keep the sample data.
  }
  return cache as ProcurementState;
}

function write(next: ProcurementState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: changes last until reload.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProcurement() {
  return useSyncExternalStore(subscribe, read, () => initialProcurementState);
}

export function resetProcurement() {
  write(initialProcurementState);
}

export type Result = { ok: true; id?: string } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
const now = () => new Date().toISOString();

export function supplierIdOf(state: ProcurementState, actor: Actor) {
  return state.supplierUsers.find((u) => u.user_id === actor.id)?.supplier_id;
}

function isBranchStaff(actor: Actor, order: Pick<PurchaseOrder, "brand_id" | "branch_id">) {
  if (actor.brand_id !== order.brand_id) return false;
  if (actor.role === "business_owner") return true;
  return (
    (actor.role === "branch_manager" || actor.role === "operations_staff") &&
    actor.branch_id === order.branch_id
  );
}

export function allowedTransitions(
  state: ProcurementState,
  actor: Actor,
  order: PurchaseOrder,
): PurchaseOrderStatus[] {
  if (isBranchStaff(actor, order)) {
    if (order.status === "draft") return ["requested", "cancelled"];
    if (order.status === "requested") return ["cancelled"];
    return [];
  }
  if (actor.role === "supplier" && supplierIdOf(state, actor) === order.supplier_id) {
    const next: Partial<Record<PurchaseOrderStatus, PurchaseOrderStatus[]>> = {
      requested: ["accepted", "rejected"],
      accepted: ["processing"],
      processing: ["dispatched"],
      dispatched: ["delivered"],
    };
    return next[order.status] ?? [];
  }
  return [];
}

export function canReceive(actor: Actor, order: PurchaseOrder) {
  return order.status === "delivered" && isBranchStaff(actor, order);
}

export function changeStatus(actor: Actor, orderId: string, status: PurchaseOrderStatus): Result {
  const state = read();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || !allowedTransitions(state, actor, order).includes(status)) {
    return fail("This status change is not allowed. The order may have changed already.");
  }
  if (status === "requested") {
    if (!state.lines.some((l) => l.purchase_order_id === orderId)) return fail("Add at least one item first.");
    const linked = state.brandSuppliers.some(
      (l) => l.brand_id === order.brand_id && l.supplier_id === order.supplier_id && l.active,
    );
    if (!linked) return fail("This supplier is inactive for your business.");
  }
  write({
    ...state,
    orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    history: [
      ...state.history,
      { id: newId("hist"), purchase_order_id: orderId, changed_by: actor.id, status, created_at: now() },
    ],
  });
  return { ok: true };
}

export interface DraftInput {
  orderId?: string;
  branchId: string;
  supplierId: string;
  requestedDate: string;
  lines: { itemId: string; qty: number; unitCost: number }[];
}

export function saveDraft(actor: Actor, input: DraftInput): Result {
  const state = read();
  const brandId = actor.brand_id;
  if (!brandId || !isBranchStaff(actor, { brand_id: brandId, branch_id: input.branchId })) {
    return fail("You cannot order for this branch.");
  }
  if (!state.brandSuppliers.some((l) => l.brand_id === brandId && l.supplier_id === input.supplierId && l.active)) {
    return fail("Choose an active supplier.");
  }
  if (input.lines.length === 0) return fail("Add at least one item.");
  if (input.lines.some((l) => !items.some((i) => i.id === l.itemId && i.brand_id === brandId))) {
    return fail("Choose a product on every line.");
  }
  if (new Set(input.lines.map((l) => l.itemId)).size !== input.lines.length) {
    return fail("Each product can appear only once.");
  }
  if (input.lines.some((l) => !Number.isInteger(l.qty) || l.qty <= 0)) {
    return fail("Quantities must be whole numbers above zero.");
  }
  if (input.lines.some((l) => !Number.isFinite(l.unitCost) || l.unitCost < 0)) {
    return fail("Unit cost cannot be negative.");
  }

  const existing = state.orders.find((o) => o.id === input.orderId);
  if (input.orderId && (!existing || existing.status !== "draft" || !isBranchStaff(actor, existing))) {
    return fail("Only your own branch drafts can be edited.");
  }
  const highest = Math.max(1000, ...state.orders.map((o) => Number(o.id.replace("po-", "")) || 0));
  const id = existing?.id ?? `po-${highest + 1}`;
  const order: PurchaseOrder = {
    id,
    brand_id: brandId,
    branch_id: input.branchId,
    supplier_id: input.supplierId,
    requested_by: existing?.requested_by ?? actor.id,
    status: "draft",
    requested_date: input.requestedDate || null,
    created_at: existing?.created_at ?? now(),
  };
  // Operations staff do not see or set costs, so theirs always come from the catalogue.
  const costFor = (itemId: string, typed: number) => {
    if (actor.role !== "operations_staff") return typed;
    const kept = state.lines.find((l) => l.purchase_order_id === id && l.item_id === itemId);
    return kept?.unit_cost ?? items.find((i) => i.id === itemId)!.cost_price;
  };
  write({
    ...state,
    orders: existing ? state.orders.map((o) => (o.id === id ? order : o)) : [...state.orders, order],
    lines: [
      ...state.lines.filter((l) => l.purchase_order_id !== id),
      ...input.lines.map((l) => ({
        id: newId("line"),
        brand_id: brandId,
        purchase_order_id: id,
        item_id: l.itemId,
        qty: l.qty,
        unit_cost: costFor(l.itemId, l.unitCost),
      })),
    ],
  });
  return { ok: true, id };
}

export function receiveOrder(actor: Actor, orderId: string): Result {
  const state = read();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || !canReceive(actor, order)) return fail("Only delivered orders for your branch can be received.");
  let stock = state.stock;
  for (const line of state.lines.filter((l) => l.purchase_order_id === orderId)) {
    const at = stock.findIndex((s) => s.branch_id === order.branch_id && s.item_id === line.item_id);
    stock =
      at >= 0
        ? stock.map((s, i) => (i === at ? { ...s, quantity: s.quantity + line.qty } : s))
        : [...stock, { id: newId("stk"), brand_id: order.brand_id, branch_id: order.branch_id, item_id: line.item_id, quantity: line.qty }];
  }
  write({
    ...state,
    stock,
    orders: state.orders.map((o) => (o.id === orderId ? { ...o, status: "received" } : o)),
    receipts: [...state.receipts, { id: newId("grn"), purchase_order_id: orderId, received_by: actor.id, received_at: now() }],
    history: [
      ...state.history,
      { id: newId("hist"), purchase_order_id: orderId, changed_by: actor.id, status: "received", created_at: now() },
    ],
  });
  return { ok: true };
}

export function recordInvoice(
  actor: Actor,
  orderId: string,
  input: { invoiceNo: string; amount: number; dueDate: string },
): Result {
  const state = read();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || actor.role !== "business_owner" || actor.brand_id !== order.brand_id) return fail("Only the owner can record invoices.");
  if (order.status !== "delivered" && order.status !== "received") return fail("Record the invoice after delivery.");
  if (state.invoices.some((i) => i.purchase_order_id === orderId)) return fail("This order already has an invoice.");
  if (!input.invoiceNo.trim()) return fail("Enter the supplier's invoice number.");
  if (!(input.amount > 0)) return fail("Enter an amount above zero.");
  write({
    ...state,
    invoices: [
      ...state.invoices,
      { id: newId("inv"), purchase_order_id: orderId, invoice_no: input.invoiceNo.trim(), amount: input.amount, due_date: input.dueDate || null },
    ],
  });
  return { ok: true };
}

export function paidOn(state: ProcurementState, invoiceId: string) {
  return state.payments.filter((p) => p.invoice_id === invoiceId).reduce((sum, p) => sum + p.amount, 0);
}

export function recordPayment(actor: Actor, invoiceId: string, amount: number, reference: string): Result {
  const state = read();
  const invoice = state.invoices.find((i) => i.id === invoiceId);
  const order = state.orders.find((o) => o.id === invoice?.purchase_order_id);
  if (!invoice || !order || actor.role !== "business_owner" || actor.brand_id !== order.brand_id) {
    return fail("Only the owner can record payments.");
  }
  if (!(amount > 0)) return fail("Enter an amount above zero.");
  if (amount > invoice.amount - paidOn(state, invoiceId)) return fail("Payment exceeds the outstanding balance.");
  write({
    ...state,
    payments: [
      ...state.payments,
      { id: newId("pay"), invoice_id: invoiceId, amount, paid_at: now(), reference: reference.trim() || null },
    ],
  });
  return { ok: true };
}

export function addSupplier(actor: Actor, input: Omit<Supplier, "id">): Result {
  const state = read();
  if (actor.role !== "business_owner" || !actor.brand_id) return fail("Only the owner can add suppliers.");
  const name = input.name.trim();
  if (!name) return fail("Enter the supplier's name.");
  if (state.suppliers.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
    return fail("That supplier is already in the directory. Link it instead.");
  }
  const id = newId("sup");
  write({
    ...state,
    suppliers: [...state.suppliers, { id, name, email: input.email?.trim() || null, phone: input.phone?.trim() || null }],
    brandSuppliers: [...state.brandSuppliers, { brand_id: actor.brand_id, supplier_id: id, active: true }],
  });
  return { ok: true, id };
}

export function setSupplierLink(actor: Actor, supplierId: string, active: boolean): Result {
  const state = read();
  const brandId = actor.brand_id;
  if (actor.role !== "business_owner" || !brandId) return fail("Only the owner can link suppliers.");
  const linked = state.brandSuppliers.some((l) => l.brand_id === brandId && l.supplier_id === supplierId);
  write({
    ...state,
    brandSuppliers: linked
      ? state.brandSuppliers.map((l) => (l.brand_id === brandId && l.supplier_id === supplierId ? { ...l, active } : l))
      : [...state.brandSuppliers, { brand_id: brandId, supplier_id: supplierId, active }],
  });
  return { ok: true };
}

export function updateSupplierProfile(actor: Actor, input: Omit<Supplier, "id">): Result {
  const state = read();
  const id = supplierIdOf(state, actor);
  if (!id) return fail("No supplier company is linked to this account.");
  if (!input.name.trim()) return fail("Company name is required.");
  write({
    ...state,
    suppliers: state.suppliers.map((s) =>
      s.id === id ? { id, name: input.name.trim(), email: input.email?.trim() || null, phone: input.phone?.trim() || null } : s,
    ),
  });
  return { ok: true };
}

export function setSupplierPref(key: keyof ProcurementState["supplierPrefs"], value: boolean) {
  const state = read();
  write({ ...state, supplierPrefs: { ...state.supplierPrefs, [key]: value } });
}

export function markNotificationsRead(ids: string[]) {
  const state = read();
  write({ ...state, readNotificationIds: [...new Set([...state.readNotificationIds, ...ids])] });
}
