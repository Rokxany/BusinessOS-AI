"use client";

import { useState } from "react";
import {
  moduleStyles as s,
  PageHeader,
  ToggleSwitch,
} from "../../_components/module-ui";

export default function AdminSettingsPage() {
  const [requireNtn, setRequireNtn] = useState(true);
  const [autoEnableProcurement, setAutoEnableProcurement] = useState(true);
  const [autoEnableMarketplace, setAutoEnableMarketplace] = useState(false);
  const [strictModeration, setStrictModeration] = useState(true);
  const [supportEmail, setSupportEmail] = useState("support@businessos.ai");
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
  }

  return (
    <div className={s.pageStack}>
      <PageHeader
        eyebrow="Super Admin · Configuration"
        title="Platform Settings"
        subtitle="Configure default tenant onboarding policies, moderation guardrails, and platform support details."
      />

      {saved ? <div className={s.toast}>Platform settings saved.</div> : null}

      <form onSubmit={handleSave} className={s.twoCol}>
        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Onboarding & Channel Defaults</h2>
              <p>Applied when approving new brand registrations</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            <div className={s.infoRow}>
              <span>Require verified NTN document before approval</span>
              <ToggleSwitch
                checked={requireNtn}
                onChange={setRequireNtn}
                ariaLabel="Require verified NTN"
              />
            </div>
            <div className={s.infoRow}>
              <span>Enable B2B Procurement by default on approval</span>
              <ToggleSwitch
                checked={autoEnableProcurement}
                onChange={setAutoEnableProcurement}
                ariaLabel="Auto-enable procurement"
              />
            </div>
            <div className={s.infoRow}>
              <span>Enable Marketplace by default on approval</span>
              <ToggleSwitch
                checked={autoEnableMarketplace}
                onChange={setAutoEnableMarketplace}
                ariaLabel="Auto-enable marketplace"
              />
            </div>
            <div className={s.infoRow}>
              <span>Hold flagged listings for manual moderation</span>
              <ToggleSwitch
                checked={strictModeration}
                onChange={setStrictModeration}
                ariaLabel="Hold flagged listings"
              />
            </div>
          </div>
        </section>

        <section className={s.card}>
          <div className={s.cardHeader}>
            <div>
              <h2>Platform Identity</h2>
              <p>Shown on notifications and merchant onboarding emails</p>
            </div>
          </div>
          <div className={`${s.cardBody} ${s.pageStack}`}>
            <div className={s.field}>
              <label htmlFor="plat-name">Platform Name</label>
              <input id="plat-name" className={s.textInput} defaultValue="BusinessOS AI" />
            </div>
            <div className={s.field}>
              <label htmlFor="plat-email">Support Email</label>
              <input
                id="plat-email"
                type="email"
                className={s.textInput}
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
              />
            </div>
            <div className={s.field}>
              <label htmlFor="plat-currency">Default Currency</label>
              <input id="plat-currency" className={s.textInput} defaultValue="PKR (Rs.)" readOnly />
            </div>
            <div>
              <button type="submit" className={s.primaryBtn}>
                Save Platform Settings
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
