// Sample data for the procurement screens. Replace with API responses when the backend exists.
import type {
  Branch,
  BranchStock,
  BrandSupplier,
  GoodsReceipt,
  Item,
  PurchaseOrder,
  PurchaseOrderItem,
  PurchaseOrderStatus,
  PurchaseStatusHistory,
  Supplier,
  SupplierInvoice,
  SupplierPayment,
  SupplierUser,
  User,
} from "@/lib/types";
import {
  initialOwnerBranches,
  initialOwnerItems,
  initialOwnerStock,
  OWNER_BRAND_ID,
  OWNER_BRAND_NAME,
} from "./owner-data";

const OTHER_BRAND_ID = "brand-002";

export type Actor = Pick<User, "id" | "name" | "role" | "brand_id" | "branch_id">;

export const actors = {
  owner: { id: "usr-owner", name: "Business Owner", role: "business_owner", brand_id: OWNER_BRAND_ID, branch_id: null },
  manager: { id: "stf-001", name: "Sana Malik", role: "branch_manager", brand_id: OWNER_BRAND_ID, branch_id: "br-001" },
  operations: { id: "usr-ops", name: "Operations Staff", role: "operations_staff", brand_id: OWNER_BRAND_ID, branch_id: "br-001" },
  supplier: { id: "usr-sup-001", name: "Farhan Siddiqui", role: "supplier", brand_id: null, branch_id: null },
} satisfies Record<string, Actor>;

export type ActorKey = keyof typeof actors;

export const brandNames: Record<string, string> = {
  [OWNER_BRAND_ID]: OWNER_BRAND_NAME,
  [OTHER_BRAND_ID]: "Green Basket",
};

export const branches: Branch[] = [
  ...initialOwnerBranches,
  { id: "br-101", brand_id: OTHER_BRAND_ID, name: "Gulshan Store", address: "Block 13-D, Gulshan-e-Iqbal, Karachi", type: "retail" },
];

const otherItem = (id: string, sku: string, name: string, cost: number): Item => ({
  id,
  brand_id: OTHER_BRAND_ID,
  sku,
  name,
  unit: "carton",
  cost_price: cost,
  base_price: Math.round(cost * 1.15),
  attributes: {},
  is_active: true,
  marketplace_visible: true,
  created_at: "2026-11-01T09:00:00Z",
  updated_at: "2026-11-01T09:00:00Z",
});

export const items: Item[] = [
  ...initialOwnerItems,
  otherItem("item-101", "GB-RICE-5K", "Basmati Rice 5kg (carton of 4)", 7400),
  otherItem("item-102", "GB-OIL-1L", "Cooking Oil 1L (carton of 12)", 6300),
];

export interface ProcurementState {
  suppliers: Supplier[];
  brandSuppliers: BrandSupplier[];
  supplierUsers: SupplierUser[];
  orders: PurchaseOrder[];
  lines: PurchaseOrderItem[];
  history: PurchaseStatusHistory[];
  receipts: GoodsReceipt[];
  invoices: SupplierInvoice[];
  payments: SupplierPayment[];
  stock: BranchStock[];
  readNotificationIds: string[];
  supplierPrefs: { newRequests: boolean; cancellations: boolean; receipts: boolean };
}

type SeedOrder = [
  id: string,
  brand: string,
  branch: string,
  supplier: string,
  status: PurchaseOrderStatus,
  day: number,
  lines: [item: string, qty: number, cost: number][],
];

// Codes and totals for PO-1079, PO-1084 and PO-1088 match the owner's supplier payables.
const seedOrders: SeedOrder[] = [
  ["po-1079", OWNER_BRAND_ID, "br-003", "sup-002", "received", 8, [["item-001", 4, 136000], ["item-002", 1, 96000]]],
  ["po-1084", OWNER_BRAND_ID, "br-001", "sup-001", "received", 12, [["item-001", 4, 137000], ["item-002", 3, 96000], ["item-003", 4, 21000]]],
  ["po-1088", OWNER_BRAND_ID, "br-002", "sup-003", "received", 15, [["item-004", 10, 36500]]],
  ["po-1089", OWNER_BRAND_ID, "br-001", "sup-001", "delivered", 19, [["item-003", 6, 21500], ["item-005", 20, 5400]]],
  ["po-1090", OWNER_BRAND_ID, "br-002", "sup-001", "dispatched", 21, [["item-002", 4, 96000]]],
  ["po-1091", OTHER_BRAND_ID, "br-101", "sup-001", "processing", 22, [["item-101", 40, 7400], ["item-102", 24, 6300]]],
  ["po-1092", OWNER_BRAND_ID, "br-001", "sup-001", "requested", 24, [["item-001", 6, 138000], ["item-005", 30, 5400]]],
  ["po-1093", OWNER_BRAND_ID, "br-003", "sup-001", "accepted", 25, [["item-001", 10, 137500]]],
  ["po-1094", OWNER_BRAND_ID, "br-001", "sup-002", "draft", 26, [["item-002", 2, 96000]]],
];

