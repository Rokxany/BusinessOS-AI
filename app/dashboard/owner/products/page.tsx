"use client";

import { useMemo, useState } from "react";
import type { Item } from "@/lib/types";
import { initialAdminCategories } from "@/lib/mock-data/admin-data";
import {
  initialOwnerItems,
  OWNER_BRAND_ID,
  OWNER_BRAND_NAME,
} from "@/lib/mock-data/owner-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  formatPKR,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  SlideOver,
  StatusBadge,
  ToggleSwitch,
} from "../../_components/module-ui";

export default function OwnerProductsPage() {
  const [items, setItems] = useState<Item[]>(initialOwnerItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "marketplace" | "inactive">("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [categoryId, setCategoryId] = useState("cat-1-1");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [unit, setUnit] = useState("piece");
  const [costPrice, setCostPrice] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [marketplaceVisible, setMarketplaceVisible] = useState(true);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of initialAdminCategories) map[c.id] = c.name;
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category_id !== categoryFilter) return false;
      if (visibilityFilter === "marketplace" && !item.marketplace_visible) return false;
      if (visibilityFilter === "inactive" && item.is_active) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        (item.barcode ?? "").toLowerCase().includes(q) ||
        (item.manufacturer ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, search, categoryFilter, visibilityFilter]);

  function openCreate() {
    setEditing(null);
    setSku("");
    setName("");
    setBarcode("");
    setCategoryId("cat-1-1");
    setManufacturer("");
    setModel("");
    setUnit("piece");
    setCostPrice("");
    setBasePrice("");
    setDescription("");
    setIsActive(true);
    setMarketplaceVisible(true);
    setDrawerOpen(true);
  }

  function openEdit(item: Item) {
    setEditing(item);
    setSku(item.sku);
    setName(item.name);
    setBarcode(item.barcode ?? "");
    setCategoryId(item.category_id ?? "");
    setManufacturer(item.manufacturer ?? "");
    setModel(item.model ?? "");
    setUnit(item.unit);
    setCostPrice(String(item.cost_price));
    setBasePrice(String(item.base_price));
    setDescription(item.description ?? "");
    setIsActive(item.is_active);
    setMarketplaceVisible(item.marketplace_visible);
    setDrawerOpen(true);
  }

  function toggleItemActive(id: string, next: boolean) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              is_active: next,
              // Matches SQL CHECK(NOT marketplace_visible OR is_active)
              marketplace_visible: next ? item.marketplace_visible : false,
              updated_at: new Date().toISOString(),
            }
          : item
      )
    );
  }

  function toggleMarketplace(id: string, next: boolean) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id && item.is_active
          ? { ...item, marketplace_visible: next, updated_at: new Date().toISOString() }
          : item
      )
    );
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) return;
    const cost = Math.max(0, Number(costPrice) || 0);
    const price = Math.max(0, Number(basePrice) || 0);
    const now = new Date().toISOString();

    if (editing) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editing.id
            ? {
                ...item,
                sku: sku.trim(),
                name: name.trim(),
                barcode: barcode.trim() || null,
                category_id: categoryId || null,
                manufacturer: manufacturer.trim() || null,
                model: model.trim() || null,
                unit: unit.trim() || "piece",
                cost_price: cost,
                base_price: price,
                description: description.trim() || null,
                is_active: isActive,
                marketplace_visible: isActive ? marketplaceVisible : false,
                updated_at: now,
              }
            : item
        )
      );
      setToast(`Updated product "${name.trim()}".`);
    } else {
      const nextItem: Item = {
        id: `item-${Date.now()}`,
        brand_id: OWNER_BRAND_ID,
        category_id: categoryId || null,
        sku: sku.trim(),
        name: name.trim(),
        barcode: barcode.trim() || null,
        description: description.trim() || null,
        manufacturer: manufacturer.trim() || null,
        model: model.trim() || null,
        unit: unit.trim() || "piece",
        cost_price: cost,
        base_price: price,
        attributes: {},
        is_active: isActive,
        marketplace_visible: isActive ? marketplaceVisible : false,
        created_at: now,
        updated_at: now,
      };
      setItems((prev) => [nextItem, ...prev]);
      setToast(`Added product "${nextItem.name}" (${nextItem.sku}).`);
    }
    setDrawerOpen(false);
  }

  const activeCount = items.filter((i) => i.is_active).length;
  const visibleCount = items.filter((i) => i.marketplace_visible).length;
  const avgMargin =
    items.length > 0
      ? Math.round(
          (items.reduce(
            (acc, i) => acc + (i.base_price > 0 ? ((i.base_price - i.cost_price) / i.base_price) * 100 : 0),
            0
          ) /
            items.length) *
            10
        ) / 10
      : 0;

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Catalog`}
        title="Products & Pricing"
        subtitle="Manage SKUs, barcodes, cost and retail prices, and marketplace visibility across your brand catalog."
        actions={
          <button type="button" className={s.primaryBtn} onClick={openCreate}>
            <DashboardIcon name="box" /> Add Product
          </button>
        }
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Total SKUs", value: String(items.length), helper: "Brand catalog items", icon: "box" },
          { label: "Active products", value: String(activeCount), helper: "Available for POS", icon: "check", tone: "green" },
          { label: "On marketplace", value: String(visibleCount), helper: "Live for B2C customers", icon: "cart", tone: "purple" },
          { label: "Avg gross margin", value: `${avgMargin}%`, helper: "Based on cost vs base price", icon: "trend", tone: "blue" },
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
                placeholder="Search SKU, product name, barcode or brand..."
                aria-label="Search products"
              />
            </label>
            <select
              className={s.selectInput}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {initialAdminCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              className={s.selectInput}
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as "all" | "marketplace" | "inactive")}
              aria-label="Filter by visibility"
            >
              <option value="all">All states</option>
              <option value="marketplace">Marketplace visible</option>
              <option value="inactive">Inactive only</option>
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} products</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No products match your filters"
            description="Try clearing search filters or add a new SKU to your catalog."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Product & SKU</th>
                  <th>Category</th>
                  <th>Cost</th>
                  <th>Base Price</th>
                  <th>Margin</th>
                  <th>Active</th>
                  <th>Marketplace</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const margin =
                    item.base_price > 0
                      ? Math.round(((item.base_price - item.cost_price) / item.base_price) * 100)
                      : 0;
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{item.name}</strong>
                          <small>
                            {item.sku}
                            {item.manufacturer ? ` · ${item.manufacturer}` : ""}
                            {item.model ? ` ${item.model}` : ""}
                          </small>
                        </div>
                      </td>
                      <td>{item.category_id ? categoryMap[item.category_id] ?? "—" : "—"}</td>
                      <td className={s.mono}>{formatPKR(item.cost_price)}</td>
                      <td className={s.mono}>{formatPKR(item.base_price)}</td>
                      <td>
                        <StatusBadge
                          label={`${margin}%`}
                          tone={margin >= 18 ? "green" : margin >= 10 ? "blue" : "amber"}
                        />
                      </td>
                      <td>
                        <ToggleSwitch
                          checked={item.is_active}
                          onChange={(next) => toggleItemActive(item.id, next)}
                          ariaLabel={`Toggle active status for ${item.name}`}
                        />
                      </td>
                      <td>
                        <ToggleSwitch
                          checked={item.marketplace_visible}
                          disabled={!item.is_active}
                          onChange={(next) => toggleMarketplace(item.id, next)}
                          ariaLabel={`Toggle marketplace visibility for ${item.name}`}
                        />
                      </td>
                      <td>
                        <button type="button" className={s.ghostBtn} onClick={() => openEdit(item)}>
                          Edit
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
        open={drawerOpen}
        title={editing ? `Edit ${editing.sku}` : "Add New Product"}
        subtitle="Inactive items are automatically hidden from the marketplace."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className={s.secondaryBtn} onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="product-form" className={s.primaryBtn}>
              {editing ? "Save Product" : "Create Product"}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSave} className={s.formGrid}>
          <div className={`${s.field} ${s.fieldFull}`}>
            <label htmlFor="p-name">Product Name</label>
            <input
              id="p-name"
              required
              className={s.textInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Inverter Split AC 1.5 Ton"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-sku">SKU (Unique per brand)</label>
            <input
              id="p-sku"
              required
              className={s.textInput}
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="AE-AC-15T"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-barcode">Barcode</label>
            <input
              id="p-barcode"
              className={s.textInput}
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="8964001122011"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-cat">Category</label>
            <select
              id="p-cat"
              className={s.selectInput}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {initialAdminCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className={s.field}>
            <label htmlFor="p-unit">Unit</label>
            <input
              id="p-unit"
              required
              className={s.textInput}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="piece / unit / box"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-mfg">Manufacturer</label>
            <input
              id="p-mfg"
              className={s.textInput}
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              placeholder="e.g. Haier"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-model">Model</label>
            <input
              id="p-model"
              className={s.textInput}
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. HSU-18HFM"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-cost">Cost Price (PKR)</label>
            <input
              id="p-cost"
              type="number"
              min={0}
              required
              className={s.textInput}
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label htmlFor="p-base">Base Selling Price (PKR)</label>
            <input
              id="p-base"
              type="number"
              min={0}
              required
              className={s.textInput}
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
            />
          </div>

          <div className={`${s.field} ${s.fieldFull}`}>
            <label htmlFor="p-desc">Description</label>
            <textarea
              id="p-desc"
              className={s.textareaInput}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short product description for catalog and marketplace..."
            />
          </div>

          <div className={`${s.infoList} ${s.fieldFull}`}>
            <div className={s.infoRow}>
              <span>Active in catalog</span>
              <ToggleSwitch
                checked={isActive}
                onChange={(next) => {
                  setIsActive(next);
                  if (!next) setMarketplaceVisible(false);
                }}
                ariaLabel="Toggle product active"
              />
            </div>
            <div className={s.infoRow}>
              <span>Visible on Marketplace</span>
              <ToggleSwitch
                checked={marketplaceVisible}
                disabled={!isActive}
                onChange={setMarketplaceVisible}
                ariaLabel="Toggle product marketplace visibility"
              />
            </div>
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
