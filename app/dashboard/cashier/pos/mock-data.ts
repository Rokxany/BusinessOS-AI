import type { BranchStock, Item, ItemImage, Sale, SaleItem, SalePaymentMethod } from "@/lib/types";

export type Product = Pick<Item, "id" | "name" | "sku" | "barcode" | "unit" | "base_price">
  & Pick<BranchStock, "quantity"> & Pick<ItemImage, "image_url"> & { category: string };

export const products: Product[] = [
  { id: "rice", name: "Basmati Rice", unit: "5 kg", category: "Groceries", sku: "GR-101", barcode: "8961000000013", base_price: 2450, quantity: 24, image_url: "/marketplace/product-rice.png" },
  { id: "oil", name: "Dalda Cooking Oil", unit: "1 L", category: "Groceries", sku: "GR-102", barcode: "8961000000020", base_price: 610, quantity: 18, image_url: "/pos/oil.png" },
  { id: "cola", name: "Coca-Cola", unit: "500 ml", category: "Beverages", sku: "BV-101", barcode: "8961000000037", base_price: 120, quantity: 48, image_url: "/pos/cola.png" },
  { id: "chips", name: "Lay’s Classic", unit: "50 g", category: "Snacks", sku: "SN-101", barcode: "8961000000044", base_price: 70, quantity: 32, image_url: "/pos/chips.png" },
  { id: "milk", name: "Nestlé Milkpak", unit: "1 L", category: "Groceries", sku: "GR-103", barcode: "8961000000051", base_price: 280, quantity: 14, image_url: "/pos/milk.png" },
  { id: "shampoo", name: "Head & Shoulders", unit: "400 ml", category: "Personal care", sku: "PC-101", barcode: "8961000000068", base_price: 1250, quantity: 5, image_url: "/pos/shampoo.png" },
  { id: "surf", name: "Surf Excel", unit: "1 kg", category: "Household", sku: "HH-101", barcode: "8961000000075", base_price: 320, quantity: 16, image_url: "/pos/surf.png" },
  { id: "water", name: "Aquafina Water", unit: "1.5 L", category: "Beverages", sku: "BV-102", barcode: "8961000000082", base_price: 100, quantity: 36, image_url: "/pos/water.png" },
];

export const categories = ["All items", ...new Set(products.map(product => product.category))];
export const methods: Record<SalePaymentMethod, string> = {
  cash: "Cash", card: "Card", mobile_wallet: "Wallet",
};

export type Bill = {
  quantities: Record<string, number>;
  discount: string;
  mode: "%" | "Rs.";
};
export const emptyBill: Bill = { quantities: {}, discount: "", mode: "%" };
export type BillReturn = {
  saleId: Sale["id"];
  timestamp: string;
  reason: string;
  restocked: boolean;
  lines: { lineId: SaleItem["id"]; qty: number; refund: number }[];
  refund: number;
};

export const cashierScope = { branch_id: "dha", cashier_id: "bilal" } satisfies Pick<Sale, "branch_id" | "cashier_id">;

export type Register = {
  bill: Bill;
  held: { time: string; bill: Bill }[];
  stock: Record<string, number>;
  sales: (Sale & { items: (SaleItem & { name: string })[] })[];
  returns: BillReturn[];
};

export const initialRegister: Register = {
  bill: emptyBill, held: [], sales: [], returns: [],
  stock: Object.fromEntries(products.map(item => [item.id, item.quantity])),
};

export function money(value: number) {
  return "Rs. " + value.toLocaleString("en-PK", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2,
  });
}

export function round(value: number) {
  return Math.round(value * 100) / 100;
}

export function totals(bill: Bill) {
  const lines = products.filter(item => bill.quantities[item.id]).map(item => ({
    item, qty: bill.quantities[item.id], total: item.base_price * bill.quantities[item.id],
  }));
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const value = Number(bill.discount);
  const invalid = !Number.isFinite(value) || value < 0 || value > (bill.mode === "%" ? 100 : subtotal);
  const discount = invalid ? 0 : bill.mode === "%" ? round(subtotal * value / 100) : value;
  const tax = 0;
  return { lines, count, subtotal, discount, invalid, tax, total: round(subtotal - discount + tax) };
}

export function completeSale(register: Register, method: SalePaymentMethod, received: number): Register {
  const { lines, subtotal, discount, tax, total, invalid } = totals(register.bill);
  if (!lines.length || invalid || !Number.isFinite(received) || received < total ||
    (method !== "cash" && received !== total)) return register;

  const id = crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const stock = { ...register.stock };
  const brand_id = "demo-retail";
  const sale: Register["sales"][number] = {
    id, brand_id, ...cashierScope,
    receipt_number: "POS-" + id.slice(0, 8).toUpperCase(),
    status: "completed", created_at: timestamp, completed_at: timestamp,
    subtotal, discount, tax, total, payment_method: method,
    amount_received: received, change_amount: round(received - total),
    items: lines.map(({ item, qty, total }) => ({
      id: crypto.randomUUID(), brand_id, sale_id: id, item_id: item.id,
      name: item.name + " " + item.unit, qty, total, unit_price: item.base_price, discount: 0,
    })),
  };
  for (const line of sale.items) {
    if (stock[line.item_id] < line.qty) return register;
    stock[line.item_id] -= line.qty;
  }
  return { ...register, bill: emptyBill, stock, sales: [...register.sales, sale] };
}

// Keep the demo register across visits so a receipt can be presented later.
const storageKey = "businessos.pos.dha.01.v1";
let current = initialRegister;
let snapshot: string | null = null;
const listeners = new Set<() => void>();

export function readRegister() {
  return current;
}

function refreshRegister() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (snapshot === saved) return;
    current = saved ? { ...initialRegister, ...JSON.parse(saved) } : initialRegister;
    snapshot = saved;
    listeners.forEach(listener => listener());
  } catch {
    // Keep the current register when browser storage is inaccessible.
  }
}

function storageChanged(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) refreshRegister();
}

export function subscribe(listener: () => void) {
  if (!listeners.size) {
    try {
      const previous = sessionStorage.getItem(storageKey);
      if (previous && !localStorage.getItem(storageKey)) localStorage.setItem(storageKey, previous);
      sessionStorage.removeItem(storageKey);
    } catch {
      // Browser storage may be blocked.
    }
    refreshRegister();
    window.addEventListener("storage", storageChanged);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", storageChanged);
  };
}

export function save(register: Register, expected: Register) {
  refreshRegister();
  if (current !== expected) return false;
  try {
    const data = JSON.stringify(register);
    localStorage.setItem(storageKey, data);
    snapshot = data;
  } catch {
    // A refund must be recorded before it can be handed to the customer.
    if (register.returns !== current.returns) return false;
  }
  current = register;
  listeners.forEach(listener => listener());
  return true;
}
