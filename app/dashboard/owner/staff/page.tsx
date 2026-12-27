"use client";

import { useMemo, useState } from "react";
import type { User } from "@/lib/types";
import {
  initialOwnerBranches,
  initialOwnerStaff,
  OWNER_BRAND_ID,
  OWNER_BRAND_NAME,
} from "@/lib/mock-data/owner-data";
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

type StaffRole = "branch_manager" | "operations_staff" | "cashier";

const roleMeta: Record<StaffRole, { label: string; tone: "purple" | "amber" | "blue" }> = {
  branch_manager: { label: "Branch Manager", tone: "purple" },
  operations_staff: { label: "Operations Staff", tone: "amber" },
  cashier: { label: "Cashier", tone: "blue" },
};

export default function OwnerStaffPage() {
  const [staff, setStaff] = useState<User[]>(initialOwnerStaff);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState<"all" | StaffRole>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("cashier");
  const [branchId, setBranchId] = useState(initialOwnerBranches[0]?.id ?? "");

  const branchMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of initialOwnerBranches) map[b.id] = b.name;
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter((u) => {
      if (branchFilter !== "all" && u.branch_id !== branchFilter) return false;
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }, [staff, search, branchFilter, roleFilter]);

  function openCreate() {
    setEditing(null);
    setName("");
    setEmail("");
    setRole("cashier");
    setBranchId(initialOwnerBranches[0]?.id ?? "");
    setDrawerOpen(true);
  }

  function openEdit(user: User) {
    setEditing(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role as StaffRole);
    setBranchId(user.branch_id ?? initialOwnerBranches[0]?.id ?? "");
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !branchId) return;
    const now = new Date().toISOString();

    if (editing) {
      setStaff((prev) =>
        prev.map((u) =>
          u.id === editing.id
            ? {
                ...u,
                name: name.trim(),
                email: email.trim().toLowerCase(),
                role,
                branch_id: branchId,
                updated_at: now,
              }
            : u
        )
      );
      setToast(`Updated staff member "${name.trim()}".`);
    } else {
      const next: User = {
        id: `stf-${Date.now()}`,
        brand_id: OWNER_BRAND_ID,
        branch_id: branchId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        is_active: true,
        created_at: now,
        updated_at: now,
        last_login_at: null,
      };
      setStaff((prev) => [next, ...prev]);
      setToast(`Added ${next.name} as ${roleMeta[role].label}.`);
    }
    setDrawerOpen(false);
  }

  function toggleActive(id: string, next: boolean) {
    setStaff((prev) =>
      prev.map((u) => (u.id === id ? { ...u, is_active: next, updated_at: new Date().toISOString() } : u))
    );
  }

  const activeCount = staff.filter((u) => u.is_active).length;
  const managerCount = staff.filter((u) => u.role === "branch_manager").length;
  const cashierCount = staff.filter((u) => u.role === "cashier").length;

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow={`${OWNER_BRAND_NAME} · Team`}
        title="Staff & Roles"
        subtitle="Assign branch managers, operations staff, and cashiers to specific branches with role-scoped access."
        actions={
          <button type="button" className={s.primaryBtn} onClick={openCreate}>
            <DashboardIcon name="users" /> Add Staff Member
          </button>
        }
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Total staff", value: String(staff.length), helper: "Across all branches", icon: "users" },
          { label: "Active accounts", value: String(activeCount), helper: "Can sign in", icon: "check", tone: "green" },
          { label: "Branch managers", value: String(managerCount), helper: "Location leads", icon: "shield", tone: "purple" },
          { label: "Cashiers", value: String(cashierCount), helper: "POS register operators", icon: "cart", tone: "blue" },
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
                placeholder="Search staff name or email..."
                aria-label="Search staff"
              />
            </label>
            <select
              className={s.selectInput}
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              aria-label="Filter by branch"
            >
              <option value="all">All branches</option>
              {initialOwnerBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              className={s.selectInput}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "all" | StaffRole)}
              aria-label="Filter by role"
            >
              <option value="all">All roles</option>
              <option value="branch_manager">Branch Manager</option>
              <option value="operations_staff">Operations Staff</option>
              <option value="cashier">Cashier</option>
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} team members</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No staff members match your filters"
            description="Try adjusting the branch or role filter, or add a new team member."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Team Member</th>
                  <th>Role</th>
                  <th>Assigned Branch</th>
                  <th>Last Login</th>
                  <th>Active</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => {
                  const meta = roleMeta[user.role as StaffRole] ?? { label: user.role, tone: "gray" as const };
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{user.name}</strong>
                          <small>{user.email}</small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </td>
                      <td>{user.branch_id ? branchMap[user.branch_id] ?? user.branch_id : "—"}</td>
                      <td className={s.fieldHint}>
                        {user.last_login_at ? user.last_login_at.slice(0, 16).replace("T", " ") : "Never"}
                      </td>
                      <td>
                        <ToggleSwitch
                          checked={user.is_active}
                          onChange={(next) => toggleActive(user.id, next)}
                          ariaLabel={`Toggle active status for ${user.name}`}
                        />
                      </td>
                      <td>
                        <button type="button" className={s.ghostBtn} onClick={() => openEdit(user)}>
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
        title={editing ? "Edit Staff Member" : "Add Staff Member"}
        subtitle="Branch managers, operations staff, and cashiers must be assigned to a branch."
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <button type="button" className={s.secondaryBtn} onClick={() => setDrawerOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="staff-form" className={s.primaryBtn}>
              {editing ? "Save Changes" : "Create Account"}
            </button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleSave} className={s.pageStack}>
          <div className={s.field}>
            <label htmlFor="stf-name">Full Name</label>
            <input
              id="stf-name"
              required
              className={s.textInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bilal Ahmed"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="stf-email">Work Email</label>
            <input
              id="stf-email"
              type="email"
              required
              className={s.textInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="bilal@ahmedelectronics.pk"
            />
          </div>

          <div className={s.field}>
            <label htmlFor="stf-role">Role</label>
            <select
              id="stf-role"
              className={s.selectInput}
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
            >
              <option value="branch_manager">Branch Manager</option>
              <option value="operations_staff">Operations Staff</option>
              <option value="cashier">Cashier</option>
            </select>
          </div>

          <div className={s.field}>
            <label htmlFor="stf-branch">Assigned Branch</label>
            <select
              id="stf-branch"
              required
              className={s.selectInput}
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
            >
              {initialOwnerBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.type})
                </option>
              ))}
            </select>
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
