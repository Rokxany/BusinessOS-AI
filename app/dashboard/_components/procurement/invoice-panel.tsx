"use client";

import { useState } from "react";
import type { Actor } from "@/lib/mock-data/procurement-data";
import { paidOn, recordInvoice, recordPayment, useProcurement } from "@/lib/procurement-store";
import { formatPKR, moduleStyles as s } from "../module-ui";
import { day } from "./shared";
import p from "./procurement.module.css";

/** Owner-only invoice and payments for one order. Give it key={orderId}. */
export function InvoicePanel({ actor, orderId }: { actor: Actor; orderId: string }) {
  const state = useProcurement();
  const order = state.orders.find((o) => o.id === orderId);
  const invoice = state.invoices.find((i) => i.purchase_order_id === orderId);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [payment, setPayment] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!order || (!invoice && order.status !== "delivered" && order.status !== "received")) return null;

  if (!invoice) {
    return (
      <>
        <h4 className={p.sectionTitle}>Record supplier invoice</h4>
        <div className={s.formGrid}>
          <div className={s.field}>
            <label htmlFor="inv-no">Invoice number</label>
            <input id="inv-no" className={s.textInput} value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
          </div>
          <div className={s.field}>
            <label htmlFor="inv-amount">Amount (Rs.)</label>
            <input id="inv-amount" type="number" min={0} className={s.textInput} value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className={s.field}>
            <label htmlFor="inv-due">Due date</label>
            <input id="inv-due" type="date" className={s.textInput} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>
        {error ? <div className={p.error} role="alert">{error}</div> : null}
        <button
          type="button"
          className={`${s.secondaryBtn} ${p.action}`}
          onClick={() => {
            const result = recordInvoice(actor, orderId, { invoiceNo, amount: Number(amount), dueDate });
            setError(result.ok ? null : result.error);
          }}
        >
          Save invoice
        </button>
      </>
    );
  }

  const paid = paidOn(state, invoice.id);
  const outstanding = invoice.amount - paid;

  return (
    <>
      <h4 className={p.sectionTitle}>Invoice {invoice.invoice_no}</h4>
      <div className={s.infoList}>
        <div className={s.infoRow}><span>Amount</span><strong>{formatPKR(invoice.amount)}</strong></div>
        <div className={s.infoRow}><span>Due</span><strong>{day(invoice.due_date)}</strong></div>
        {state.payments.filter((x) => x.invoice_id === invoice.id).map((x) => (
          <div className={s.infoRow} key={x.id}>
            <span>Paid {day(x.paid_at)}{x.reference ? ` · ${x.reference}` : ""}</span>
            <strong>{formatPKR(x.amount)}</strong>
          </div>
        ))}
        <div className={s.infoRow}><span>Outstanding</span><strong>{formatPKR(outstanding)}</strong></div>
      </div>
      {outstanding > 0 ? (
        <>
          <div className={s.formGrid}>
            <div className={s.field}>
              <label htmlFor="pay-amount">Payment (Rs.)</label>
              <input id="pay-amount" type="number" min={0} className={s.textInput} value={payment} onChange={(e) => setPayment(e.target.value)} />
            </div>
            <div className={s.field}>
              <label htmlFor="pay-ref">Reference</label>
              <input id="pay-ref" className={s.textInput} value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
          </div>
          <span className={s.fieldHint}>Payments are recorded here, not transferred, and cannot be edited.</span>
          {error ? <div className={p.error} role="alert">{error}</div> : null}
          <button
            type="button"
            className={`${s.secondaryBtn} ${p.action}`}
            onClick={() => {
              const result = recordPayment(actor, invoice.id, Number(payment), reference);
              setError(result.ok ? null : result.error);
              if (result.ok) {
                setPayment("");
                setReference("");
              }
            }}
          >
            Record payment
          </button>
        </>
      ) : null}
    </>
  );
}
