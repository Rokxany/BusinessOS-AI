"use client";

import { useMemo, useState } from "react";
import type { BranchType } from "@/lib/types";
import {
  initialOwnerBranches,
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
} from "../../_components/module-ui";

type OwnerBranchRow = (typeof initialOwnerBranches)[number];

export default function OwnerBranchesPage() {
  const [branches, setBranches] = useState<OwnerBranchRow[]>(initialOwnerBranches);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | BranchType>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<OwnerBranchRow | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [type, setType] = useState<BranchType>("retail");
  const [lat, setLat] = useState("24.8100");
  const [lng, setLng] = useState("67.0500");
  const [managerName, setManagerName] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return branches.filter((b) => {
      if (typeFilter !== "all" && b.type !== typeFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        (b.address ?? "").toLowerCase().includes(q) ||
        b.managerName.toLowerCase().includes(q)
      );
    });
  }, [branches, search, typeFilter]);

  function openCreate() {
    setEditing(null);
    setName("");
    setAddress("");
    setType("retail");
    setLat("24.8100");
    setLng("67.0500");
    setManagerName("");
    setDrawerOpen(true);
  }

  function openEdit(branch: OwnerBranchRow) {
    setEditing(branch);
    setName(branch.name);
    setAddress(branch.address ?? "");
    setType(branch.type);
    setLat(branch.lat != null ? String(branch.lat) : "");
    setLng(branch.lng != null ? String(branch.lng) : "");
    setManagerName(branch.managerName);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const parsedLat = lat ? Number(lat) : null;
    const parsedLng = lng ? Number(lng) : null;

    if (editing) {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === editing.id
            ? {
                ...b,
                name: name.trim(),
                address: address.trim() || null,
                type,
                lat: Number.isFinite(parsedLat) ? parsedLat : null,
                lng: Number.isFinite(parsedLng) ? parsedLng : null,
                managerName: managerName.trim() || "Unassigned",
              }
            : b
        )
      );
      setToast(`Updated branch "${name.trim()}".`);
    } else {
      const next: OwnerBranchRow = {
        id: `br-${Date.now()}`,
        brand_id: OWNER_BRAND_ID,
        name: name.trim(),
        address: address.trim() || null,
        type,
        lat: Number.isFinite(parsedLat) ? parsedLat : null,
        lng: Number.isFinite(parsedLng) ? parsedLng : null,
        managerName: managerName.trim() || "Unassigned",
        staffCount: 1,
        monthlySales: 0,
      };
      setBranches((prev) => [...prev, next]);
      setToast(`Added new ${type} branch "${next.name}".`);
    }
    setDrawerOpen(false);
  }

  const retailCount = branches.filter((b) => b.type === "retail").length;
  const warehouseCount = branches.filter((b) => b.type === "warehouse").length;
  const totalStaff = branches.reduce((acc, b) => acc + b.staffCount, 0);

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Locations`}
        title="Multi-Branch Management"
        subtitle="Manage retail outlets and central warehouses, location coordinates for marketplace delivery, and branch leadership."
        actions={
          <button type="button" className={s.primaryBtn} onClick={openCreate}>
            <DashboardIcon name="branches" /> Add Branch
          </button>
        }
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Total locations", value: String(branches.length), helper: "Active brand locations", icon: "branches" },
          { label: "Retail outlets", value: String(retailCount), helper: "POS & pickup enabled", icon: "store", tone: "green" },
          { label: "Warehouses", value: String(warehouseCount), helper: "Bulk stock storage", icon: "box", tone: "blue" },
          { label: "Assigned staff", value: String(totalStaff), helper: "Across all branches", icon: "users", tone: "purple" },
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
                placeholder="Search branch name, address or manager..."
                aria-label="Search branches"
              />
            </label>
            <select
              className={s.selectInput}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | BranchType)}
              aria-label="Filter by branch type"
            >
              <option value="all">All types</option>
              <option value="retail">Retail</option>
              <option value="warehouse">Warehouse</option>
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} locations</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No branches found"
            description="Try clearing your search or create a new branch location."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Type</th>
                  <th>Manager</th>
                  <th>Coordinates</th>
                  <th>Staff</th>
                  <th>Monthly Sales</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((branch) => (
                  <tr key={branch.id}>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{branch.name}</strong>
                        <small>{branch.address ?? "No address set"}</small>
                      </div>
                    </td>
                    <td>
                      <StatusBadge
                        label={branch.type === "retail" ? "Retail" : "Warehouse"}
                        tone={branch.type === "retail" ? "purple" : "blue"}
                      />
                    </td>
                    <td>{branch.managerName}</td>
                    <td className={s.fieldHint}>
                      {branch.lat != null && branch.lng != null
                        ? `${branch.lat.toFixed(4)}, ${branch.lng.toFixed(4)}`
                        : "—"}
                    </td>
                    <td className={s.mono}>{branch.staffCount}</td>
                    <td className={s.mono}>{formatPKR(branch.monthlySales)}</td>
                    <td>
                      <button type="button" className={s.ghostBtn} onClick={() => openEdit(branch)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SlideOver
        open={drawerOpen}
        title={editing ? "Edit Branch" : "Add New Branch"}
        subtitle="Retail branches support POS and pickup; warehouses hold bulk procurement stock."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className={s.secondaryBtn} onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="branch-form" className={s.primaryBtn}>
              {editing ? "Save Changes" : "Create Branch"}
            </button>
          </>
        }
      >
        <form id="branch-form" onSubmit={handleSave} className={s.formGrid}>
          <div className={`${s.field} ${s.fieldFull}`}>
            <label htmlFor="br-name">Branch Name</label>
            <input
              id="br-name"
              required
              className={s.textInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gulshan-e-Iqbal Outlet"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="br-type">Location Type</label>
            <select
              id="br-type"
              className={s.selectInput}
              value={type}
              onChange={(e) => setType(e.target.value as BranchType)}
            >
              <option value="retail">Retail</option>
              <option value="warehouse">Warehouse</option>
            </select>
          </div>

          <div className={s.field}>
            <label htmlFor="br-manager">Branch Manager</label>
            <input
              id="br-manager"
              className={s.textInput}
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="e.g. Sana Malik"
            />
          </div>

          <div className={`${s.field} ${s.fieldFull}`}>
            <label htmlFor="br-address">Street Address</label>
            <textarea
              id="br-address"
              className={s.textareaInput}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full branch address for receipts and marketplace pickup"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="br-lat">Latitude (-90 to 90)</label>
            <input
              id="br-lat"
              type="number"
              step="0.0001"
              min={-90}
              max={90}
              className={s.textInput}
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
          </div>

          <div className={s.field}>
            <label htmlFor="br-lng">Longitude (-180 to 180)</label>
            <input
              id="br-lng"
              type="number"
              step="0.0001"
              min={-180}
              max={180}
              className={s.textInput}
              value={lng}
              onChange={(e) => setLng(e.target.value)}
            />
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
