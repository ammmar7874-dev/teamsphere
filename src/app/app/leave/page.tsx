"use client";

import { useMemo, useState, type FormEvent } from "react";
import Shell from "@/components/Shell";
import { Toast, useToast } from "@/components/fx";
import { portrait } from "@/lib/photos";
import { fmtDate, initials, useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { DEMO_TODAY, downloadCsv, workingDays } from "@/lib/util";
import type { LeaveRequest } from "@/lib/types";

export default function Leave() {
  const { org, orgEmployees, orgLeave, lang, decideLeave, revertLeave, addLeave } = useStore();
  const toast = useToast();
  const [showForm, setShowForm] = useState(false);
  const [exiting, setExiting] = useState<string | null>(null);
  const [cursor, setCursor] = useState({ y: 2026, m: 11 }); // Dec 2026
  const [statusFilter, setStatusFilter] = useState<"All" | LeaveRequest["status"]>("All");
  const [comments, setComments] = useState<Record<string, string>>({});
  const [overlapOk, setOverlapOk] = useState(false);
  const [form, setForm] = useState({ employeeId: "", type: "Annual" as LeaveRequest["type"], from: "2026-12-24", to: "2026-12-29", reason: "" });

  const empOf = (id: string) => orgEmployees.find((e) => e.id === id);
  const sorted = [...orgLeave]
    .filter((l) => statusFilter === "All" || l.status === statusFilter)
    .sort((a, b) => a.status === b.status
      ? b.requestedOn.localeCompare(a.requestedOn)
      : a.status === "Pending" ? -1 : 1);
  const pending = orgLeave.filter((l) => l.status === "Pending").length;

  const monthName = new Date(cursor.y, cursor.m, 1)
    .toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const firstDow = new Date(cursor.y, cursor.m, 1).getDay();
  const heat = useMemo(() => {
    const days: { day: number; iso: string; count: number; pendingCount: number; names: string[] }[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const away = orgLeave.filter((l) => l.status !== "Rejected" && l.from <= iso && iso <= l.to);
      days.push({
        day: d, iso, count: away.length,
        pendingCount: away.filter((l) => l.status === "Pending").length,
        names: away.map((l) => empOf(l.employeeId)?.name.split(" ")[0] ?? "?"),
      });
    }
    return days;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgLeave, cursor, daysInMonth, orgEmployees]);

  const moveMonth = (delta: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  // ---- request form maths ----
  const chosen = empOf(form.employeeId) ?? orgEmployees[0];
  const wd = workingDays(form.from, form.to);
  const balanceAfter = chosen ? Math.round((chosen.leaveBalance - wd) * 2) / 2 : 0;
  const overBalance = !!chosen && form.type !== "Unpaid" && wd > chosen.leaveBalance;
  const overlaps = useMemo(() => {
    if (!chosen) return [];
    return orgLeave.filter((l) =>
      l.status !== "Rejected" && l.from <= form.to && form.from <= l.to &&
      (l.employeeId === chosen.id ||
        empOf(l.employeeId)?.department === chosen.department));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.from, form.to, chosen?.id, orgLeave, orgEmployees]);
  const samePersonOverlap = overlaps.some((l) => l.employeeId === chosen?.id);

  function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!chosen) return;
    if (wd === 0) { toast.show("Those dates are only a weekend — nothing to book."); return; }
    if (overBalance) {
      toast.show(`${chosen.name} has ${chosen.leaveBalance} days left, this needs ${wd}. Shorten it or pick Unpaid.`);
      return;
    }
    if (overlaps.length > 0 && !overlapOk) {
      toast.show("Overlap warning below — tick the box if cover is sorted, then send again.");
      return;
    }
    addLeave({
      employeeId: chosen.id, type: form.type, from: form.from, to: form.to, days: wd,
      reason: form.reason.trim() || "No reason given.",
    });
    toast.show(`▦ Request sent for ${chosen.name} — ${wd} working day${wd === 1 ? "" : "s"}, awaiting approval`);
    setForm({ ...form, reason: "" });
    setOverlapOk(false);
    setShowForm(false);
  }

  const decide = (l: LeaveRequest, status: "Approved" | "Rejected") => {
    const name = empOf(l.employeeId)?.name ?? "Employee";
    setExiting(l.id);
    window.setTimeout(() => {
      decideLeave(l.id, status, comments[l.id]);
      setExiting(null);
      toast.show(
        status === "Approved"
          ? `✓ ${name}'s ${l.days}-day leave approved — balance now ${Math.max(0, (empOf(l.employeeId)?.leaveBalance ?? 0) - l.days)}`
          : `${name}'s request declined, kindly`,
        () => { revertLeave(l.id); toast.show(`Undone — ${name}'s request is pending again, balance restored`); },
      );
    }, 380);
  };

  function exportCsv() {
    downloadCsv(`${org.id}-leave.csv`, [
      ["Employee", "Type", "From", "To", "Working days", "Status", "Reason", "Requested", "Decision comment", "Decided by"],
      ...sorted.map((l) => [empOf(l.employeeId)?.name ?? l.employeeId, l.type, l.from, l.to, l.days,
        l.status, l.reason, l.requestedOn, l.decisionComment ?? "", l.decidedBy ?? ""]),
    ]);
    toast.show(`⬇ ${sorted.length} leave requests exported`);
  }

  const badge = (s: LeaveRequest["status"]) =>
    s === "Approved" ? "badge" : s === "Rejected" ? "badge red" : "badge amber";

  return (
    <Shell>
      <div className="page-head">
        <div>
          <span className="eyebrow">{org.name} · {org.leavePolicyDays} days a year</span>
          <h1>{t(lang, "leave")}</h1>
          <p>{pending} waiting for a decision · weekends never charged against a balance.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn secondary" onClick={exportCsv}>{t(lang, "exportCsv")} ⬇</button>
          <button className="btn" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Close form" : <>{t(lang, "requestLeave")} <span className="arr">+</span></>}
          </button>
        </div>
      </div>

      <section className="card panel" style={{ marginBottom: 20 }}>
        <div className="cal-head">
          <div>
            <h2>{monthName} — who&apos;s away?</h2>
            <p className="panel-sub" style={{ marginBottom: 0 }}>Warmer squares, emptier office. Hover a day for names.</p>
          </div>
          <div className="cal-nav">
            <button className="btn small secondary" onClick={() => moveMonth(-1)} aria-label="Previous month">←</button>
            <button className="btn small secondary" onClick={() => setCursor({ y: 2026, m: 11 })}>Dec 2026</button>
            <button className="btn small secondary" onClick={() => moveMonth(1)} aria-label="Next month">→</button>
          </div>
        </div>
        <div className="heat" key={`${org.id}-${cursor.y}-${cursor.m}`} role="img"
          aria-label={`Leave heatmap for ${monthName} at ${org.name}`}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span className="dow" key={d}>{d}</span>)}
          {Array.from({ length: firstDow }).map((_, i) => <span key={`blank-${i}`} />)}
          {heat.map((h, i) => (
            <span key={h.day}
              className={`cell${h.count >= 3 ? " l3" : h.count === 2 ? " l2" : h.count === 1 ? " l1" : ""}${h.iso === DEMO_TODAY ? " today" : ""}`}
              style={{ animationDelay: `${i * 22}ms` }}
              title={h.count
                ? `${monthName.split(" ")[0]} ${h.day}: ${h.names.join(", ")} away${h.pendingCount ? ` (${h.pendingCount} pending)` : ""}`
                : `${monthName.split(" ")[0]} ${h.day}: everyone in`}>
              {h.day}
            </span>
          ))}
        </div>
        <div className="heat-legend">
          <span><i style={{ background: "#eee2c8" }} />Everyone in</span>
          <span><i style={{ background: "var(--sage-soft)" }} />1 away</span>
          <span><i style={{ background: "var(--sage)" }} />2 away</span>
          <span><i style={{ background: "var(--clay)" }} />3+ away</span>
          <span>◻ outlined = today (17 Dec)</span>
        </div>
      </section>

      {showForm && (
        <form className="card form-panel" onSubmit={submit}>
          <h2 style={{ fontSize: 23, marginBottom: 6 }}>New leave request</h2>
          <p className="panel-sub">Working days only — the form does the weekend maths and checks the balance before you send.</p>
          <div className="form-grid">
            <div className="field"><label htmlFor="l-emp">Employee</label>
              <select id="l-emp" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                <option value="">Select employee…</option>
                {orgEmployees.map((e) => <option key={e.id} value={e.id}>{e.name} — {e.leaveBalance} days left</option>)}
              </select></div>
            <div className="field"><label htmlFor="l-type">Leave type</label>
              <select id="l-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as LeaveRequest["type"] })}>
                {["Annual", "Sick", "Casual", "Unpaid"].map((x) => <option key={x}>{x}</option>)}
              </select></div>
            <div className="field"><label htmlFor="l-from">From</label>
              <input id="l-from" type="date" required value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} /></div>
            <div className="field"><label htmlFor="l-to">To</label>
              <input id="l-to" type="date" required value={form.to} min={form.from} onChange={(e) => setForm({ ...form, to: e.target.value })} /></div>
            <div className="field full"><label htmlFor="l-reason">Reason &amp; cover</label>
              <textarea id="l-reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Briefly, why this leave and who covers the work…" /></div>
          </div>

          <div className={`leave-maths${overBalance ? " bad" : ""}`} role="status">
            {chosen ? (
              <>
                <b>{wd} working day{wd === 1 ? "" : "s"}</b> for {chosen.name}
                {form.type === "Unpaid"
                  ? " · unpaid, balance untouched"
                  : <> · balance {chosen.leaveBalance} → <b>{balanceAfter}</b> days</>}
                {overBalance && <span className="maths-warn"> — that&apos;s more than {chosen.name.split(" ")[0]} has left. Shorten the trip or switch to Unpaid.</span>}
                {wd === 0 && <span className="maths-warn"> — those dates are only a weekend.</span>}
              </>
            ) : "Pick an employee to see the balance maths."}
          </div>

          {overlaps.length > 0 && (
            <div className="overlap-warn" role="alert">
              <b>Heads up — overlap{overlaps.length > 1 ? "s" : ""}:</b>
              <ul>
                {overlaps.map((l) => (
                  <li key={l.id}>
                    {empOf(l.employeeId)?.name} ({empOf(l.employeeId)?.department}) is {l.status.toLowerCase()} away {fmtDate(l.from)} → {fmtDate(l.to)}
                    {l.employeeId === chosen?.id ? " — same person, double-booked" : ""}
                  </li>
                ))}
              </ul>
              <label className="check-line">
                <input type="checkbox" checked={overlapOk} onChange={(e) => setOverlapOk(e.target.checked)} />
                {samePersonOverlap ? "I know — send it anyway" : "Cover is sorted — send it anyway"}
              </label>
            </div>
          )}

          <button className="btn clay" type="submit" disabled={overBalance || wd === 0}>
            Submit request ({wd} working day{wd === 1 ? "" : "s"}) <span className="arr">→</span>
          </button>
        </form>
      )}

      <div className="chip-row" role="group" aria-label="Filter by status">
        {(["All", "Pending", "Approved", "Rejected"] as const).map((s) => (
          <button key={s} className={`chip${statusFilter === s ? " on" : ""}`} onClick={() => setStatusFilter(s)}>
            {s}{s !== "All" ? ` (${orgLeave.filter((l) => l.status === s).length})` : ""}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="card panel empty-state">
          <h2>{statusFilter === "All" ? "No leave requests yet" : `No ${statusFilter.toLowerCase()} requests`}</h2>
          <p className="panel-sub">
            {statusFilter === "Pending"
              ? "Inbox zero. Everyone who asked has an answer — enjoy it while it lasts."
              : `Requests for ${org.name} will appear here.`}
          </p>
          {statusFilter !== "All" && <button className="btn secondary" onClick={() => setStatusFilter("All")}>Show everything</button>}
        </div>
      ) : sorted.map((l) => {
        const emp = empOf(l.employeeId);
        const src = emp ? portrait(emp.id, 200) : null;
        return (
          <article className={`card leave-card${exiting === l.id ? " exiting" : ""}`} key={l.id}>
            {src
              // eslint-disable-next-line @next/next/no-img-element
              ? <img className="avatar" style={{ width: 56, height: 56 }} src={src} alt={emp?.name ?? ""} />
              : <span className="avatar avatar-fallback alt" style={{ width: 56, height: 56 }}>{initials(emp?.name ?? "?")}</span>}
            <div className="grow">
              <strong style={{ fontSize: 17 }}>{emp?.name ?? "Former employee"}</strong>{" "}
              <span className={badge(l.status)}>{l.status}</span>
              <div className="muted" style={{ fontSize: 14.5 }}>
                {l.type} leave · {fmtDate(l.from)} → {fmtDate(l.to)} · {l.days} working {l.days === 1 ? "day" : "days"}
                {emp ? ` · balance ${emp.leaveBalance} days` : ""} · requested {fmtDate(l.requestedOn)}
              </div>
              <div style={{ marginTop: 5 }}>{l.reason}</div>
              {l.decisionComment && (
                <div className="decision-note">
                  “{l.decisionComment}”{l.decidedBy ? <span> — {l.decidedBy}</span> : null}
                </div>
              )}
              {l.status === "Pending" && (
                <input className="comment-input" aria-label={`Comment for ${emp?.name ?? "employee"}'s request`}
                  placeholder="Add a kind word with your decision (optional)…"
                  value={comments[l.id] ?? ""}
                  onChange={(e) => setComments({ ...comments, [l.id]: e.target.value })} />
              )}
            </div>
            {l.status === "Pending" && (
              <div className="leave-actions">
                <button className="btn small" onClick={() => decide(l, "Approved")}>{t(lang, "approve")}</button>
                <button className="btn small danger" onClick={() => decide(l, "Rejected")}>{t(lang, "reject")}</button>
              </div>
            )}
          </article>
        );
      })}
      <Toast toast={toast.toast} onUndo={toast.onUndo} undoLabel={t(lang, "undo")} />
    </Shell>
  );
}
