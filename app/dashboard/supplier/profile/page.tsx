"use client";

import { useState } from "react";
import type { Supplier } from "@/lib/types";
import { actors } from "@/lib/mock-data/procurement-data";
import { supplierIdOf, updateSupplierProfile, useProcurement } from "@/lib/procurement-store";
import { moduleStyles as s, PageHeader } from "../../_components/module-ui";
import p from "../../_components/procurement/procurement.module.css";

function ProfileForm({ supplier }: { supplier: Supplier }) {
  const [form, setForm] = useState({ name: supplier.name, email: supplier.email ?? "", phone: supplier.phone ?? "" });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <form
      className={s.pageStack}
      onSubmit={(event) => {
        event.preventDefault();
        const result = updateSupplierProfile(actors.supplier, form);
        setMessage(result.ok ? { ok: true, text: "Profile saved." } : { ok: false, text: result.error });
      }}
    >
      {message ? <div className={message.ok ? s.toast : p.error} role="status">{message.text}</div> : null}
      <div className={s.formGrid}>
        {(["name", "email", "phone"] as const).map((key) => (
          <div className={s.field} key={key}>
            <label htmlFor={`profile-${key}`}>{key === "name" ? "Company name" : key === "email" ? "Email" : "Phone"}</label>
            <input
              id={`profile-${key}`}
              type={key === "email" ? "email" : "text"}
              required={key === "name"}
              className={s.textInput}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <div><button type="submit" className={s.primaryBtn}>Save profile</button></div>
    </form>
  );
}

export default function SupplierProfilePage() {
  const state = useProcurement();
  const supplier = state.suppliers.find((x) => x.id === supplierIdOf(state, actors.supplier));

  return (
    <div className={s.pageStack}>
      <PageHeader eyebrow="Supplier portal" title="Company Profile" subtitle="These details are shown to your retail partners." />
      <section className={s.card}>
        <div className={s.cardBody}>
          {/* Remounts when saved data loads, so the fields never show stale values. */}
          {supplier ? <ProfileForm key={`${supplier.name}|${supplier.email}|${supplier.phone}`} supplier={supplier} /> : null}
        </div>
      </section>
    </div>
  );
}
