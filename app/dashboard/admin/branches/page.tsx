"use client";

import { useMemo, useState } from "react";
import type { BranchType } from "@/lib/types";
import { initialAdminBranches, initialAdminBrands } from "@/lib/mock-data/admin-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  StatusBadge,
} from "../../_components/module-ui";

export default function AdminBranchesPage() {
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<"all" | BranchType>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialAdminBranches.filter((b) => {
      if (brandFilter !== "all" && b.brand_id !== brandFilter) return false;
      if (typeFilter !== "all" && b.type !== typeFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.brandName.toLowerCase().includes(q) ||
        (b.address ?? "").toLowerCase().includes(q)
      );
    });
  }, [search, brandFilter, typeFilter]);

  const retailCount = initialAdminBranches.filter((b) => b.type === "retail").length;
  const warehouseCount = initialAdminBranches.filter((b) => b.type === "warehouse").length;
  const totalStaff = initialAdminBranches.reduce((acc, b) => acc + b.staffCount, 0);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Network"
        title="Platform Branches"
        subtitle="Directory of all retail outlets and warehouses operating across approved BusinessOS brands."
      />

      <KpiStrip
        items={[
          { label: "Total branches", value: String(initialAdminBranches.length), helper: "Across all tenants", icon: "branches" },
          { label: "Retail outlets", value: String(retailCount), helper: "Customer-facing stores", icon: "store", tone: "green" },
          { label: "Warehouses", value: String(warehouseCount), helper: "Fulfillment hubs", icon: "box", tone: "blue" },
          { label: "Branch staff", value: String(totalStaff), helper: "Assigned operators", icon: "users", tone: "purple" },
        ]}
      />

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <label className={s.searchInputWrap}>
              <DashboardIcon name="search" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search branch, brand or address..."
                aria-label="Search platform branches"
              />
            </label>
            <select
              className={s.selectInput}
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label="Filter by brand"
            >
              <option value="all">All brands</option>
              {initialAdminBrands
                .filter((b) => b.status === "approved")
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </select>
            <select
              className={s.selectInput}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | BranchType)}
              aria-label="Filter by type"
            >
              <option value="all">All types</option>
              <option value="retail">Retail</option>
              <option value="warehouse">Warehouse</option>
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} branches</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No branches match your filters"
            description="Try selecting a different brand or clearing the search."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Branch & Address</th>
                  <th>Brand</th>
                  <th>Type</th>
                  <th>Coordinates</th>
                  <th>Staff</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((branch) => (
                  <tr key={branch.id}>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{branch.name}</strong>
                        <small>{branch.address ?? "—"}</small>
                      </div>
                    </td>
                    <td>{branch.brandName}</td>
                    <td>
                      <StatusBadge
                        label={branch.type === "retail" ? "Retail" : "Warehouse"}
                        tone={branch.type === "retail" ? "purple" : "blue"}
                      />
                    </td>
                    <td className={s.fieldHint}>
                      {branch.lat != null && branch.lng != null
                        ? `${branch.lat.toFixed(4)}, ${branch.lng.toFixed(4)}`
                        : "—"}
                    </td>
                    <td className={s.mono}>{branch.staffCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
