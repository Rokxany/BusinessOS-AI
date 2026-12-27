"use client";

import { useMemo, useState } from "react";
import type { BrandStatus } from "@/lib/types";
import {
  initialAdminRegistrations,
  type AdminRegistrationRecord,
} from "@/lib/mock-data/admin-data";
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

function statusTone(status: BrandStatus) {
  if (status === "approved") return "green" as const;
  if (status === "rejected") return "red" as const;
  return "amber" as const;
}

export default function AdminRegistrationsPage() {
  const [records, setRecords] = useState<AdminRegistrationRecord[]>(initialAdminRegistrations);
  const [filterStatus, setFilterStatus] = useState<"all" | BrandStatus>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [enableMarketplace, setEnableMarketplace] = useState(true);
  const [enableProcurement, setEnableProcurement] = useState(true);
  const [reviewNote, setReviewNote] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selected = useMemo(
    () => records.find((r) => r.brand.id === selectedId) ?? null,
    [records, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (filterStatus !== "all" && r.brand.status !== filterStatus) return false;
      if (!q) return true;
      return (
        r.brand.name.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.ntnNumber.toLowerCase().includes(q)
      );
    });
  }, [records, filterStatus, search]);

  const counts = useMemo(() => {
    const pending = records.filter((r) => r.brand.status === "pending").length;
    const approved = records.filter((r) => r.brand.status === "approved").length;
    const rejected = records.filter((r) => r.brand.status === "rejected").length;
    return { total: records.length, pending, approved, rejected };
  }, [records]);

  function openReview(record: AdminRegistrationRecord) {
    setSelectedId(record.brand.id);
    setEnableMarketplace(record.brand.marketplace_enabled);
    setEnableProcurement(record.brand.procurement_enabled);
    setReviewNote(record.notes ?? "");
    setValidationError(null);
  }

  function toggleDocumentVerified(brandId: string, docName: string, verified: boolean) {
    setRecords((prev) =>
      prev.map((r) =>
        r.brand.id === brandId
          ? {
              ...r,
              documents: r.documents.map((d) =>
                d.name === docName ? { ...d, verified } : d
              ),
            }
          : r
      )
    );
    setValidationError(null);
  }

  function reopenApplication() {
    if (!selected || selected.brand.status !== "rejected") return;
    setRecords((prev) =>
      prev.map((r) =>
        r.brand.id === selected.brand.id
          ? {
              ...r,
              notes: reviewNote.trim() || r.notes,
              brand: {
                ...r.brand,
                status: "pending",
                marketplace_enabled: false,
                procurement_enabled: false,
              },
            }
          : r
      )
    );
    setToast(`${selected.brand.name} reopened and moved back to pending review.`);
    setValidationError(null);
  }

  function applyDecision(status: "approved" | "rejected") {
    if (!selected) return;

    if (selected.brand.status !== "pending") {
      setValidationError(
        `Only pending applications can be ${status}. Reopen rejected applications first.`
      );
      return;
    }

    if (status === "approved") {
      const allDocsVerified = selected.documents.every((d) => d.verified);
      if (!allDocsVerified) {
        setValidationError("Verify all submitted documents before approving this brand.");
        return;
      }
    }

    if (status === "rejected" && !reviewNote.trim()) {
      setValidationError("A rejection reason is required before rejecting an application.");
      return;
    }

    setRecords((prev) =>
      prev.map((r) =>
        r.brand.id === selected.brand.id
          ? {
              ...r,
              notes: reviewNote.trim() || r.notes,
              brand: {
                ...r.brand,
                status,
                marketplace_enabled: status === "approved" ? enableMarketplace : false,
                procurement_enabled: status === "approved" ? enableProcurement : false,
              },
            }
          : r
      )
    );
    setToast(
      status === "approved"
        ? `${selected.brand.name} approved and workspace unlocked.`
        : `${selected.brand.name} marked as rejected.`
    );
    setValidationError(null);
    setSelectedId(null);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Onboarding"
        title="Business Registrations"
        subtitle="Verify submitted business documents and approve or reject new brands before enabling marketplace and procurement channels."
      />

      {toast ? <div className={s.toast}>{toast}</div> : null}

      <KpiStrip
        items={[
          { label: "Total applications", value: String(counts.total), helper: "All onboarding requests", icon: "store" },
          { label: "Pending review", value: String(counts.pending), helper: "Awaiting verification", icon: "clock", tone: "amber" },
          { label: "Approved brands", value: String(counts.approved), helper: "Active workspaces", icon: "check", tone: "green" },
          { label: "Rejected", value: String(counts.rejected), helper: "Needs resubmission", icon: "alert", tone: "red" },
        ]}
      />

      <section className={s.card}>
        <div className={s.toolbar}>
          <div className={s.toolbarGroup}>
            <div className={s.tabs} role="tablist" aria-label="Filter registrations by status">
              {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={filterStatus === tab}
                  className={`${s.tabBtn} ${filterStatus === tab ? s.tabBtnActive : ""}`}
                  onClick={() => setFilterStatus(tab)}
                >
                  {tab === "all" ? "All" : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <label className={s.searchInputWrap}>
              <DashboardIcon name="search" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business, owner, city or NTN..."
                aria-label="Search registrations"
              />
            </label>
          </div>
          <span className={s.fieldHint}>{filtered.length} applications</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No registrations match your filter"
            description="Try switching status tabs or clearing the search query."
          />
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Owner</th>
                  <th>City & Type</th>
                  <th>Docs</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const verifiedDocs = r.documents.filter((d) => d.verified).length;
                  return (
                    <tr key={r.brand.id}>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{r.brand.name}</strong>
                          <small>NTN: {r.ntnNumber}</small>
                        </div>
                      </td>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{r.ownerName}</strong>
                          <small>{r.ownerEmail}</small>
                        </div>
                      </td>
                      <td>
                        <div className={s.primaryCell}>
                          <strong>{r.city}</strong>
                          <small>{r.businessType} · {r.branchCountRequested} branch(es)</small>
                        </div>
                      </td>
                      <td>
                        <StatusBadge
                          label={`${verifiedDocs}/${r.documents.length} verified`}
                          tone={verifiedDocs === r.documents.length ? "green" : "amber"}
                        />
                      </td>
                      <td>{r.submittedAt}</td>
                      <td>
                        <StatusBadge
                          label={r.brand.status.charAt(0).toUpperCase() + r.brand.status.slice(1)}
                          tone={statusTone(r.brand.status)}
                        />
                      </td>
                      <td>
                        <button type="button" className={s.ghostBtn} onClick={() => openReview(r)}>
                          Review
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
        title={selected?.brand.name ?? ""}
        subtitle={selected ? `Submitted ${selected.submittedAt} · ${selected.city}` : undefined}
        onClose={() => setSelectedId(null)}
        footer={
          selected ? (
            selected.brand.status === "pending" ? (
              <>
                <button
                  type="button"
                  className={s.dangerBtn}
                  onClick={() => applyDecision("rejected")}
                >
                  Reject Application
                </button>
                <button
                  type="button"
                  className={s.primaryBtn}
                  disabled={!selected.documents.every((d) => d.verified)}
                  onClick={() => applyDecision("approved")}
                >
                  <DashboardIcon name="shield" /> Approve Brand
                </button>
              </>
            ) : selected.brand.status === "rejected" ? (
              <>
                <button
                  type="button"
                  className={s.secondaryBtn}
                  onClick={() => setSelectedId(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className={s.primaryBtn}
                  onClick={reopenApplication}
                >
                  Reopen for Review
                </button>
              </>
            ) : (
              <button
                type="button"
                className={s.secondaryBtn}
                onClick={() => setSelectedId(null)}
              >
                Close
              </button>
            )
          ) : null
        }
      >
        {selected ? (
          <>
            <div className={s.infoList}>
              <div className={s.infoRow}><span>Owner</span><strong>{selected.ownerName}</strong></div>
              <div className={s.infoRow}><span>Email</span><strong>{selected.ownerEmail}</strong></div>
              <div className={s.infoRow}><span>Phone</span><strong>{selected.phone}</strong></div>
              <div className={s.infoRow}><span>NTN / Tax ID</span><strong>{selected.ntnNumber}</strong></div>
              <div className={s.infoRow}><span>Business Type</span><strong>{selected.businessType}</strong></div>
              <div className={s.infoRow}><span>Requested Branches</span><strong>{selected.branchCountRequested}</strong></div>
            </div>

            <div className={s.field}>
              <label>Submitted Documents</label>
              <div className={s.infoList}>
                {selected.documents.map((doc) => (
                  <div className={s.infoRow} key={doc.name}>
                    <span>{doc.name}</span>
                    <div className={s.rowActions}>
                      <StatusBadge
                        label={doc.verified ? "Verified" : "Unverified"}
                        tone={doc.verified ? "green" : "amber"}
                      />
                      <ToggleSwitch
                        checked={doc.verified}
                        onChange={(next) =>
                          toggleDocumentVerified(selected.brand.id, doc.name, next)
                        }
                        ariaLabel={`Mark ${doc.name} verified`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {!selected.documents.every((d) => d.verified) ? (
                <span className={s.fieldHint}>
                  All submitted documents must be verified before the brand can be approved.
                </span>
              ) : null}
            </div>

            {validationError ? (
              <div
                role="alert"
                style={{
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "1px solid #f5ccd4",
                  background: "#fff5f7",
                  color: "#c2243d",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                {validationError}
              </div>
            ) : null}

            <div className={s.infoList}>
              <div className={s.infoRow}>
                <span>Enable Marketplace channel on approval</span>
                <ToggleSwitch
                  checked={enableMarketplace}
                  onChange={setEnableMarketplace}
                  ariaLabel="Enable marketplace channel"
                />
              </div>
              <div className={s.infoRow}>
                <span>Enable B2B Procurement on approval</span>
                <ToggleSwitch
                  checked={enableProcurement}
                  onChange={setEnableProcurement}
                  ariaLabel="Enable procurement channel"
                />
              </div>
            </div>

            <div className={s.field}>
              <label htmlFor="review-note">Review / Rejection Note</label>
              <textarea
                id="review-note"
                className={s.textareaInput}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Add verification comments or reason for rejection..."
              />
            </div>
          </>
        ) : null}
      </SlideOver>
    </div>
  );
}