const flow: PurchaseOrderStatus[] = ["draft", "requested", "accepted", "processing", "dispatched", "delivered", "received"];
const stamp = (day: number, hour: number) =>
  `2026-12-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:00:00Z`;

const requester = (branch: string) => (branch === "br-001" ? actors.manager.id : actors.owner.id);

export const initialProcurementState: ProcurementState = {
  suppliers: [
    { id: "sup-001", name: "Pak Distribution Co.", email: "orders@pakdistribution.example", phone: "0300-0000001" },
    { id: "sup-002", name: "Metro Appliance Wholesale", email: "sales@metroappliance.example", phone: "0300-0000002" },
    { id: "sup-003", name: "Indus Mobile Imports", email: "supply@indusmobile.example", phone: "0300-0000003" },
    { id: "sup-004", name: "Sindh Cable & Accessories", email: "hello@sindhcable.example", phone: "0300-0000004" },
  ],
  brandSuppliers: [
    { brand_id: OWNER_BRAND_ID, supplier_id: "sup-001", active: true },
    { brand_id: OWNER_BRAND_ID, supplier_id: "sup-002", active: true },
    { brand_id: OWNER_BRAND_ID, supplier_id: "sup-003", active: true },
    { brand_id: OTHER_BRAND_ID, supplier_id: "sup-001", active: true },
  ],
  supplierUsers: [{ user_id: actors.supplier.id, supplier_id: "sup-001" }],
  orders: seedOrders.map(([id, brand, branch, supplier, status, day]) => ({
    id,
    brand_id: brand,
    branch_id: branch,
    supplier_id: supplier,
    requested_by: requester(branch),
    status,
    requested_date: `2026-12-${String(Math.min(day + 6, 31)).padStart(2, "0")}`,
    created_at: stamp(day, 9),
  })),
  lines: seedOrders.flatMap(([id, brand, , , , , lines]) =>
    lines.map(([item, qty, cost], index) => ({
      id: `${id}-l${index + 1}`,
      brand_id: brand,
      purchase_order_id: id,
      item_id: item,
      qty,
      unit_cost: cost,
    })),
  ),
  history: seedOrders.flatMap(([id, , branch, , status, day]) =>
    flow.slice(1, flow.indexOf(status) + 1).map((step, index) => ({
      id: `${id}-h${index}`,
      purchase_order_id: id,
      changed_by: step === "requested" || step === "received" ? requester(branch) : actors.supplier.id,
      status: step,
      created_at: stamp(day, 10 + index),
    })),
  ),
  receipts: ["po-1079", "po-1084", "po-1088"].map((id) => ({
    id: `grn-${id}`,
    purchase_order_id: id,
    received_by: actors.owner.id,
    received_at: stamp(18, 15),
  })),
  invoices: [
    { id: "inv-001", purchase_order_id: "po-1084", invoice_no: "INV-PKD-9041", amount: 920000, due_date: "2026-12-30" },
    { id: "inv-002", purchase_order_id: "po-1079", invoice_no: "INV-MAW-4412", amount: 640000, due_date: "2026-12-28" },
    { id: "inv-003", purchase_order_id: "po-1088", invoice_no: "INV-IMI-3188", amount: 365000, due_date: "2027-01-05" },
  ],
  payments: [
    { id: "pay-001", invoice_id: "inv-001", amount: 500000, paid_at: stamp(20, 11), reference: "Bank transfer" },
    { id: "pay-002", invoice_id: "inv-002", amount: 640000, paid_at: stamp(21, 11), reference: "Cheque" },
    { id: "pay-003", invoice_id: "inv-003", amount: 150000, paid_at: stamp(22, 11), reference: "Bank transfer" },
  ],
  stock: initialOwnerStock,
  readNotificationIds: [],
  supplierPrefs: { newRequests: true, cancellations: true, receipts: true },
};
