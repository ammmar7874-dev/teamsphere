"use client";

import { useState, type CSSProperties } from "react";
import Shell from "@/components/Shell";
import { Counter, Toast, useToast } from "@/components/fx";
import { portrait } from "@/lib/photos";
import { permissionLabels } from "@/lib/seed";
import { initials, useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { downloadCsv } from "@/lib/util";
import type { PermissionKey, RoleName } from "@/lib/types";

const roles: RoleName[] = ["Owner", "Admin", "HR Manager", "Team Lead", "Employee"];
const tints = ["tint-forest", "tint-clay", "tint-sage", "tint-mustard", ""];

export default function Roles() {
  const {
    org, orgEmployees, lang, permissions, togglePermission,
    cloneRole, resetPermissions, orgChangeLog,
  } = useStore();
  const toast = useToast();
  const [popped, setPopped] = useState("");
  const [cloneFrom, setCloneFrom] = useState<RoleName>("Team Lead");
  const [cloneTo, setCloneTo] = useState<RoleName>("Employee");
  const matrix = permissions[org.id];
  const peopleFor = (role: RoleName) => orgEmployees.filter((e) => e.role === role);

  const toggle = (role: RoleName, key: PermissionKey, label: string) => {
    const turningOn = !matrix[role][key];
    togglePermission(role, key, label);
    setPopped(`${role}-${key}`);
    toast.show(
      turningOn ? `⬢ ${role} can now: ${label}` : `⬢ ${role} can no longer: ${label}`,
      () => { togglePermission(role, key, label); toast.show("Undone — switch back as it was"); },
    );
  };

  const doClone = () => {
    if (cloneFrom === cloneTo) { toast.show("Pick two different roles to clone between."); return; }
    if (cloneTo === "Owner") { toast.show("Owner stays locked — clone onto any other role."); return; }
    const before = { ...matrix[cloneTo] };
    cloneRole(cloneFrom, cloneTo);
    toast.show(`⬢ ${cloneTo} now mirrors ${cloneFrom} at ${org.name}`, () => {
      // restore by toggling back any switch that changed
      for (const p of permissionLabels) {
        if (matrix[cloneFrom][p.key] !== before[p.key]) togglePermission(cloneTo, p.key, p.en);
      }
      toast.show(`Undone — ${cloneTo} restored`);
    });
  };

  const doReset = () => {
    resetPermissions();
    toast.show(`⬢ ${org.name}'s matrix is back to the defaults`);
  };

  const exportCsv = () => {
    downloadCsv(`${org.id}-permissions.csv`, [
      ["Permission", ...roles],
      ...permissionLabels.map((p) => [p.en, ...roles.map((r) => (matrix[r][p.key] ? "yes" : "no"))]),
    ]);
    toast.show("⬇ Permission matrix exported");
  };

  return (
    <Shell>
      <div className="page-head">
        <div>
          <span className="eyebrow">{org.name} · {org.city}</span>
          <h1>{t(lang, "roles")}</h1>
          <p>Switches apply only inside {org.name}. Flip the company up top and you get its own matrix. Owner stays locked.</p>
        </div>
        <button className="btn secondary" onClick={exportCsv}>{t(lang, "exportCsv")} ⬇</button>
      </div>

      <div className="stat-grid stagger">
        {roles.map((role, i) => {
          const people = peopleFor(role);
          return (
            <div className={`card stat ${tints[i]}`} key={role}>
              <div className="label" style={role === "Owner" ? { color: "var(--mustard)" } : undefined}>{role}</div>
              <div className="value"><Counter to={people.length} /></div>
              <div className="note">
                {people.length === 0 ? "nobody holds this yet"
                  : people.map((e) => e.name.split(" ")[0]).join(", ")}
              </div>
              {people.length > 0 && (
                <div className="avatar-stack role-avatars" aria-hidden>
                  {people.slice(0, 4).map((e, j) => {
                    const src = portrait(e.id, 160);
                    return src
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img key={e.id} className="avatar" style={{ width: 34, height: 34, "--i": j } as CSSProperties} src={src} alt="" />
                      : <span key={e.id} className="avatar avatar-fallback" style={{ width: 34, height: 34, fontSize: 12, "--i": j } as CSSProperties}>{initials(e.name)}</span>;
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <section className="card panel" style={{ padding: 0, overflow: "hidden", marginBottom: 18 }}>
        <div style={{ padding: "26px 28px 8px" }}>
          <h2>Permission matrix</h2>
          <p className="panel-sub">Tap a switch to grant or revoke — it pops, saves instantly, logs itself below, and can be undone.</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Permission</th>
                {roles.map((r) => <th key={r} className="center">{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {permissionLabels.map((p) => (
                <tr key={p.key}>
                  <td><strong>{lang === "ur" ? p.ur : p.en}</strong>{lang === "ur" && <><br /><span className="muted" style={{ fontSize: 13 }}>{p.en}</span></>}</td>
                  {roles.map((role) => (
                    <td key={role} className="center">
                      <button
                        className={`toggle${matrix[role][p.key] ? " on" : ""}${popped === `${role}-${p.key}` ? " pop" : ""}`}
                        disabled={role === "Owner"}
                        aria-pressed={matrix[role][p.key]}
                        aria-label={`${p.en} for ${role}: ${matrix[role][p.key] ? "allowed" : "denied"}`}
                        onClick={() => toggle(role, p.key, p.en)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="dash-grid">
        <section className="card panel">
          <h2>Clone a role</h2>
          <p className="panel-sub">Copy one role&apos;s switches onto another — handy when a team lead starts covering HR.</p>
          <div className="clone-row">
            <label>From
              <select aria-label="Clone from role" value={cloneFrom} onChange={(e) => setCloneFrom(e.target.value as RoleName)}>
                {roles.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <span aria-hidden className="clone-arrow">→</span>
            <label>Onto
              <select aria-label="Clone onto role" value={cloneTo} onChange={(e) => setCloneTo(e.target.value as RoleName)}>
                {roles.filter((r) => r !== "Owner").map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <button className="btn clay" onClick={doClone}>Clone switches</button>
          </div>
          <hr className="soft-hr" />
          <h2>Start over</h2>
          <p className="panel-sub">Put {org.name}&apos;s matrix back to the shipped defaults. The change log remembers you did it.</p>
          <button className="btn secondary" onClick={doReset}>Reset to defaults</button>
        </section>

        <section className="card panel">
          <h2>Change log</h2>
          <p className="panel-sub">Who touched {org.name}&apos;s switches, newest first.</p>
          {orgChangeLog.length === 0
            ? <p className="muted" style={{ margin: 0 }}>Nothing yet. Flip a switch and it writes itself here.</p>
            : orgChangeLog.slice(0, 9).map((c) => (
              <div className="list-row" key={c.id}>
                <span className="grow"><b style={{ fontWeight: 600 }}>{c.text}</b></span>
                <span className="badge grey">{c.when}</span>
              </div>
            ))}
        </section>
      </div>

      <p className="muted" style={{ fontSize: 14.5, marginTop: 18 }}>
        In production these checks run on the server for every API request, scoped by organization ID —
        see the PostgreSQL schema in <code>db/schema.sql</code>.
      </p>
      <Toast toast={toast.toast} onUndo={toast.onUndo} undoLabel={t(lang, "undo")} />
    </Shell>
  );
}
