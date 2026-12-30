"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DashboardIcon } from "../../dashboard-icons";
import { Modal, Receipt } from "../pos/checkout";
import {
  cashierScope,
  initialRegister,
  methods,
  money,
  products,
  readRegister,
  round,
  subscribe,
  type BillReturn,
  type Register,
} from "../pos/mock-data";
import { ReturnBill } from "../pos/return-bill";
import pos from "../pos/pos.module.css";
import { lookupBill, purchaseDate } from "../pos/return-policy";
import styles from "./sales.module.css";

type ReceiptSale = Register["sales"][number];
const returnLabels = {
  completed: "Completed",
  partial: "Partial return",
  returned: "Returned",
};
type ReturnState = keyof typeof returnLabels;
const batchSize = 12;
const byProduct = new Map(products.map(item => [item.id, item]));

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit",
    minute: "2-digit", timeZone: "Asia/Karachi",
  });
}

function matchesSearch(sale: ReceiptSale, term: string) {
  if (!term || sale.receipt_number.toLowerCase().includes(term)) return true;
  if (sale.payment_method && methods[sale.payment_method].toLowerCase().includes(term)) return true;
  return sale.items.some(item => {
    const product = byProduct.get(item.item_id);
    return [item.name, product?.sku, product?.barcode].some(value => value?.toLowerCase().includes(term));
  });
}

