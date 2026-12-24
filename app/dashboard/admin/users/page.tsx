"use client";

import { useMemo, useState } from "react";
import type { UserRole } from "@/lib/types";
import { initialAdminUsers } from "@/lib/mock-data/admin-data";
import { DashboardIcon } from "../../dashboard-icons";
import {
  EmptyState,
  KpiStrip,
  moduleStyles as s,
  PageHeader,
  StatusBadge,
  ToggleSwitch,
} from "../../_components/module-ui";

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super Admin",
  business_owner: "Business Owner",
  branch_manager: "Branch Manager",
  operations_staff: "Operations Staff",
  cashier: "Cashier",
  customer: "Customer",
  supplier: "Supplier",
  rider: "Delivery Rider",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState(initialAdminUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.brandName ?? "").toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  function toggleUser(id: string, next: boolean) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, is_active: next } : u))
    );
  }

  const activeCount = users.filter((u) => u.is_active).length;
  const retailUsers = users.filter((u) =>
    ["business_owner", "branch_manager", "operations_staff", "cashier"].includes(u.role)
  ).length;
  const partnerUsers = users.filter((u) => u.role === "supplier" || u.role === "rider").length;

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Directory"
        title="Platform Users"
        subtitle="Audit all accounts across internal retail roles, suppliers, riders, and marketplace customers."
      />

      <KpiStrip
        items={[
          { label: "Total users", value: String(users.length), helper: "All 8 user roles", icon: "users" },
          { label: "Active accounts", value: String(activeCount), helper: "Enabled for sign-in", icon: "check", tone: "green" },
          { label: "Retail staff", value: String(retailUsers), helper: "Scoped to brands/branches", icon: "store", tone: "purple" },
          { label: "Suppliers & riders", value: String(partnerUsers), helper: "External fulfillment", icon: "truck", tone: "blue" },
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
                placeholder="Search name, email or brand..."
                aria-label="Search platform users"
              />
            </label>
            <select
              className={s.selectInput}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as "all" | UserRole)}
              aria-label="Filter by role"
            >
              <option value="all">All roles</option>
              {(Object.keys(roleLabels) as UserRole[]).map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role]}
                </option>
              ))}
            </select>
          </div>
          <span className={s.fieldHint}>{filtered.length} users</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Adjust the role filter or search query."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Scope (Brand / Branch)</th>
                  <th>Last Login</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className={s.primaryCell}>
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                    </td>
                    <td>
                      <StatusBadge
                        label={roleLabels[user.role]}
                        tone={
                          user.role === "super_admin"
                            ? "purple"
                            : user.role === "supplier"
                              ? "green"
                              : user.role === "rider"
                                ? "blue"
                                : "gray"
                        }
                      />
                    </td>
                    <td>
                      {user.brandName
                        ? `${user.brandName}${user.branchName ? ` · ${user.branchName}` : " (All branches)"}`
                        : "Platform-wide"}
                    </td>
                    <td className={s.fieldHint}>
                      {user.last_login_at ? user.last_login_at.slice(0, 16).replace("T", " ") : "Never"}
                    </td>
                    <td>
                      <ToggleSwitch
                        checked={user.is_active}
                        disabled={user.role === "super_admin"}
                        onChange={(next) => toggleUser(user.id, next)}
                        ariaLabel={`Toggle active for ${user.name}`}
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
