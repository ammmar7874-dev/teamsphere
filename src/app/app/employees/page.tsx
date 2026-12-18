"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Shell from "@/components/Shell";
import { Toast, useToast } from "@/components/fx";
import { portrait } from "@/lib/photos";
import { fmtDate, initials, useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { downloadCsv, fmtBirthday, tenure } from "@/lib/util";
import type { Employee, RoleName } from "@/lib/types";

const roles: RoleName[] = ["Owner", "Admin", "HR Manager", "Team Lead", "Employee"];
const plainTints = ["tint-sage", "tint-clay", "tint-mustard"];
type SortKey = "name" | "joined" | "attendance" | "balance";

export default function Employees() {
  const { org, orgEmployees, orgArchived, lang, addEmployee, updateEmployee, setArchived } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("name");
  const [showArchived, setShowArchived] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", title: "", department: "Engineering", email: "", location: "", role: "Employee" as RoleName, manager: "" });
  const [editForm, setEditForm] = useState({ title: "", department: "", location: "", role: "Employee" as RoleName, manager: "", status: "Active" as Employee["status"] });

  // Cmd+K / dashboard deep links: ?q=Name or ?dept=Design
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const d = params.get("dept");
    if (q) setQuery(q);
    if (d) setDept(d);
  }, []);

  const pool = showArchived ? orgArchived : orgEmployees;
  const departments = useMemo(
    () => [...new Set(orgEmployees.map((e) => e.department))].sort(), [orgEmployees]);
  const selected = [...orgEmployees, ...orgArchived].find((e) => e.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = pool.filter((e) =>
      (!q || [e.name, e.title, e.department, e.location, e.manager].join(" ").toLowerCase().includes(q)) &&
      (dept === "all" || e.department === dept) &&
      (status === "all" || e.status === status));
    const by: Record<SortKey, (a: Employee, b: Employee) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      joined: (a, b) => b.joined.localeCompare(a.joined),
      attendance: (a, b) => b.attendance - a.attendance,
      balance: (a, b) => a.leaveBalance - b.leaveBalance,
    };
    return [...rows].sort(by[sort]);
  }, [pool, query, dept, status, sort]);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    addEmployee({
      name: form.name.trim(), title: form.title.trim(), department: form.department,
      email: form.email.trim() || `${form.name.trim().toLowerCase().replace(/\s+/g, ".")}@${org.id}.example`,
      location: form.location.trim() || org.city, role: form.role, status: "Probation",
      joined: "2026-12-17", manager: form.manager.trim() || "—",
      attendance: 100, leaveBalance: org.leavePolicyDays,
      birthday: "01-01", presence: "In office", presenceNote: "first morning — say salaam",
      note: "Newest face in the building.",
    });
    toast.show(`✿ Welcome aboard, ${form.name.trim().split(" ")[0]} — added to ${org.name} with ${org.leavePolicyDays} leave days`);
    setForm({ name: "", title: "", department: "Engineering", email: "", location: "", role: "Employee", manager: "" });
    setShowForm(false);
  }

  function openDrawer(e: Employee) {
    setSelectedId(e.id);
    setEditing(false);
    setEditForm({ title: e.title, department: e.department, location: e.location, role: e.role, manager: e.manager, status: e.status });
  }

  function saveEdit(ev: FormEvent) {
    ev.preventDefault();
    if (!selected) return;
    const before = { ...selected };
    updateEmployee(selected.id, editForm);
    setEditing(false);
    toast.show(`✓ ${selected.name}'s record updated`, () => {
      updateEmployee(before.id, {
        title: before.title, department: before.department, location: before.location,
        role: before.role, manager: before.manager, status: before.status,
      });
      toast.show("Undone — record back as it was");
    });
  }

  function archive(e: Employee) {
    setArchived(e.id, true);
    setSelectedId(null);
    toast.show(`${e.name} archived — out of the directory, history kept`,
      () => { setArchived(e.id, false); toast.show(`${e.name} is back in the directory`); });
  }

  function exportCsv() {
    downloadCsv(`${org.id}-employees.csv`, [
      ["Name", "Title", "Department", "Email", "Location", "Role", "Status", "Joined", "Manager", "Attendance %", "Leave balance", "Birthday"],
      ...filtered.map((e) => [e.name, e.title, e.department, e.email, e.location, e.role, e.status,
        e.joined, e.manager, e.attendance, e.leaveBalance, e.birthday]),
    ]);
    toast.show(`⬇ ${filtered.length} people exported to ${org.id}-employees.csv`);
  }

  const statusBadge = (s: Employee["status"]) =>
    s === "Active" ? "badge" : s === "On leave" ? "badge amber" : "badge grey";
  const clearFilters = () => { setQuery(""); setDept("all"); setStatus("all"); };

  return (
    <Shell>
      <div className="page-head">
        <div>
          <span className="eyebrow">{org.name} · {org.city}</span>
          <h1>{t(lang, "employees")}</h1>
          <p>{filtered.length} of {pool.length} {showArchived ? "archived" : "people"} shown. Tap a card to meet them properly.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn secondary" onClick={exportCsv}>{t(lang, "exportCsv")} ⬇</button>
          <button className="btn" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Close form" : <>{t(lang, "addEmployee")} <span className="arr">+</span></>}
          </button>
        </div>
      </div>

      {showForm && (
        <form className="card form-panel" onSubmit={submit}>
          <h2 style={{ fontSize: 23, marginBottom: 6 }}>New face at {org.name}</h2>
          <p className="panel-sub">They start on probation with the full {org.leavePolicyDays}-day allowance.</p>
          <div className="form-grid">
            <div className="field"><label htmlFor="f-name">Full name</label><input id="f-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Areeba Siddiqui" /></div>
            <div className="field"><label htmlFor="f-title">Job title</label><input id="f-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Backend Developer" /></div>
            <div className="field"><label htmlFor="f-dept">Department</label>
              <select id="f-dept" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {["Engineering", "Design", "Operations", "People", "Growth", "Finance"].map((d) => <option key={d}>{d}</option>)}
              </select></div>
            <div className="field"><label htmlFor="f-role">Workspace role</label>
              <select id="f-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as RoleName })}>
                {roles.map((r) => <option key={r}>{r}</option>)}
              </select></div>
            <div className="field"><label htmlFor="f-email">Work email</label><input id="f-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@company.example" /></div>
            <div className="field"><label htmlFor="f-loc">Location</label><input id="f-loc" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Lahore (remote)" /></div>
            <div className="field full"><label htmlFor="f-mgr">Manager</label><input id="f-mgr" value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })} placeholder="Reports to…" /></div>
          </div>
          <button className="btn clay" type="submit">Add to {org.name} <span className="arr">→</span></button>
        </form>
      )}

      <div className="toolbar">
        <input type="search" aria-label="Search employees" placeholder={t(lang, "searchEmployees")} value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="sort-label">{t(lang, "sortBy")}
          <select aria-label="Sort employees" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="name">Name A–Z</option>
            <option value="joined">Newest first</option>
            <option value="attendance">Attendance</option>
            <option value="balance">Leave balance (low first)</option>
          </select>
        </label>
      </div>
      <div className="chip-row" role="group" aria-label="Filter by department">
        <button className={`chip${dept === "all" ? " on" : ""}`} onClick={() => setDept("all")}>{t(lang, "allDepartments")}</button>
        {departments.map((d) => (
          <button key={d} className={`chip${dept === d ? " on" : ""}`} onClick={() => setDept(dept === d ? "all" : d)}>{d}</button>
        ))}
        <span className="chip-sep" aria-hidden />
        {["Active", "On leave", "Probation"].map((s) => (
          <button key={s} className={`chip${status === s ? " on" : ""}`} onClick={() => setStatus(status === s ? "all" : s)}>{s}</button>
        ))}
        <button className={`chip${showArchived ? " on" : ""}`} onClick={() => setShowArchived((v) => !v)}>
          {t(lang, "archived")} ({orgArchived.length})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card panel empty-state">
          <h2>{showArchived ? "Nobody in the archive" : "Nobody matches that"}</h2>
          <p className="panel-sub">
            {showArchived
              ? "Archived people land here with their history intact. Archive someone from their card to see it work."
              : "Try a different name — or clear the filters and browse everyone."}
          </p>
          {!showArchived && <button className="btn secondary" onClick={clearFilters}>{t(lang, "clearFilters")}</button>}
        </div>
      ) : (
        <div className="emp-grid stagger" key={`${org.id}-${dept}-${status}-${sort}-${showArchived}`}>
          {filtered.map((e, i) => {
            const src = portrait(e.id, 700);
            const plain = i % 3 === 2;
            return (
              <button key={e.id} className={`card emp-card${plain ? ` plain ${plainTints[i % 3]}` : ""}`} onClick={() => openDrawer(e)}>
                {!plain && (
                  <span className="emp-photo" style={{ display: "block", height: i % 3 === 0 ? 210 : 160 }}>
                    {src
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={src} alt={`Portrait of ${e.name}`} loading="lazy" />
                      : <span className="avatar-fallback" style={{ display: "grid", placeItems: "center", height: "100%", fontSize: 44 }}>{initials(e.name)}</span>}
                    <span className={statusBadge(e.status)}>
                      {e.status === "Active" && <span className="dot" aria-hidden />}{e.status}
                    </span>
                  </span>
                )}
                <span className="emp-body" style={{ display: "block" }}>
                  {plain && (
                    <span className="emp-plain-head">
                      <span className="avatar avatar-fallback" style={{ width: 54, height: 54, fontSize: 19 }}>{initials(e.name)}</span>
                      <span className={statusBadge(e.status)}>{e.status}</span>
                    </span>
                  )}
                  <h3>{e.name}</h3>
                  <span className="title" style={{ display: "block" }}>{e.title}</span>
                  {plain && e.note && <span className="emp-note">“{e.note}”</span>}
                  <span className="emp-meta">
                    <span className="badge grey">{e.department}</span>
                    <span className="badge grey">{tenure(e.joined)}</span>
                    <span className="badge grey">⌖ {e.location}</span>
                    {!plain && <span className="badge grey">{e.leaveBalance}d leave left</span>}
                  </span>
                  <span className="emp-presence">{e.presence} — {e.presenceNote}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <>
          <div className="drawer-backdrop" onClick={() => setSelectedId(null)} />
          <aside className="drawer" role="dialog" aria-label={`Details for ${selected.name}`}>
            <button className="close-btn" onClick={() => setSelectedId(null)} aria-label="Close">✕</button>
            {portrait(selected.id, 800)
              // eslint-disable-next-line @next/next/no-img-element
              ? <img className="big-photo" src={portrait(selected.id, 800) ?? ""} alt={`Portrait of ${selected.name}`} />
              : <span className="avatar avatar-fallback" style={{ width: 72, height: 72, fontSize: 24, marginBottom: 16 }}>{initials(selected.name)}</span>}
            <h2 style={{ fontSize: 30 }}>{selected.name}</h2>
            <p className="muted" style={{ margin: "4px 0 6px" }}>
              {selected.title} · {org.name}{selected.pronouns ? ` · ${selected.pronouns}` : ""}
            </p>
            {selected.note && <p className="emp-note" style={{ margin: "0 0 12px" }}>“{selected.note}”</p>}
            <span className={statusBadge(selected.status)}>{selected.status}</span>{" "}
            <span className="badge grey">{selected.presence} — {selected.presenceNote}</span>

            {!editing ? (
              <>
                <dl className="detail-list">
                  <div><dt>Department</dt><dd>{selected.department}</dd></div>
                  <div><dt>Workspace role</dt><dd>{selected.role}</dd></div>
                  <div><dt>Email</dt><dd>{selected.email}</dd></div>
                  <div><dt>Location</dt><dd>{selected.location}</dd></div>
                  <div><dt>Manager</dt><dd>{selected.manager}</dd></div>
                  <div><dt>Joined</dt><dd>{fmtDate(selected.joined)} ({tenure(selected.joined)})</dd></div>
                  <div><dt>Birthday</dt><dd>🎂 {fmtBirthday(selected.birthday)}</dd></div>
                  <div><dt>Attendance (30 days)</dt><dd>{selected.attendance.toFixed(1)}%</dd></div>
                  <div><dt>Leave balance</dt><dd>{selected.leaveBalance} of {org.leavePolicyDays} days</dd></div>
                </dl>
                <div className="drawer-actions">
                  <button className="btn small" onClick={() => setEditing(true)}>{t(lang, "edit")} record</button>
                  {selected.archived
                    ? <button className="btn small secondary" onClick={() => { setArchived(selected.id, false); setSelectedId(null); toast.show(`${selected.name} restored to the directory`); }}>Restore</button>
                    : <button className="btn small danger" onClick={() => archive(selected)}>{t(lang, "archive")}</button>}
                </div>
              </>
            ) : (
              <form onSubmit={saveEdit} style={{ marginTop: 18 }}>
                <div className="field"><label htmlFor="e-title">Job title</label>
                  <input id="e-title" required value={editForm.title} onChange={(ev) => setEditForm({ ...editForm, title: ev.target.value })} /></div>
                <div className="field"><label htmlFor="e-dept">Department</label>
                  <select id="e-dept" value={editForm.department} onChange={(ev) => setEditForm({ ...editForm, department: ev.target.value })}>
                    {["Engineering", "Design", "Operations", "People", "Growth", "Finance"].map((d) => <option key={d}>{d}</option>)}
                  </select></div>
                <div className="field"><label htmlFor="e-loc">Location</label>
                  <input id="e-loc" value={editForm.location} onChange={(ev) => setEditForm({ ...editForm, location: ev.target.value })} /></div>
                <div className="field"><label htmlFor="e-mgr">Manager</label>
                  <input id="e-mgr" value={editForm.manager} onChange={(ev) => setEditForm({ ...editForm, manager: ev.target.value })} /></div>
                <div className="form-grid">
                  <div className="field"><label htmlFor="e-role">Role</label>
                    <select id="e-role" value={editForm.role} onChange={(ev) => setEditForm({ ...editForm, role: ev.target.value as RoleName })}>
                      {roles.map((r) => <option key={r}>{r}</option>)}
                    </select></div>
                  <div className="field"><label htmlFor="e-status">Status</label>
                    <select id="e-status" value={editForm.status} onChange={(ev) => setEditForm({ ...editForm, status: ev.target.value as Employee["status"] })}>
                      {["Active", "On leave", "Probation"].map((s) => <option key={s}>{s}</option>)}
                    </select></div>
                </div>
                <div className="drawer-actions">
                  <button className="btn small clay" type="submit">Save changes</button>
                  <button className="btn small secondary" type="button" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </form>
            )}
          </aside>
        </>
      )}
      <Toast toast={toast.toast} onUndo={toast.onUndo} undoLabel={t(lang, "undo")} />
    </Shell>
  );
}