export default function CashierSalesPage() {
  const register = useSyncExternalStore(
    subscribe,
    readRegister,
    () => initialRegister
  );

  const [query, setQuery] = useState("");
  const [statusFilter, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [date, setDate] = useState("");
  const [limit, setLimit] = useState(batchSize);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [returnCode, setReturnCode] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setPayment("all");
    setDate("");
    setLimit(batchSize);
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || returnCode !== null) return;
      if (event.key === "F4" && !selectedSaleId) {
        event.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
      if (event.key === "F9" && selectedSaleId) {
        event.preventDefault();
        if (!event.repeat) window.print();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [returnCode, selectedSaleId]);

  const records = useMemo(() => {
    const returnsBySale = new Map<string, BillReturn[]>();
    for (const entry of register.returns) {
      const list = returnsBySale.get(entry.saleId) ?? [];
      list.push(entry);
      returnsBySale.set(entry.saleId, list);
    }

    return register.sales
      .filter(sale => sale.status === "completed" &&
        sale.cashier_id === cashierScope.cashier_id && sale.branch_id === cashierScope.branch_id)
      .sort(
        (a, b) =>
          Date.parse(b.completed_at ?? b.created_at) - Date.parse(a.completed_at ?? a.created_at)
      )
      .map((sale) => {
        const returns = returnsBySale.get(sale.id) ?? [];
        const itemCount = sale.items.reduce((sum, item) => sum + item.qty, 0);
        const returnedQty = returns.reduce(
          (sum, entry) => sum + entry.lines.reduce((s, l) => s + l.qty, 0),
          0
        );
        const refundedTotal = round(
          returns.reduce((sum, entry) => sum + entry.refund, 0)
        );
        const status: ReturnState =
          returnedQty === 0
            ? "completed"
            : returnedQty >= itemCount
              ? "returned"
              : "partial";

        return { sale, itemCount, refundedTotal, returns, status };
      });
  }, [register.sales, register.returns]);

  const term = query.trim().toLowerCase();
  const filtered = useMemo(() => records.filter(({ sale, status }) =>
    (!date || purchaseDate(sale) === date) &&
    (statusFilter === "all" || statusFilter === status) &&
    (payment === "all" || sale.payment_method === payment) &&
    matchesSearch(sale, term)
  ), [records, term, date, payment, statusFilter]);

  const hasFilters = Boolean(query || date || payment !== "all" || statusFilter !== "all");
  const visible = filtered.slice(0, limit);
  const summary = useMemo(() => {
    const grossSales = round(filtered.reduce((sum, r) => sum + r.sale.total, 0));
    const totalRefunds = round(
      filtered.reduce((sum, r) => sum + r.refundedTotal, 0)
    );
    const netSales = round(grossSales - totalRefunds);
    const returnBills = filtered.filter((r) => r.returns.length > 0).length;
    const avgBill = filtered.length ? round(grossSales / filtered.length) : 0;

    const itemCount = filtered.reduce((sum, record) => sum + record.itemCount, 0);
    return { grossSales, totalRefunds, netSales, returnBills, avgBill, itemCount };
  }, [filtered]);

  const selectedRecord = records.find(record => record.sale.id === selectedSaleId);
  const eligibility = selectedRecord && lookupBill(register, selectedRecord.sale.receipt_number, new Date());

  function startReturn(receipt = "") {
    setSelectedSaleId(null);
    setReturnCode(receipt);
  }

  function openMatch() {
    const exact = filtered.find(({ sale }) => sale.receipt_number.toLowerCase() === term);
    const match = exact ?? (filtered.length === 1 ? filtered[0] : null);
    if (match && term) setSelectedSaleId(match.sale.id);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Sales History</h1>
          <p>Find a bill, reprint the receipt or check a return.</p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.secondaryLink} onClick={() => startReturn()}>
            <DashboardIcon name="branches" /> Return items
          </button>
          <Link href="/dashboard/cashier/pos" className={styles.primaryLink}>
            <DashboardIcon name="cart" />
            Open POS
          </Link>
        </div>
      </header>

      <section className={styles.kpis} aria-label="Summary of matching sales">
        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span>Net sales</span>
            <span className={styles.kpiIcon}>
              <DashboardIcon name="wallet" />
            </span>
          </div>
          <strong>{money(summary.netSales)}</strong>
          <span className={styles.kpiMeta}>Gross {money(summary.grossSales)}</span>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span>Receipts</span>
            <span className={styles.kpiIcon}>
              <DashboardIcon name="receipt" />
            </span>
          </div>
          <strong>{filtered.length}</strong>
          <span className={styles.kpiMeta}>
            {summary.itemCount} {summary.itemCount === 1 ? "item sold" : "items sold"}
          </span>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span>Average bill</span>
            <span className={styles.kpiIcon}>
              <DashboardIcon name="trend" />
            </span>
          </div>
          <strong>{money(summary.avgBill)}</strong>
          <span className={styles.kpiMeta}>Before refunds</span>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span>Refunds</span>
            <span className={styles.kpiIcon}>
              <DashboardIcon name="branches" />
            </span>
          </div>
          <strong>{money(summary.totalRefunds)}</strong>
          <span className={styles.kpiMeta}>
            {summary.returnBills} {summary.returnBills === 1 ? "bill" : "bills"} with returns
          </span>
        </article>
      </section>

      <section className={styles.panel} aria-label="Receipt lookup and sales list">
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <DashboardIcon name="search" />
            <input
              ref={search}
              type="search"
              aria-label="Search receipts" aria-keyshortcuts="F4"
              placeholder="Receipt, item, SKU or barcode"
              value={query}
              onChange={event => { setQuery(event.target.value); setLimit(batchSize); }}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) openMatch();
              }}
            />
            <kbd>F4</kbd>
          </div>
          <select className={styles.dateSelect} aria-label="Payment method" value={payment}
            onChange={event => { setPayment(event.target.value); setLimit(batchSize); }}>
            <option value="all">All payments</option>
            {Object.entries(methods).map(([key, label]) =>
              <option key={key} value={key}>{label}</option>
            )}
          </select>
          <div className={styles.dateGroup}>
            <input className={styles.dateSelect} type="date" aria-label="Purchase date" value={date}
              onChange={event => { setDate(event.target.value); setLimit(batchSize); }} />
            <button type="button" className={styles.today} onClick={() => {
              setDate(new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Karachi" }));
              setLimit(batchSize);
            }}>Today</button>
          </div>
        </div>
        <div className={styles.filters} role="group" aria-label="Bill status">
          {Object.entries({ all: "All bills", ...returnLabels }).map(([key, label]) =>
            <button key={key} type="button" aria-pressed={statusFilter === key}
              className={statusFilter === key ? styles.activeFilter : undefined}
              onClick={() => { setStatus(key); setLimit(batchSize); }}>{label}</button>
          )}
        </div>

        <div className={styles.resultBar}>
          <span role="status">
            {visible.length < filtered.length ? "Showing " + visible.length + " of " : ""}
            {filtered.length} {filtered.length === 1 ? "bill" : "bills"} · Newest first
          </span>
          {hasFilters && <button type="button" className={styles.resetBtn} onClick={resetFilters}>Reset filters</button>}
        </div>

        {records.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <DashboardIcon name="receipt" />
            </span>
            <h2>No sales recorded yet</h2>
            <p>Complete your first bill in POS Billing. Its receipt will appear here.</p>
            <Link className={styles.primaryLink} href="/dashboard/cashier/pos">Start a sale <DashboardIcon name="arrow" /></Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>
              <DashboardIcon name="search" />
            </span>
            <h2>No matching bills</h2>
            <p>Check the receipt number or reset the filters.</p>

          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table} aria-label="Sales by receipt">
                <thead>
                  <tr>
                    <th>Receipt</th><th>Date &amp; time</th><th>Payment</th>
                    <th>Total</th><th>Status</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map(({ sale, itemCount, refundedTotal, status }) => (
                    <tr key={sale.id}>
                      <td>
                        <span className={styles.receiptCode}>{sale.receipt_number}</span>
                        <span className={styles.cellSub}>{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                      </td>
                      <td>{formatTimestamp(sale.completed_at ?? sale.created_at)}</td>
                      <td>
                        <span className={styles.methodPill}>
                          {sale.payment_method ? methods[sale.payment_method] : "Unknown"}
                        </span>
                      </td>
                      <td className={styles.amountCell}>
                        {money(sale.total)}
                        {refundedTotal > 0 && <span className={styles.refundText}>Refunded {money(refundedTotal)}</span>}
                      </td>
                      <td>
                        <span className={`${styles.badge} ${status === "returned" ? styles.badgeReturned :
                          status === "partial" ? styles.badgePartial : styles.badgeCompleted}`}>
                          {returnLabels[status]}
                        </span>
                      </td>
                      <td>
                        <button type="button" className={styles.viewBtn} aria-haspopup="dialog"
                          aria-label={"View receipt " + sale.receipt_number} onClick={() => setSelectedSaleId(sale.id)}>
                          <DashboardIcon name="receipt" />View receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visible.length < filtered.length && <div className={styles.more}>
              <button className={styles.resetBtn} onClick={() => setLimit(limit + batchSize)}>Show more bills</button>
            </div>}
          </>
        )}
      </section>

      <div className={`${pos.pos} ${styles.dialogs}`}>
        {selectedRecord && eligibility && (
          <Modal title={`Receipt ${selectedRecord.sale.receipt_number}`} close={() => setSelectedSaleId(null)}>
            <Receipt
              sale={selectedRecord.sale}
              close={() => setSelectedSaleId(null)}
              closeLabel="Back to sales"
              notice={selectedRecord.returns.length
                ? `${returnLabels[selectedRecord.status]} · Refunded ${money(selectedRecord.refundedTotal)}`
                : undefined}
            >
              {selectedRecord.returns.length > 0 && (
                <section className={styles.returnHistory} aria-label="Recorded returns">
                  <h3>Recorded returns</h3>
                  {selectedRecord.returns.map((entry, index) => (
                    <div className={styles.returnEntry} key={entry.timestamp + index}>
                      <strong>{formatTimestamp(entry.timestamp)} · {money(entry.refund)}</strong>
                      <span>{entry.reason} · {entry.restocked ? "Restocked" : "Not restocked"}</span>
                      {entry.lines.map(line => (
                        <span key={line.lineId}>
                          {line.qty} × {selectedRecord.sale.items.find(item => item.id === line.lineId)?.name}
                        </span>
                      ))}
                    </div>
                  ))}
                  <div className={styles.balance}>After refunds
                    <strong>{money(round(selectedRecord.sale.total - selectedRecord.refundedTotal))}</strong>
                  </div>
                </section>
              )}
              {eligibility.sale ? (
                <button className={styles.returnButton} onClick={() => startReturn(selectedRecord.sale.receipt_number)}>
                  Return items from this bill
                </button>
              ) : <p className={styles.policy}>{eligibility.error}</p>}
            </Receipt>
          </Modal>
        )}
        {returnCode !== null && (
          <ReturnBill receiptNumber={returnCode} closeLabel="Back to sales" close={() => setReturnCode(null)} />
        )}
      </div>
    </div>
  );
}
