// Shared domain types matching database/setup.sql (PostgreSQL businessos schema).
// Keep mock data and future API responses aligned with these interfaces.

export type UUID = string;
export type ISODateString = string;

export type UserRole =
  | "super_admin"
  | "business_owner"
  | "branch_manager"
  | "operations_staff"
  | "cashier"
  | "customer"
  | "supplier"
  | "rider";

export type BrandStatus = "pending" | "approved" | "rejected";
export type BranchType = "retail" | "warehouse";

export type InventoryMovementType =
  | "purchase_receipt"
  | "pos_sale"
  | "pos_void"
  | "online_order"
  | "order_cancel"
  | "stock_adjustment"
  | "transfer_in"
  | "transfer_out"
  | "opening_stock";

export type OrderStatus = "draft" | "confirmed" | "fulfilled" | "cancelled";
export type FulfillmentType = "pickup" | "delivery";
export type OrderPaymentMethod = "COD" | "online" | "sandbox";

export type SaleStatus = "draft" | "completed" | "void";
export type SalePaymentMethod = "cash" | "card" | "mobile_wallet";

export type PurchaseOrderStatus =
  | "draft"
  | "requested"
  | "accepted"
  | "rejected"
  | "processing"
  | "dispatched"
  | "delivered"
  | "received"
  | "cancelled";

export interface Brand {
  id: UUID;
  name: string;
  status: BrandStatus;
  marketplace_enabled: boolean;
  procurement_enabled: boolean;
}

export interface Branch {
  id: UUID;
  brand_id: UUID;
  name: string;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  type: BranchType;
}

export interface User {
  id: UUID;
  brand_id?: UUID | null;
  branch_id?: UUID | null;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: ISODateString;
  updated_at: ISODateString;
  last_login_at?: ISODateString | null;
}

export interface Category {
  id: UUID;
  parent_id?: UUID | null;
  name: string;
}

export interface Item {
  id: UUID;
  brand_id: UUID;
  category_id?: UUID | null;
  sku: string;
  name: string;
  barcode?: string | null;
  description?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  unit: string;
  cost_price: number;
  base_price: number;
  attributes: Record<string, unknown>;
  is_active: boolean;
  marketplace_visible: boolean;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface ItemImage {
  id: UUID;
  brand_id: UUID;
  item_id: UUID;
  image_url: string;
  alt_text?: string | null;
  display_order: number;
  is_primary: boolean;
  created_at: ISODateString;
}

export interface BranchStock {
  id: UUID;
  brand_id: UUID;
  branch_id: UUID;
  item_id: UUID;
  quantity: number;
  price_override?: number | null;
}

export interface InventoryMovement {
  id: UUID;
  brand_id: UUID;
  branch_id: UUID;
  item_id: UUID;
  movement_type: InventoryMovementType;
  quantity_before: number;
  delta: number;
  quantity_after: number;
  actor_id?: UUID | null;
  source_id?: UUID | null;
  note?: string | null;
  created_at: ISODateString;
}

export interface Order {
  id: UUID;
  brand_id: UUID;
  buyer_id: UUID;
  branch_id: UUID;
  status: OrderStatus;
  fulfillment: FulfillmentType;
  payment_method: OrderPaymentMethod;
  total: number;
  requested_date?: ISODateString | null;
  created_at: ISODateString;
}

export interface OrderItem {
  id: UUID;
  brand_id: UUID;
  order_id: UUID;
  item_id: UUID;
  qty: number;
  unit_price: number;
  discount: number;
  tax: number;
  total: number;
}

export interface Sale {
  id: UUID;
  receipt_number: string;
  brand_id: UUID;
  branch_id: UUID;
  cashier_id: UUID;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method?: SalePaymentMethod | null;
  amount_received?: number | null;
  change_amount: number;
  status: SaleStatus;
  created_at: ISODateString;
  completed_at?: ISODateString | null;
  voided_at?: ISODateString | null;
  voided_by?: UUID | null;
  void_reason?: string | null;
}

export interface SaleItem {
  id: UUID;
  brand_id: UUID;
  sale_id: UUID;
  item_id: UUID;
  qty: number;
  unit_price: number;
  discount: number;
  total: number;
}

export interface Supplier {
  id: UUID;
  name: string;
  email?: string | null;
  phone?: string | null;
}

export interface BrandSupplier {
  brand_id: UUID;
  supplier_id: UUID;
  active: boolean;
}

export interface SupplierUser {
  user_id: UUID;
  supplier_id: UUID;
}

export interface PurchaseOrder {
  id: UUID;
  brand_id: UUID;
  branch_id: UUID;
  supplier_id: UUID;
  requested_by: UUID;
  status: PurchaseOrderStatus;
  requested_date?: string | null;
  created_at: ISODateString;
}

export interface PurchaseOrderItem {
  id: UUID;
  brand_id: UUID;
  purchase_order_id: UUID;
  item_id: UUID;
  qty: number;
  unit_cost: number;
}

export interface PurchaseStatusHistory {
  id: UUID;
  purchase_order_id: UUID;
  changed_by: UUID;
  status: PurchaseOrderStatus;
  created_at: ISODateString;
}

export interface GoodsReceipt {
  id: UUID;
  purchase_order_id: UUID;
  received_by: UUID;
  received_at: ISODateString;
}

export interface GoodsReceiptItem {
  id: UUID;
  receipt_id: UUID;
  purchase_order_item_id: UUID;
  qty: number;
}

export interface SupplierInvoice {
  id: UUID;
  purchase_order_id: UUID;
  invoice_no: string;
  amount: number;
  due_date?: string | null;
}

export interface SupplierPayment {
  id: UUID;
  invoice_id: UUID;
  amount: number;
  paid_at: ISODateString;
  reference?: string | null;
}

export interface SupplierBalance {
  brand_id: UUID;
  supplier_id: UUID;
  invoice_id: UUID;
  amount: number;
  paid: number;
  outstanding: number;
}

export interface Expense {
  id: UUID;
  branch_id: UUID;
  amount: number;
  note?: string | null;
  date: string;
}

export interface Delivery {
  id: UUID;
  order_id: UUID;
  rider_id?: UUID | null;
  status: string;
  fee: number;
}

export interface CartItem {
  id: UUID;
  buyer_id: UUID;
  branch_id: UUID;
  item_id: UUID;
  brand_id: UUID;
  qty: number;
}

export interface Review {
  id: UUID;
  buyer_id: UUID;
  item_id?: UUID | null;
  branch_id?: UUID | null;
  rating: number;
  comment?: string | null;
}
