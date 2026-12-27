"use client";

import { useMemo, useState } from "react";
import type { Brand, BrandStatus } from "@/lib/types";
import { initialAdminBranches, initialAdminBrands } from "@/lib/mock-data/admin-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  SlideOver,
  StatusBadge,
  ToggleSwitch,
} from "../../_components/module-ui";

export default function AdminBusinessesPage() {
  const [brands, setBrands] = useState<Brand[]>(initialAdminBrands);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BrandStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => brands.find((b) => b.id === selectedId) ?? null,
    [brands, selectedId]
  );

  const branchCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const br of initialAdminBranches) {
      map[br.brand_id] = (map[br.brand_id] ?? 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return brands.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return b.name.toLowerCase().includes(q) || b.id.toLowerCase().includes(q);
    });
  }, [brands, search, statusFilter]);

  function toggleChannel(id: string, field: "marketplace_enabled" | "procurement_enabled", next: boolean) {
    setBrands((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: next } : b))
    );
  }

  function updateStatus(id: string, status: BrandStatus) {
    setBrands((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              marketplace_enabled: status === "approved" ? b.marketplace_enabled : false,
              procurement_enabled: status === "approved" ? b.procurement_enabled : false,
            }
          : b
      )
    );
  }

  const approvedCount = brands.filter((b) => b.status === "approved").length;
  const marketplaceCount = brands.filter((b) => b.marketplace_enabled).length;
  const procurementCount = brands.filter((b) => b.procurement_enabled).length;

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Tenants"
        title="Registered Businesses"
        subtitle="Manage tenant brands and control Marketplace and B2B Procurement feature flags across the platform."
      />

      <KpiStrip
        items={[
          { label: "Total brands", value: String(brands.length), helper: "All tenant records", icon: "store" },
          { label: "Approved brands", value: String(approvedCount), helper: "Active on platform", icon: "check", tone: "green" },
          { label: "Marketplace enabled", value: String(marketplaceCount), helper: "Visible to customers", icon: "cart", tone: "blue" },
          { label: "Procurement enabled", value: String(procurementCount), helper: "B2B PO workflows active", icon: "supplier", tone: "purple" },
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
                placeholder="Search brand name or ID..."
                aria-label="Search businesses"
              />
            </label>
            <select
              className={s.selectInput}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | BrandStatus)}
              aria-label="Filter by brand status"
            >
              <option value="all">All statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} brands</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No businesses found"
            description="Adjust your search or status filter to view registered brands."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Brand</th>
                  <th>Status</th>
                  <th>Branches</th>
                  <th>Marketplace</th>
                  <th>Procurement</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((brand) => {
                  const isApproved = brand.status === "approved";
                  return (
                    <tr key={brand.id}>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{brand.name}</strong>
                          <small>{brand.id}</small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge
                          label={brand.status.charAt(0).toUpperCase() + brand.status.slice(1)}
                          tone={
                            brand.status === "approved"
                              ? "green"
                              : brand.status === "rejected"
                                ? "red"
                                : "amber"
                          }
                        />
                      </td>
                      <td className={s.mono}>{branchCounts[brand.id] ?? 0}</td>
                      <td>
                        <ToggleSwitch
                          checked={brand.marketplace_enabled}
                          disabled={!isApproved}
                          onChange={(next) => toggleChannel(brand.id, "marketplace_enabled", next)}
                          ariaLabel={`Toggle marketplace for ${brand.name}`}
                        />
                      </td>
                      <td>
                        <ToggleSwitch
                          checked={brand.procurement_enabled}
                          disabled={!isApproved}
                          onChange={(next) => toggleChannel(brand.id, "procurement_enabled", next)}
                          ariaLabel={`Toggle procurement for ${brand.name}`}
                        />
                      </td>
                      <td>
                        <button type="button" className={s.ghostBtn} onClick={() => setSelectedId(brand.id)}>
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SlideOver
        open={Boolean(selected)}
        title={selected?.name ?? ""}
        subtitle={selected ? `Brand ID: ${selected.id}` : undefined}
        onClose={() => setSelectedId(null)}
        footer={
          <button type="button" className={s.secondaryBtn} onClick={() => setSelectedId(null)}>
            Done
          </button>
        }
      >
        {selected ? (
          <>
            <div className={s.field}>
              <label htmlFor="brand-status">Approval Status</label>
              <select
                id="brand-status"
                className={s.selectInput}
                value={selected.status}
                onChange={(e) => updateStatus(selected.id, e.target.value as BrandStatus)}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <span className={s.fieldHint}>
                Only approved brands can enable Marketplace or B2B Procurement channels.
              </span>
            </div>

            <div className={s.infoList}>
              <div className={s.infoRow}>
                <span>Marketplace channel</span>
                <ToggleSwitch
                  checked={selected.marketplace_enabled}
                  disabled={selected.status !== "approved"}
                  onChange={(next) => toggleChannel(selected.id, "marketplace_enabled", next)}
                  ariaLabel="Toggle marketplace"
                />
              </div>
              <div className={s.infoRow}>
                <span>Procurement channel</span>
                <ToggleSwitch
                  checked={selected.procurement_enabled}
                  disabled={selected.status !== "approved"}
                  onChange={(next) => toggleChannel(selected.id, "procurement_enabled", next)}
                  ariaLabel="Toggle procurement"
                />
              </div>
              <div className={s.infoRow}>
                <span>Linked Branches</span>
                <strong>{branchCounts[selected.id] ?? 0}</strong>
              </div>
            </div>
          </>
        ) : null}
      </SlideOver>
    </div>
  );
}
