"use client";

import { useEffect, useState, type FormEvent } from "react";
import Shell from "@/components/Shell";
import { Toast, useToast } from "@/components/fx";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { downloadCsv } from "@/lib/util";

export default function Settings() {
  const { org, orgEmployees, orgLeave, lang, updateOrg, resetDemo } = useStore();
  const toast = useToast();
  const [name, setName] = useState(org.name);
  const [city, setCity] = useState(org.city);
  const [industry, setIndustry] = useState(org.industry);
  const [policy, setPolicy] = useState(org.leavePolicyDays);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setName(org.name); setCity(org.city); setIndustry(org.industry);
    setPolicy(org.leavePolicyDays); setConfirmReset(false);
  }, [org.id, org.name, org.city, org.industry, org.leavePolicyDays]);

  const delta = policy - org.leavePolicyDays;

  function save(ev: FormEvent) {
    ev.preventDefault();
    const before = { name: org.name, city: org.city, industry: org.industry, leavePolicyDays: org.leavePolicyDays };
    updateOrg({ name: name.trim() || org.name, city: city.trim(), industry: industry.trim(), leavePolicyDays: policy });
    toast.show(
      delta !== 0
        ? `✓ Saved — policy ${org.leavePolicyDays} → ${policy} days, every balance moved ${delta > 0 ? "+" : ""}${delta}`
        : `✓ ${name.trim() || org.name}'s settings saved`,
      () => { updateOrg(before); toast.show("Undone — settings and balances back as they were"); },
    );
  }

  const exportPeople = () => {
    downloadCsv(`${org.id}-employees.csv`, [
      ["Name", "Title", "Department", "Email", "Location", "Role", "Status", "Joined", "Manager", "Attendance %", "Leave balance", "Birthday"],
      ...orgEmployees.map((e) => [e.name, e.title, e.department, e.email, e.location, e.role, e.status,
        e.joined, e.manager, e.attendance, e.leaveBalance, e.birthday]),
    ]);
    toast.show(`⬇ ${orgEmployees.length} people exported`);
  };
  const exportLeave = () => {
    const nameOf = (id: string) => orgEmployees.find((e) => e.id === id)?.name ?? id;
    downloadCsv(`${org.id}-leave.csv`, [
      ["Employee", "Type", "From", "To", "Working days", "Status", "Reason", "Requested", "Decision comment"],
      ...orgLeave.map((l) => [nameOf(l.employeeId), l.type, l.from, l.to, l.days, l.status,
        l.reason, l.requestedOn, l.decisionComment ?? ""]),
    ]);
    toast.show(`⬇ ${orgLeave.length} leave requests exported`);
  };

  return (
    <Shell>
      <div className="page-head">
        <div>
          <span className="eyebrow">{org.name} · {org.plan} plan · since {org.founded}</span>
          <h1>{t(lang, "settings")}</h1>
          <p>These belong to {org.name} only — the other company keeps its own.</p>
        </div>
      </div>

      <div className="dash-grid">
        <form className="card panel" onSubmit={save}>
          <h2>Company details</h2>
          <p className="panel-sub">Rename the company and the switcher, headers and exports follow.</p>
          <div className="field"><label htmlFor="s-name">Company name</label>
            <input id="s-name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label htmlFor="s-industry">What you do</label>
            <input id="s-industry" value={industry} onChange={(e) => setIndustry(e.target.value)} /></div>
          <div className="field"><label htmlFor="s-city">Home base</label>
            <input id="s-city" value={city} onChange={(e) => setCity(e.target.value)} /></div>

          <hr className="soft-hr" />
          <h2>Leave policy</h2>
          <p className="panel-sub">
            Annual allowance per person. Changing it moves every remaining balance by the same
            amount — nobody quietly loses days they already had.
          </p>
          <div className="field">
            <label htmlFor="s-policy">Days a year: <b>{policy}</b>
              {delta !== 0 && <span className="badge amber" style={{ marginLeft: 8 }}>
                balances {delta > 0 ? `+${delta}` : delta} on save</span>}
            </label>
            <input id="s-policy" type="range" min={5} max={35} value={policy}
              onChange={(e) => setPolicy(Number(e.target.value))} />
          </div>
          <div className="policy-preview">
            {orgEmployees.slice(0, 3).map((e) => (
              <span key={e.id}>{e.name.split(" ")[0]}: {e.leaveBalance}
                {delta !== 0 && <> → <b>{Math.max(0, e.leaveBalance + delta)}</b></>} days</span>
            ))}
            <span>…and {Math.max(0, orgEmployees.length - 3)} more</span>
          </div>
          <button className="btn clay" type="submit" style={{ marginTop: 18 }}>
            Save settings <span className="arr">→</span>
          </button>
        </form>

        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <section className="card panel">
            <h2>Take your data with you</h2>
            <p className="panel-sub">Plain CSV, opens in Excel or Sheets. Yours, no export fee, no hostage-taking.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn secondary" onClick={exportPeople}>People CSV ⬇</button>
              <button className="btn secondary" onClick={exportLeave}>Leave CSV ⬇</button>
            </div>
          </section>

          <section className="card panel">
            <h2>Demo housekeeping</h2>
            <p className="panel-sub">
              Everything you change lives in this browser only. Reset puts both companies,
              all twenty people and every switch back to the morning of 17 December.
            </p>
            {!confirmReset
              ? <button className="btn danger" onClick={() => setConfirmReset(true)}>Reset the whole demo…</button>
              : (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontWeight: 700 }}>Sure? Edits, approvals and archives all go.</span>
                  <button className="btn clay" onClick={() => { resetDemo(); setConfirmReset(false); toast.show("✿ Demo reset — Thursday morning, fresh chai"); }}>
                    Yes, reset it
                  </button>
                  <button className="btn secondary" onClick={() => setConfirmReset(false)}>Keep my changes</button>
                </div>
              )}
          </section>

          <section className="card panel tint-sage">
            <h2>How {org.name} is set up</h2>
            <dl className="detail-list">
              <div><dt>People</dt><dd>{orgEmployees.length}</dd></div>
              <div><dt>Leave policy</dt><dd>{org.leavePolicyDays} days / year</dd></div>
              <div><dt>Plan</dt><dd>{org.plan}</dd></div>
              <div><dt>Data</dt><dd>Seeded demo, localStorage</dd></div>
            </dl>
          </section>
        </div>
      </div>
      <Toast toast={toast.toast} onUndo={toast.onUndo} undoLabel={t(lang, "undo")} />
    </Shell>
  );
}
