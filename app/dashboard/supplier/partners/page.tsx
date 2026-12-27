"use client";

import { actors, brandNames } from "@/lib/mock-data/procurement-data";
import { supplierIdOf, useProcurement } from "@/lib/procurement-store";
import { EmptyState, moduleStyles as s, PageHeader, StatusBadge } from "../../_components/module-ui";
import { day } from "../../_components/procurement/shared";

export default function SupplierPartnersPage() {
  const state = useProcurement();
  const supplierId = supplierIdOf(state, actors.supplier);
  const links = state.brandSuppliers.filter((l) => l.supplier_id === supplierId);

  return (
    <div className={s.pageStack}>
      <PageHeader eyebrow="Supplier portal" title="Retail Partners" subtitle="Businesses that have linked your company as a supplier." />
      <section className={s.card}>
        {links.length === 0 ? (
          <EmptyState title="No partners yet" description="Retailers appear here once they link your company." />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>Retailer</th><th>Orders sent</th><th>Open</th><th>Last order</th><th>Link</th></tr></thead>
              <tbody>
                {links.map((l) => {
                  const orders = state.orders.filter(
                    (o) => o.brand_id === l.brand_id && o.supplier_id === supplierId &&
                      state.history.some((h) => h.purchase_order_id === o.id && h.status === "requested"),
                  );
                  const last = orders.map((o) => o.created_at).sort().at(-1);
                  return (
                    <tr key={l.brand_id}>
                      <td><div className={s.primaryCell}><strong>{brandNames[l.brand_id]}</strong></div></td>
                      <td>{orders.length}</td>
                      <td>{orders.filter((o) => ["requested", "accepted", "processing", "dispatched"].includes(o.status)).length}</td>
                      <td>{day(last)}</td>
                      <td><StatusBadge label={l.active ? "Active" : "Inactive"} tone={l.active ? "green" : "gray"} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
