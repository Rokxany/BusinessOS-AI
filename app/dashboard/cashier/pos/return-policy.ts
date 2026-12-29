import { readRegister, save, type BillReturn, type Register } from "./mock-data";

type Receipt = Register["sales"][number];
export type Quantities = Record<string, number>;
const branchDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
});

export function purchaseDate(sale: Receipt) {
  return branchDate.format(new Date(sale.completed_at ?? sale.created_at));
}

// The same day next month, capped at that month's last day.
export function returnDeadline(sale: Receipt) {
  const [year, month, day] = purchaseDate(sale).split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export function displayDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi",
  });
}

export function lookupBill(register: Register, code: string, now: Date) {
  const number = code.trim().toUpperCase();
  if (!number) return { error: "Enter the receipt number printed on the bill." };
  const matches = register.sales.filter(sale => sale.receipt_number === number);
  if (matches.length !== 1) return { error: "No matching bill at this register. Check the receipt number." };
  const sale = matches[0];
  const timestamp = new Date(sale.completed_at ?? sale.created_at).getTime();
  if (sale.status !== "completed" || !sale.payment_method || !Number.isFinite(timestamp) || timestamp > now.getTime()) {
    return { error: "Only completed purchases with a valid sale date can be returned." };
  }
  const deadline = returnDeadline(sale);
  if (branchDate.format(now) > deadline) {
    return { error: "The one-month return window ended on " + displayDate(deadline) + "." };
  }

  const returned = new Map<string, number>();
  for (const entry of register.returns) {
    if (entry.saleId !== sale.id) continue;
    for (const line of entry.lines) {
      returned.set(line.lineId, (returned.get(line.lineId) ?? 0) + line.qty);
    }
  }

  // Allocate the amount actually paid in paisa. Cumulative rounding ensures
  // multiple partial returns add up to exactly the original discounted total.
  const paid = Math.round(sale.total * 100);
  const subtotal = Math.round(sale.subtotal * 100);
  const share = (amount: number) => subtotal ? Math.round(paid * amount / subtotal) : 0;
  let offset = 0;
  const items = sale.items.map(line => {
    const start = offset;
    const amount = Math.round(line.total * 100);
    offset += amount;
    const previous = returned.get(line.id) ?? 0;
    const value = (qty: number) => share(start + amount * qty / line.qty);
    return {
      ...line, remaining: line.qty - previous,
      refundFor: (qty: number) => value(previous + qty) - value(previous),
    };
  });
  if (!items.some(item => item.remaining > 0)) return { error: "All items on this bill have already been returned." };
  return { sale, items, deadline };
}

export type EligibleBill = Extract<ReturnType<typeof lookupBill>, { sale: Receipt }>;

export function quoteReturn(bill: EligibleBill, quantities: Quantities) {
  const lines: BillReturn["lines"] = [];
  let paisa = 0;
  for (const item of bill.items) {
    const qty = quantities[item.id] ?? 0;
    if (!Number.isInteger(qty) || qty < 0 || qty > item.remaining) return null;
    if (!qty) continue;
    const amount = item.refundFor(qty);
    lines.push({ lineId: item.id, qty, refund: amount / 100 });
    paisa += amount;
  }
  return { lines, refund: paisa / 100 };
}

export function recordReturn(bill: EligibleBill, quantities: Quantities, reason: string, restocked: boolean) {
  const register = readRegister();
  const now = new Date();
  const checked = lookupBill(register, bill.sale.receipt_number, now);
  if (!checked.sale) return { error: checked.error };
  const quote = quoteReturn(checked, quantities);
  if (checked.sale.id !== bill.sale.id || !quote?.lines.length || !reason.trim()) {
    return { error: "Check the remaining quantities and select a return reason." };
  }

  const stock = { ...register.stock };
  const entry: BillReturn = {
    ...quote, saleId: checked.sale.id, timestamp: now.toISOString(), reason: reason.trim(), restocked,
  };
  for (const line of entry.lines) {
    const item = checked.items.find(item => item.id === line.lineId)!;
    if (restocked) stock[item.item_id] += line.qty;
  }
  if (!save({ ...register, stock, returns: [...register.returns, entry] }, register)) {
    return { error: "Return could not be saved. Check the bill again before refunding." };
  }
  return { entry };
}
