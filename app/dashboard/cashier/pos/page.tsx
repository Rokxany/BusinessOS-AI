"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SalePaymentMethod } from "@/lib/types";
import { DashboardIcon } from "../../dashboard-icons";
import { ReturnBill } from "./return-bill";
import { Modal, Payment, Receipt } from "./checkout";
import {
  categories, completeSale, emptyBill, initialRegister, money, products, readRegister,
  save, subscribe, totals, type Bill, type Product,
} from "./mock-data";
import styles from "./pos.module.css";

type Panel = "return" | "receipt" | "held" | "clear" | null;

export default function CashierPOS() {
  const register = useSyncExternalStore(subscribe, readRegister, () => initialRegister);
  const { bill, stock, held, sales } = register;
  const { lines, count, subtotal, discount, total, invalid, tax } = totals(bill);
  const lastSale = sales.at(-1);
  const [category, setCategory] = useState(categories[0]);
  const [lastItem, setLastItem] = useState("");
  const [lookup, setLookup] = useState(false);
  const checkout = useRef<HTMLElement>(null);
  const tender = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState("");
  const [showBill, setShowBill] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const entries = useRef<HTMLDivElement>(null);
  const term = query.trim().toLowerCase();
  const filtered = products.filter(item => term
    ? [item.name, item.sku, item.barcode, item.unit].join(" ").toLowerCase().includes(term)
    : category === categories[0] || item.category === category);
  const shortage = lines.find(({ item, qty }) => stock[item.id] < qty);
  const canPay = count > 0 && !invalid && !shortage;
  const orderedLines = [...lines].sort((a, b) => Number(b.item.id === lastItem) - Number(a.item.id === lastItem));
  const sampleAvailable = stock.rice >= 1 && stock.oil >= 2 && stock.cola >= 1;

  function updateBill(next: Bill) {
    setMessage("");
    save({ ...register, bill: next }, register);
  }

  function changeQuantity(item: Product, qty: number) {
    if (qty > stock[item.id]) {
      setMessage("Only " + stock[item.id] + " available for " + item.name + ".");
      return;
    }
    const quantities = { ...bill.quantities };
    if (qty > 0) quantities[item.id] = qty;
    else delete quantities[item.id];
    updateBill(Object.keys(quantities).length ? { ...bill, quantities } : emptyBill);
  }

  const focusScanner = useCallback(() => {
    setShowBill(false);
    requestAnimationFrame(() => {
      if (search.current && search.current.getBoundingClientRect().top < 0) {
        search.current.scrollIntoView({ block: "center" });
      }
      search.current?.focus({ preventScroll: true });
      search.current?.select();
    });
  }, [setShowBill]);

  const resetSearch = useCallback(() => {
    setQuery("");
    setLookup(false);
    setCategory(categories[0]);
    setMessage("");
    setLastItem("");
    focusScanner();
  }, [focusScanner]);

  function add(item: Product) {
    resetSearch();
    changeQuantity(item, (bill.quantities[item.id] || 0) + 1);
    setLastItem(item.id);
    entries.current?.scrollTo({ top: 0 });
  }

  function scan(value: string) {
    const code = value.trim().toLowerCase();
    if (!code) return;
    const match = products.find(item => item.barcode === code || item.sku.toLowerCase() === code || item.name.toLowerCase() === code);
    if (match) add(match);
    else if (/^\d+$/.test(code)) {
      resetSearch();
      setMessage("Unknown barcode: " + code + ". Check the label and scan again.");
    } else if (filtered.length === 1) add(filtered[0]);
    else search.current?.select();
  }

  function hold() {
    const time = new Date().toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" });
    save({ ...register, bill: emptyBill, held: [...held, { time, bill }] }, register);
    resetSearch();
    setMessage("Bill held. Open Held bills to resume it.");
  }

  function resume(index: number) {
    const remaining = held.filter((_, i) => i !== index);
    if (count) remaining.push({ bill, time: new Date().toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" }) });
    save({ ...register, bill: held[index].bill, held: remaining }, register);
    setPanel(null);
    setMessage("");
    resetSearch();
  }

  function pay(method: SalePaymentMethod, received: number) {
    if (readRegister() !== register) return;
    const next = completeSale(register, method, received);
    if (next === register) return;
    if (!save(next, register)) {
      setMessage("The register changed. Check the current bill before completing the sale.");
      return;
    }
    resetSearch();
    setPanel("receipt");
  }

  useEffect(() => {
    if (showBill && checkout.current?.offsetParent) {
      checkout.current.scrollIntoView({ block: "start" });
    }
    if (!panel && !showBill && window.matchMedia("(pointer: fine)").matches) {
      search.current?.focus({ preventScroll: true });
    }
  }, [panel, showBill]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!panel && search.current?.offsetWidth && /^[0-9]$/.test(event.key) &&
        !(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)) {
        search.current?.focus();
        search.current?.select();
        return;
      }
      if (!["F2", "F4", "F8", "F9"].includes(event.key)) return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.key === "F9" && lastSale && (!panel || panel === "receipt")) {
        if (panel === "receipt") window.print();
        else setPanel("receipt");
        return;
      }
      if (panel) return;
      if (event.key === "F2") {
        if (count) setPanel("clear");
        else resetSearch();
      }
      if (event.key === "F4") focusScanner();
      if (event.key === "F8" && canPay && !query.trim()) {
        if (!tender.current?.offsetWidth) setShowBill(true);
        requestAnimationFrame(() => {
          const input = tender.current?.querySelector("input");
          if (input && !input.value) input.focus();
          else tender.current?.requestSubmit();
        });
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [canPay, count, lastSale, panel, showBill, query, focusScanner, resetSearch]);

  return (
    <div className={styles.pos} data-bill={showBill}>
      <header className={styles.toolbar}>
        <div className={styles.heading}><h1>POS Billing</h1><span>Shift active</span></div>
        <div className={styles.actions}>
          <button onClick={() => setPanel("return")}><DashboardIcon name="branches" />Return items</button>
          <button onClick={() => setPanel("held")}><DashboardIcon name="clock" />Held bills ({held.length})</button>
          <button onClick={() => count ? setPanel("clear") : resetSearch()}>＋ New bill <kbd>F2</kbd></button>
        </div>
      </header>
      <div className={styles.layout}>
        <section className={styles.catalog} aria-label="Register">
          <form className={styles.search} onSubmit={event => {
            event.preventDefault();
            scan(search.current?.value ?? "");
          }}>
            <svg viewBox="0 0 32 24" width="34" height="26" fill="currentColor" aria-hidden="true">
              <path d="M1 3h2v18H1zM5 3h1v16H5zM8 3h3v16H8zM13 3h1v18h-1zM16 3h2v18h-2zM20 3h3v16h-3zM25 3h1v16h-1zM28 3h3v18h-3z" />
            </svg>
            <input aria-label="Product search" ref={search} type="search" autoComplete="off" value={query}
              onChange={event => { setQuery(event.target.value); setMessage(""); }}
              onKeyDown={event => {
                if (event.key === "Escape") resetSearch();
              }}
              placeholder="Scan barcode or type SKU" />
            <kbd>F4</kbd>
            <button type="button" aria-pressed={lookup} onClick={() => {
              if (lookup || term) resetSearch();
              else { setLookup(true); search.current?.focus(); }
            }}>
              <DashboardIcon name={lookup || term ? "receipt" : "search"} />
              {lookup || term ? "Bill" : "Lookup"}
            </button>
          </form>
          {message && <p role="status" className={styles.notice}>{message}</p>}
          {lookup || (term && !/^\d+$/.test(term)) ? <>
          <div className={styles.categories} aria-label="Product categories">
            {categories.map((name, index) => (
              <button key={name} aria-pressed={term ? index === 0 : name === category}
                onClick={() => { setCategory(name); setQuery(""); setMessage(""); }}>
                {index === 0 && <DashboardIcon name="dashboard" />}{name}
              </button>
            ))}
          </div>
          {!filtered.length && <div className={styles.empty}>
            <DashboardIcon name="search" /><h3>No matching products</h3>
            <button onClick={resetSearch}>Clear search</button>
          </div>}
          <div className={styles.grid}>
            {filtered.map((item, index) => {
              const available = stock[item.id];
              const qty = bill.quantities[item.id] || 0;
              return <button key={item.id} className={styles.product} data-selected={qty > 0}
                disabled={qty >= available} aria-label={"Add " + item.name + " " + item.unit}
                title={item.sku + " · " + item.barcode} onClick={() => add(item)}>
                <span className={styles.photo}>
                  <Image src={item.image_url} alt="" fill sizes="160px" loading={index < 4 ? "eager" : "lazy"} />
                  {qty > 0 && <b>{qty} in bill</b>}
                </span>
                <strong>{item.name}</strong>
                <span className={styles.meta}>{item.unit}<span data-low={available <= 5}>{available ? available + " left" : "Sold out"}</span></span>
                <span className={styles.price}>
                  {money(item.base_price)}
                  <span>{qty >= available ? "Max" : <>+<span className={styles.addLabel}> Add</span></>}</span>
                </span>
              </button>;
            })}
          </div>
          </> : <>
            <section className={styles.ticket} aria-label="Current bill">
              <header className={styles.row}>
                <DashboardIcon name="cart" /><h2>Current bill</h2>
                <span>{count} {count === 1 ? "item" : "items"}</span>
                <button disabled={!count} onClick={() => setPanel("clear")}>Clear all</button>
              </header>
              <div className={styles.columns}>
                <span>Item / Barcode</span><span>Unit price</span><span>Qty</span><span>Amount</span>
              </div>
              <div className={styles.entries} ref={entries}>
                {!count && <div className={styles.empty}>
                  <DashboardIcon name="scan" />
                  <h3>Ready to scan</h3>
                  <p>Scan a barcode or choose a quick item below.</p>
                  <small>Try {products[2].barcode} and press Enter.</small>
                  {sampleAvailable && <button onClick={() => {
                    updateBill({ ...emptyBill, quantities: { rice: 1, oil: 2, cola: 1 } });
                    focusScanner();
                  }}>Load sample bill</button>}
                </div>}
                {orderedLines.map(({ item, qty, total }) => (
                  <div key={item.id} className={styles.entry} data-latest={lastItem === item.id}>
                    <div>
                      <Image src={item.image_url} alt="" width={42} height={48} />
                      <span><strong>{item.name}</strong> · {item.unit}<small>{item.barcode}</small></span>
                    </div>
                    <span>{money(item.base_price)}</span>
                    <div className={styles.stepper}>
                      <button aria-label={"Decrease " + item.name} onClick={() => changeQuantity(item, qty - 1)}>−</button>
                      <b>{qty}</b>
                      <button aria-label={"Increase " + item.name} disabled={qty >= stock[item.id]} onClick={() => changeQuantity(item, qty + 1)}>+</button>
                    </div>
                    <strong>{money(total)}</strong>
                    <button aria-label={"Remove " + item.name} onClick={() => changeQuantity(item, 0)}>×</button>
                  </div>
                ))}
              </div>
            </section>
            <div className={styles.quickHeading}><h2>Quick items</h2>
              <button onClick={() => setLookup(true)}>All products <DashboardIcon name="arrow" /></button>
            </div>
            <div className={styles.quick}>
              {products.map(item => <button key={item.id} disabled={(bill.quantities[item.id] || 0) >= stock[item.id]}
                aria-label={"Add " + item.name + " " + item.unit} title={item.sku + " · " + item.barcode} onClick={() => add(item)}>
                <Image src={item.image_url} alt="" width={44} height={56} />
                <span>{item.name}<small>{stock[item.id] ? money(item.base_price) : "Sold out"}</small></span>
              </button>)}
            </div>
          </>}
        </section>
        <section className={styles.bill} aria-label="Checkout" ref={checkout}>
          <div className={styles.display}>
            <div className={styles.row}>Total due <span>{count} {count === 1 ? "item" : "items"}</span></div>
            <strong aria-live="polite">{money(total)}</strong>
          </div>
          <div className={styles.summary}>
            {shortage && <p role="alert">Only {stock[shortage.item.id]} left for {shortage.item.name}. Reduce the quantity to pay.</p>}
            <div className={styles.row}>Subtotal <strong>{money(subtotal)}</strong></div>
            <div className={styles.row}>Discount
              <div className={styles.discount}>
                <select disabled={!count} aria-label="Discount type" value={bill.mode}
                  onChange={event => updateBill({ ...bill, mode: event.target.value as Bill["mode"], discount: "" })}>
                  <option>%</option><option>Rs.</option>
                </select>
                <input disabled={!count} aria-label="Discount" inputMode="decimal" placeholder="0" value={bill.discount}
                  aria-invalid={invalid} onChange={event => {
                    if (/^\d{0,9}(\.\d{0,2})?$/.test(event.target.value)) updateBill({ ...bill, discount: event.target.value });
                  }} />
              </div>
              <strong>− {money(discount)}</strong>
            </div>
            {invalid && <p role="alert">Discount can’t exceed {bill.mode === "%" ? "100%" : money(subtotal)}.</p>}
            <div className={styles.row}>Tax (0%) <strong>{money(tax)}</strong></div>
            <Payment key={JSON.stringify(bill)} formRef={tender} enabled={Boolean(canPay)} total={total} submit={pay} />
            <div className={styles.actions}>
              <button disabled={!count || invalid} onClick={hold}><DashboardIcon name="clock" />Hold bill</button>
              <button disabled={!lastSale} onClick={() => setPanel("receipt")}><DashboardIcon name="receipt" />Last receipt <kbd>F9</kbd></button>
            </div>
          </div>
        </section>
      </div>
      <button className={styles.mobile} onClick={() => {
        if (showBill) focusScanner();
        else setShowBill(true);
      }}>
        <DashboardIcon name={showBill ? "box" : "cart"} />{showBill ? "Back to register" : "Checkout (" + count + ")"}
        <strong>{money(total)}</strong>
      </button>
      {panel === "return" && <ReturnBill close={() => setPanel(null)} />}
      {panel === "receipt" && lastSale && <Modal title="Sales receipt" close={() => setPanel(null)}>
        <Receipt sale={lastSale} close={() => setPanel(null)} />
      </Modal>}
      {panel === "clear" && <Modal title="Clear current bill?" close={() => setPanel(null)}>
        <div className={styles.form}>
          <p>This removes all items and the discount. You can hold the bill to resume it later.</p>
          <div className={styles.actions}>
            <button onClick={() => setPanel(null)}>Keep bill</button>
            <button className={styles.primary} onClick={() => { updateBill(emptyBill); resetSearch(); setPanel(null); }}>Clear bill</button>
          </div>
        </div>
      </Modal>}
      {panel === "held" && <Modal title="Held bills" close={() => setPanel(null)}>
        <div className={styles.form}>
          {!held.length ? <p>No bills on hold at this register.</p> : count > 0 && <p>Resuming a bill will hold your current bill.</p>}
          {held.map((entry, index) => {
            const summary = totals(entry.bill);
            return <div key={index} className={styles.row}>
              <span><strong>{money(summary.total)} · {entry.time}</strong><small>{summary.lines.map(({ item, qty }) => qty + " × " + item.name).join(", ")}</small></span>
              <button onClick={() => resume(index)}>Resume</button>
            </div>;
          })}
        </div>
      </Modal>}
    </div>
  );
}
