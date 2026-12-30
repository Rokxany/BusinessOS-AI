import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SalePaymentMethod } from "@/lib/types";
import { dashboardConfigs } from "../../dashboard-data";
import { DashboardIcon } from "../../dashboard-icons";
import { methods, money, round, type Register } from "./mock-data";
import { displayDate, returnDeadline } from "./return-policy";
import styles from "./pos.module.css";

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} className={styles.modal} aria-label={title} onCancel={close}>
      <header className={styles.row}>
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>×</button>
      </header>
      {children}
    </dialog>
  );
}

export function Payment({ total, submit, enabled, formRef }: {
  total: number;
  enabled: boolean;
  formRef: React.RefObject<HTMLFormElement | null>;
  submit: (method: SalePaymentMethod, received: number) => void;
}) {
  const [method, setMethod] = useState<SalePaymentMethod>("cash");
  const [cash, setCash] = useState("");
  const received = method === "cash" ? Number(cash) : total;
  const difference = round(received - total);
  const valid = enabled && Number.isFinite(received) && difference >= 0;
  const amounts = [...new Set([total, ...[100, 500, 1000, 5000].map(step => Math.ceil(total / step) * step)])];
  return (
    <form ref={formRef} className={styles.tender} onSubmit={event => {
      event.preventDefault();
      if (valid) submit(method, received);
      else formRef.current?.querySelector("input")?.focus();
    }}>
      <h3>Payment method</h3>
      <div className={styles.methods}>
        {(Object.keys(methods) as SalePaymentMethod[]).map(key => (
          <button key={key} type="button" aria-pressed={method === key} onClick={() => setMethod(key)}>
            <DashboardIcon name={key === "cash" ? "orders" : key === "card" ? "wallet" : "scan"} />
            {methods[key]}
          </button>
        ))}
      </div>
      {method === "cash" && <>
        <label>Cash received (Rs.)
          <input disabled={!enabled} inputMode="decimal" autoComplete="off" placeholder="0.00" value={cash}
            onKeyDown={event => {
              // A scanner's Enter suffix must never finalize a cash sale.
              if (event.key === "Enter") event.preventDefault();
            }}
            onChange={event => {
              const value = event.target.value;
              if (/^\d{10,}$/.test(value)) {
                setCash("");
              } else if (/^\d{0,9}(\.\d{0,2})?$/.test(value)) setCash(value);
            }} />
        </label>
        <div className={styles.suggestions}>
          {amounts.map(amount => <button disabled={!enabled} key={amount} type="button" onClick={() => setCash(String(amount))}>
            {amount === total ? "Exact" : money(amount)}
          </button>)}
        </div>
        <div className={styles.change} aria-live="polite">
          {cash && difference < 0 ? "Still due" : "Change to return"}
          <strong>{money(cash ? Math.abs(difference) : 0)}</strong>
        </div>
      </>}
      {method !== "cash" && <p>Simulate a {methods[method].toLowerCase()} payment of {money(total)}.</p>}
      <button className={styles.primary} disabled={!valid}>
        <DashboardIcon name="receipt" />Complete sale <kbd>F8</kbd>
      </button>
    </form>
  );
}

export function Receipt({ sale, close, closeLabel = "Back to POS", children, notice }: {
  sale: Register["sales"][number];
  close: () => void;
  closeLabel?: string;
  children?: ReactNode;
  notice?: string;
}) {
  const cashier = dashboardConfigs.cashier;
  return <>
    <article className={styles.receipt}>
      <h3>BusinessOS AI</h3>
      <p>{cashier.scope} · {cashier.user}</p>
      <p><strong>{sale.receipt_number}</strong> · {new Date(sale.created_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi" })}</p>
      {notice ? <p><strong>{notice}</strong></p> : (
        <p>Bring this bill for returns through <strong>{displayDate(returnDeadline(sale))}</strong>.</p>
      )}
      <div className={styles.receiptLines}>
        {sale.items.map(line => <div className={styles.row} key={line.id}>
          <span>{line.name}<small>{line.qty} × {money(line.unit_price)}</small></span>
          <strong>{money(line.total)}</strong>
        </div>)}
      </div>
      <div className={styles.row}>Subtotal <span>{money(sale.subtotal)}</span></div>
      <div className={styles.row}>Discount <span>− {money(sale.discount)}</span></div>
      <div className={styles.row}>Tax <span>{money(sale.tax)}</span></div>
      <div className={styles.total}>Total paid <strong>{money(sale.total)}</strong></div>
      <div className={styles.row}>{methods[sale.payment_method!]} received <span>{money(sale.amount_received!)}</span></div>
      {sale.payment_method === "cash" && <div className={styles.row}>Change <strong>{money(sale.change_amount)}</strong></div>}
      <p>Demo receipt · Thank you for shopping with us!</p>
    </article>
    {children}
    <footer className={styles.actions}>
      <button onClick={() => window.print()}><DashboardIcon name="receipt" />Print receipt <kbd>F9</kbd></button>
      <button className={styles.primary} onClick={close}>{closeLabel}</button>
    </footer>
  </>;
}
