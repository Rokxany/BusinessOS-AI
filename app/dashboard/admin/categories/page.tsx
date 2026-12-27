"use client";

import { useMemo, useState } from "react";
import type { Category } from "@/lib/types";
import { initialAdminCategories } from "@/lib/mock-data/admin-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  SlideOver,
  StatusBadge,
} from "../../_components/module-ui";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(initialAdminCategories);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);

  const parentMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const c of categories) map[c.id] = c;
    return map;
  }, [categories]);

  const childCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of categories) {
      if (c.parent_id) map[c.parent_id] = (map[c.parent_id] ?? 0) + 1;
    }
    return map;
  }, [categories]);

  const topLevelCount = categories.filter((c) => !c.parent_id).length;
  const subCount = categories.length - topLevelCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => {
      if (!q) return true;
      const parentName = c.parent_id ? parentMap[c.parent_id]?.name ?? "" : "";
      return c.name.toLowerCase().includes(q) || parentName.toLowerCase().includes(q);
    });
  }, [categories, parentMap, search]);

  function openCreate() {
    setEditing(null);
    setName("");
    setParentId("");
    setDrawerOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setParentId(cat.parent_id ?? "");
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const normalizedParent = parentId || null;

    if (editing) {
      if (normalizedParent === editing.id) return;
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editing.id ? { ...c, name: trimmed, parent_id: normalizedParent } : c
        )
      );
      setToast(`Updated category "${trimmed}".`);
    } else {
      const next: Category = {
        id: `cat-${Date.now()}`,
        name: trimmed,
        parent_id: normalizedParent,
      };
      setCategories((prev) => [...prev, next]);
      setToast(`Created category "${trimmed}".`);
    }
    setDrawerOpen(false);
  }

  function handleDelete(cat: Category) {
    const hasChildren = (childCounts[cat.id] ?? 0) > 0;
    if (hasChildren) {
      setToast(`Reassign or remove subcategories under "${cat.name}" before deleting.`);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    setToast(`Deleted category "${cat.name}".`);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Taxonomy"
        title="Platform Categories"
        subtitle="Maintain the global category hierarchy used across retailer catalogs and the customer marketplace."
        actions={
          <button type="button" className={s.primaryBtn} onClick={openCreate}>
            <DashboardIcon name="box" /> Add Category
          </button>
        }
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Total categories", value: String(categories.length), helper: "Global catalog tree", icon: "box" },
          { label: "Root categories", value: String(topLevelCount), helper: "Top-level departments", icon: "branches", tone: "purple" },
          { label: "Subcategories", value: String(subCount), helper: "Nested classifications", icon: "orders", tone: "blue" },
          { label: "Max depth", value: "2 levels", helper: "Parent → Child hierarchy", icon: "check", tone: "green" },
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
                placeholder="Search category or parent name..."
                aria-label="Search categories"
              />
            </label>
          </div>
          <span className={s.fieldHint}>{filtered.length} categories</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching categories"
            description="Try a different search term or create a new category."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Category Name</th>
                  <th>Level</th>
                  <th>Parent Category</th>
                  <th>Subcategories</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((cat) => {
                  const parent = cat.parent_id ? parentMap[cat.parent_id] : null;
                  const children = childCounts[cat.id] ?? 0;
                  return (
                    <tr key={cat.id}>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{cat.name}</strong>
                          <small>{cat.id}</small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge
                          label={parent ? "Subcategory" : "Root"}
                          tone={parent ? "blue" : "purple"}
                        />
                      </td>
                      <td>{parent ? parent.name : "—"}</td>
                      <td className={s.mono}>{children}</td>
                      <td>
                        <div className={s.rowActions}>
                          <button type="button" className={s.ghostBtn} onClick={() => openEdit(cat)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className={s.ghostBtnDanger}
                            onClick={() => handleDelete(cat)}
                          >
                            Delete
                          </button>
                        </div>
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
        title={editing ? "Edit Category" : "New Category"}
        subtitle="Parent category cannot be set to itself."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className={s.secondaryBtn} onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="category-form" className={s.primaryBtn}>
              {editing ? "Save Changes" : "Create Category"}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSave} className={s.pageStack}>
          <div className={s.field}>
            <label htmlFor="cat-name">Category Name</label>
            <input
              id="cat-name"
              required
              className={s.textInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Smart Home Appliances"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="cat-parent">Parent Category (optional)</label>
            <select
              id="cat-parent"
              className={s.selectInput}
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value="">None (Root Category)</option>
              {categories
                .filter((c) => !editing || c.id !== editing.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
