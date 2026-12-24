"use client";

import { useMemo, useState } from "react";
import {
  initialModerationItems,
  type MarketplaceModerationItem,
} from "@/lib/mock-data/admin-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  formatPKR,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  StatusBadge,
  ToggleSwitch,
} from "../../_components/module-ui";

export default function AdminMarketplaceModerationPage() {
  const [items, setItems] = useState<MarketplaceModerationItem[]>(initialModerationItems);
  const [statusFilter, setStatusFilter] = useState<"all" | "live" | "flagged" | "hidden">("all");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.itemName.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, search]);

  function toggleVisibility(id: string, next: boolean) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              marketplace_visible: next,
              status: next ? "live" : "hidden",
              flagReason: next ? undefined : item.flagReason,
            }
          : item
      )
    );
    setToast(next ? "Listing approved and restored to marketplace." : "Listing hidden from marketplace.");
  }

  const liveCount = items.filter((i) => i.status === "live").length;
  const flaggedCount = items.filter((i) => i.status === "flagged").length;
  const hiddenCount = items.filter((i) => i.status === "hidden").length;

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Moderation"
        title="Marketplace Listings"
        subtitle="Review flagged storefront products and control public marketplace visibility across connected retailers."
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Reviewed listings", value: String(items.length), helper: "Monitored catalog sample", icon: "cart" },
          { label: "Live listings", value: String(liveCount), helper: "Visible to shoppers", icon: "check", tone: "green" },
          { label: "Flagged items", value: String(flaggedCount), helper: "Requires moderation", icon: "alert", tone: "red" },
          { label: "Hidden listings", value: String(hiddenCount), helper: "Removed from storefront", icon: "shield", tone: "amber" },
        ]}
      />

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <div className={s.tabs} role="tablist" aria-label="Filter moderation status">
              {(["all", "flagged", "live", "hidden"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab}
                  className={`${s.tabBtn} ${statusFilter === tab ? s.tabBtnActive : ""}`}
                  onClick={() => setStatusFilter(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <label className={s.searchInputWrap}>
              <DashboardIcon name="search" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search item, SKU or brand..."
                aria-label="Search marketplace listings"
              />
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No listings match your filter"
            description="All items in this moderation queue are clear."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Price</th>
                  <th>Moderation Status</th>
                  <th>Visible</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{item.itemName}</strong>
                        <small>{item.sku} · {item.category}</small>
                      </div>
                    </td>
                    <td>{item.brandName}</td>
                    <td className={s.mono}>{formatPKR(item.price)}</td>
                    <td>
                      <div className={s.primaryCell}>
                        <StatusBadge
                          label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          tone={
                            item.status === "live"
                              ? "green"
                              : item.status === "flagged"
                                ? "red"
                                : "amber"
                          }
                        />
                        {item.flagReason ? <small>{item.flagReason}</small> : null}
                      </div>
                    </td>
                    <td>
                      <ToggleSwitch
                        checked={item.marketplace_visible}
                        onChange={(next) => toggleVisibility(item.id, next)}
                        ariaLabel={`Toggle marketplace visibility for ${item.itemName}`}
                      />
                    </td>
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
