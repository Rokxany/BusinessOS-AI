"use client";

import { useState } from "react";
import { actors } from "@/lib/mock-data/procurement-data";
import { addSupplier, paidOn, setSupplierLink, useProcurement } from "@/lib/procurement-store";
import { DashboardIcon } from "../../dashboard-icons";
import { EmptyState, formatPKR, KpiStrip, moduleStyles as s, PageHeader, StatusBadge, ToggleSwitch } from "../../_components/module-ui";
import { Drawer } from "../../_components/procurement/shared";
import p from "../../_components/procurement/procurement.module.css";

const emptyForm = { name: "", email: "", phone: "" };

export default function OwnerSuppliersPage() {
  const actor = actors.owner;
  const state = useProcurement();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const links = state.brandSuppliers.filter((l) => l.brand_id === actor.brand_id);
  const myOrders = state.orders.filter((o) => o.brand_id === actor.brand_id);
  const owed = (supplierId: string) =>
    state.invoices
      .filter((i) => myOrders.some((o) => o.id === i.purchase_order_id && o.supplier_id === supplierId))
      .reduce((sum, i) => sum + i.amount - paidOn(state, i.id), 0);
  const query = search.trim().toLowerCase();
  const rows = state.suppliers.filter((x) => `${x.name} ${x.email ?? ""} ${x.phone ?? ""}`.toLowerCase().includes(query));
  const activeCount = links.filter((l) => l.active).length;
  const totalOwed = state.suppliers.reduce((sum, x) => sum + owed(x.id), 0);

  function save(event: React.FormEvent) {
    event.preventDefault();
    const result = addSupplier(actor, form);
    if (!result.ok) return setError(result.error);
    setToast(`${form.name.trim()} added and linked to your business.`);
    setForm(emptyForm);
    setError(null);
    setOpen(false);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Procurement"
        title="Suppliers"
        subtitle="Your supplier directory. Only linked, active suppliers can receive purchase orders."
        actions={
          <button type="button" className={s.primaryBtn} onClick={() => { setError(null); setOpen(true); }}>
            <DashboardIcon name="supplier" /> Add supplier
          </button>
        }
      />
      {toast ? <div className={s.toast} role="status">{toast}</div> : null}
      <KpiStrip
        items={[
          { label: "In directory", value: String(state.suppliers.length), helper: "All suppliers", icon: "supplier" },
          { label: "Active links", value: String(activeCount), helper: "Can receive orders", icon: "check", tone: "green" },
          { label: "Open orders", value: String(myOrders.filter((o) => !["draft", "received", "rejected", "cancelled"].includes(o.status)).length), helper: "Not yet received", icon: "truck", tone: "blue" },
          { label: "Outstanding", value: formatPKR(totalOwed), helper: "Due to suppliers", icon: "alert", tone: "amber" },
        ]}
      />
      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <label className={s.searchInputWrap}>
              <DashboardIcon name="search" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or phone..." aria-label="Search suppliers" />
            </label>
          </div>
          <span className={s.fieldHint}>{rows.length} suppliers</span>
        </div>
        {rows.length === 0 ? (
          <EmptyState title="No suppliers found" description="Clear the search or add a new supplier." />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr><th>Supplier</th><th>Portal access</th><th>Orders</th><th>Outstanding</th><th>Link</th><th>Active</th></tr>
              </thead>
              <tbody>
                {rows.map((x) => {
                  const link = links.find((l) => l.supplier_id === x.id);
                  const hasLogin = state.supplierUsers.some((u) => u.supplier_id === x.id);
                  return (
                    <tr key={x.id}>
                      <td><div className={s.primaryCell}><strong>{x.name}</strong><small>{[x.email, x.phone].filter(Boolean).join(" · ") || "No contact details"}</small></div></td>
                      <td><StatusBadge label={hasLogin ? "Has account" : "No account"} tone={hasLogin ? "blue" : "gray"} /></td>
                      <td>{myOrders.filter((o) => o.supplier_id === x.id).length}</td>
                      <td className={s.mono}>{formatPKR(owed(x.id))}</td>
                      <td><StatusBadge label={link ? (link.active ? "Linked" : "Inactive") : "Not linked"} tone={link?.active ? "green" : "gray"} /></td>
                      <td>
                        <ToggleSwitch checked={Boolean(link?.active)} onChange={(next) => setSupplierLink(actor, x.id, next)} ariaLabel={`Link ${x.name}`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Drawer open={open} title="Add supplier" subtitle="The supplier is linked to your business straight away." onClose={() => setOpen(false)}>
        <form className={s.pageStack} onSubmit={save}>
          {(["name", "email", "phone"] as const).map((key) => (
            <div className={s.field} key={key}>
              <label htmlFor={`sup-${key}`}>{key === "name" ? "Company name" : key === "email" ? "Email" : "Phone"}</label>
              <input
                id={`sup-${key}`}
                type={key === "email" ? "email" : "text"}
                required={key === "name"}
                className={s.textInput}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
          {error ? <div className={p.error} role="alert">{error}</div> : null}
          <button type="submit" className={s.primaryBtn}>Add supplier</button>
        </form>
      </Drawer>
    </div>
  );
}
