import { useRef, useState } from "react";
import { DashboardIcon } from "../../dashboard-icons";
import { Modal } from "./checkout";
import { methods, money, readRegister, type BillReturn } from "./mock-data";
import {
  displayDate, lookupBill, purchaseDate, quoteReturn, recordReturn,
  type EligibleBill, type Quantities,
} from "./return-policy";
import styles from "./pos.module.css";

export function ReturnBill({ close, receiptNumber = "", closeLabel = "Back to POS" }: {
  close: () => void;
  receiptNumber?: string;
  closeLabel?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [bill, setBill] = useState<EligibleBill | null>(null);
  const [error, setError] = useState("");
  const [quantities, setQuantities] = useState<Quantities>({});
  const [reason, setReason] = useState("");
  const [entry, setEntry] = useState<BillReturn | null>(null);
  const quote = bill && quoteReturn(bill, quantities);

  function find() {
    const result = lookupBill(readRegister(), input.current?.value ?? "", new Date());
    if (!result.sale) {
      setError(result.error);
      input.current?.select();
      return;
    }
    setError("");
    setBill(result);
  }

  function confirm() {
    if (!bill || entry) return;
    const result = recordReturn(bill, quantities, reason, reason === "Unopened and resellable");
    if (result.error) setError(result.error);
    else if (result.entry) setEntry(result.entry);
  }

  if (entry && bill) return <Modal title="Return recorded" close={close}>
    <article className={styles.receipt}>
      <h3>BusinessOS AI · Return receipt</h3>
      <p>Original bill {bill.sale.receipt_number}</p>
      <p>{new Date(entry.timestamp).toLocaleString("en-GB", { timeZone: "Asia/Karachi" })}</p>
      <div className={styles.receiptLines}>
        {entry.lines.map(line => <div key={line.lineId} className={styles.row}>
          <span>{line.qty} × {bill.items.find(item => item.id === line.lineId)?.name}</span>
          <strong>{money(line.refund)}</strong>
        </div>)}
      </div>
      <div className={styles.total}>Refund <strong>{money(entry.refund)}</strong></div>
      <p>{methods[bill.sale.payment_method!]} · {entry.reason}</p>
      <p>{entry.restocked ? "Returned to stock" : "Kept out of saleable stock"} · Demo refund</p>
    </article>
    <div className={styles.actions}>
      <button onClick={() => window.print()}><DashboardIcon name="receipt" />Print return</button>
      <button className={styles.primary} onClick={close}>{closeLabel}</button>
    </div>
  </Modal>;

  return <Modal title="Return items" close={close}>
    {!bill ? <form className={styles.form} onSubmit={event => { event.preventDefault(); find(); }}>
      <p>Ask for the original bill. Returns are accepted through the same date next month, or the last day of a shorter month.</p>
      <label>Receipt number
        <input ref={input} required autoComplete="off" autoCapitalize="characters" placeholder="POS-XXXXXXXX"
          defaultValue={receiptNumber}
          onChange={() => setError("")} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className={styles.primary}><DashboardIcon name="search" />Check bill</button>
    </form> : <div className={styles.form}>
      <div className={styles.saleInfo}>
        <div className={styles.row}><strong>{bill.sale.receipt_number}</strong>
          <button onClick={() => { setBill(null); setQuantities({}); setReason(""); setError(""); }}>Change bill</button>
        </div>
        <span>Purchased {displayDate(purchaseDate(bill.sale))} · {money(bill.sale.total)}</span>
        <strong>Return by {displayDate(bill.deadline)}</strong>
      </div>
      <div className={styles.row}><h3>Return quantity</h3>
        <button className={styles.selectAll} onClick={() => setQuantities(Object.fromEntries(
          bill.items.map(item => [item.id, item.remaining])
        ))}>Select all</button>
      </div>
      <div className={styles.returnItems}>
        {bill.items.map(item => {
          const qty = quantities[item.id] ?? 0;
          return <div key={item.id} className={styles.row}>
            <span>{item.name}
              <small>{item.remaining} of {item.qty} eligible</small>
              {qty > 0 && <strong>{money(item.refundFor(qty) / 100)}</strong>}
            </span>
            {item.remaining ? <div className={styles.stepper}>
              <button disabled={!qty} aria-label={"Decrease return " + item.name}
                onClick={() => setQuantities({ ...quantities, [item.id]: qty - 1 })}>−</button>
              <b>{qty}</b>
              <button disabled={qty >= item.remaining} aria-label={"Increase return " + item.name}
                onClick={() => setQuantities({ ...quantities, [item.id]: qty + 1 })}>+</button>
            </div> : <strong>Returned</strong>}
          </div>;
        })}
      </div>
      <label>Return reason
        <select className={styles.reason} value={reason} onChange={event => setReason(event.target.value)}>
          <option value="">Choose a reason</option>
          <option>Unopened and resellable</option>
          <option>Damaged or defective</option>
          <option>Expired</option>
          <option>Other</option>
        </select>
      </label>
      <p>{reason === "Unopened and resellable" ? "These items will go back into stock." : "Only unopened, resellable items go back into stock."}</p>
      <div className={styles.total} aria-live="polite">Refund <strong>{money(quote?.refund ?? 0)}</strong></div>
      <p>Includes the original discount. Demo refund to {methods[bill.sale.payment_method!].toLowerCase()}.</p>
      {error && <p role="alert">{error}</p>}
      <button className={styles.primary} disabled={!reason || !quote?.lines.length} onClick={confirm}>Confirm return</button>
    </div>}
  </Modal>;
}
