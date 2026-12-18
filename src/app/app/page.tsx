"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Counter, Toast, useToast } from "@/components/fx";
import { portrait } from "@/lib/photos";
import { fmtDate, initials, useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { daysUntilBirthday, fmtBirthday, tenure } from "@/lib/util";

const barColors = ["", "clay", "mustard", "sage", "clay", "mustard"];
const presenceDot: Record<string, string> = {
  "In office": "#1e563f", WFH: "#dfa53a", "On leave": "#c05f36", "Off today": "#b9b29a",
};

export default function Dashboard() {
  const { org, orgEmployees, orgLeave, lang, decideLeave, revertLeave, checkedInAt, checkIn } = useStore();
  const toast = useToast();
  const [exiting, setExiting] = useState<string | null>(null);
  const [donutOn, setDonutOn] = useState(false);
  const [hoverDept, setHoverDept] = useState<string | null>(null);

  const departments = [...new Set(orgEmployees.map((e) => e.department))];
  const pending = orgLeave.filter((l) => l.status === "Pending");
  const inToday = orgEmployees.filter((e) => e.presence === "In office" || e.presence === "WFH");
  const baseAttendance = orgEmployees.length
    ? orgEmployees.reduce((sum, e) => sum + e.attendance, 0) / orgEmployees.length : 0;
  const attendance = Math.min(99.9, baseAttendance + (checkedInAt ? 0.3 : 0));
  const byDept = departments
    .map((d) => ({
      d,
      n: orgEmployees.filter((e) => e.department === d).length,
      att: orgEmployees.filter((e) => e.department === d)
        .reduce((s, e, _, arr) => s + e.attendance / arr.length, 0),
    }))
    .sort((a, b) => b.n - a.n);
  const maxDept = Math.max(1, ...byDept.map((x) => x.n));
  const empOf = (id: string) => orgEmployees.find((e) => e.id === id);
  const joinedSinceSep = orgEmployees.filter((e) => e.joined >= "2026-09-01").length;

  const celebrations = useMemo(() => {
    const out: { name: string; what: string; when: string; inDays: number; id: string }[] = [];
    for (const e of orgEmployees) {
      const bd = daysUntilBirthday(e.birthday);
      if (bd <= 45) out.push({ id: e.id + "b", name: e.name, what: "🎂 birthday", when: fmtBirthday(e.birthday), inDays: bd });
      const j = new Date(e.joined + "T00:00:00");
      const anniv = `${String(j.getMonth() + 1).padStart(2, "0")}-${String(j.getDate()).padStart(2, "0")}`;
      const ad = daysUntilBirthday(anniv);
      if (ad <= 45 && tenure(e.joined).includes("y"))
        out.push({ id: e.id + "a", name: e.name, what: `✿ ${tenure(e.joined).replace(" here", "")} at ${org.name}`, when: fmtBirthday(anniv), inDays: ad });
    }
    return out.sort((a, b) => a.inDays - b.inDays).slice(0, 5);
  }, [orgEmployees, org.name]);

  const r = 52, c = 2 * Math.PI * r;
  useEffect(() => {
    setDonutOn(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setDonutOn(true)));
    return () => cancelAnimationFrame(id);
  }, [org.id, checkedInAt]);

  const decide = (id: string, name: string, status: "Approved" | "Rejected") => {
    setExiting(id);
    window.setTimeout(() => {
      decideLeave(id, status);
      setExiting(null);
      toast.show(
        status === "Approved" ? `✓ ${name}'s leave approved — balance updated` : `${name}'s request declined`,
        () => { revertLeave(id); toast.show(`Undone — ${name}'s request is pending again`); },
      );
    }, 380);
  };

  const face = (id: string, name: string, size = 46) => {
    const src = portrait(id, 200);
    return src
      // eslint-disable-next-line @next/next/no-img-element
      ? <img className="avatar" style={{ width: size, height: size }} src={src} alt={name} />
      : <span className="avatar avatar-fallback" style={{ width: size, height: size }}>{initials(name)}</span>;
  };

  return (
    <Shell>
      <div className="page-head">
        <div>
          <span className="eyebrow">{org.name} · {org.city} · Thu 17 Dec</span>
          <h1>{t(lang, "welcome")}</h1>
          <p>{inToday.length} of {orgEmployees.length} around today · {pending.length} leave decision{pending.length === 1 ? "" : "s"} waiting on you.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className={`btn ${checkedInAt ? "secondary" : "clay"}`} disabled={!!checkedInAt}
            onClick={() => { checkIn(); toast.show("✓ Checked in — attendance donut nudged up"); }}>
            {checkedInAt ? `✓ ${t(lang, "checkedIn")} · ${checkedInAt}` : t(lang, "checkIn")}
          </button>
          <Link href="/app/employees" className="btn">{t(lang, "addEmployee")} <span className="arr">→</span></Link>
        </div>
      </div>

      <div className="stat-grid stagger">
        <div className="card stat tint-sage"><div className="label">{t(lang, "headcount")}</div>
          <div className="value"><Counter to={orgEmployees.length} /></div>
          <div className="note">{joinedSinceSep ? `+${joinedSinceSep} since September` : "steady since September"}</div></div>
        <div className="card stat tint-clay"><div className="label">{t(lang, "presence")}</div>
          <div className="value"><Counter to={inToday.length} /><span style={{ fontSize: 22, color: "var(--muted)" }}>/{orgEmployees.length}</span></div>
          <div className="note">{orgEmployees.filter((e) => e.presence === "On leave").map((e) => e.name.split(" ")[0]).join(", ") || "nobody"} on leave</div></div>
        <div className="card stat tint-mustard"><div className="label">{t(lang, "pendingLeave")}</div>
          <div className="value"><Counter to={pending.length} /></div>
          <div className="note">{pending.reduce((s, l) => s + l.days, 0)} working days requested</div></div>
        <div className="card stat tint-forest"><div className="label" style={{ color: "var(--mustard)" }}>{t(lang, "attendance")}</div>
          <div className="value"><Counter to={attendance} decimals={1} suffix="%" /></div>
          <div className="note">{checkedInAt ? "includes your check-in just now" : "December flu and all"}</div></div>
      </div>

      <div className="dash-grid">
        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <section className="card panel">
            <h2>{t(lang, "presence")}</h2>
            <p className="panel-sub">As of this morning at {org.name} — part-timers and leave included, honestly.</p>
            {orgEmployees.map((e) => (
              <div className="list-row" key={e.id}>
                {face(e.id, e.name, 42)}
                <span className="grow"><b>{e.name}</b><span>{e.presenceNote}</span></span>
                <span className="presence-pill">
                  <i style={{ background: presenceDot[e.presence] }} aria-hidden />{e.presence}
                </span>
              </div>
            ))}
          </section>

          <section className="card panel">
            <h2>{t(lang, "deptBreakdown")}</h2>
            <p className="panel-sub">Hover a bar for its attendance; click through to the people.</p>
            {byDept.map((x, i) => (
              <Link className="bar-row bar-link" key={x.d} href={`/app/employees?dept=${encodeURIComponent(x.d)}`}
                onMouseEnter={() => setHoverDept(x.d)} onMouseLeave={() => setHoverDept(null)}
                title={`${x.d}: ${x.n} people, ${x.att.toFixed(1)}% attendance`}>
                <span>{x.d}</span>
                <span className="bar-track">
                  <span className={`bar-fill ${barColors[i % barColors.length]}`}
                    style={{ width: donutOn ? `${(x.n / maxDept) * 100}%` : "0%", transitionDelay: `${i * 110}ms` }} />
                </span>
                <strong>{hoverDept === x.d ? `${x.att.toFixed(0)}%` : x.n}</strong>
              </Link>
            ))}
          </section>
        </div>

        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <section className="card panel" style={{ textAlign: "center" }}>
            <h2>{t(lang, "attendance")}</h2>
            <div className="donut-wrap">
              <svg width="168" height="168" viewBox="0 0 140 140" role="img"
                aria-label={`Attendance ${attendance.toFixed(1)} percent`}>
                <circle cx="70" cy="70" r={r} fill="none" stroke="#eee2c8" strokeWidth="15" />
                <circle className="donut-arc" cx="70" cy="70" r={r} fill="none" stroke="#1e563f"
                  strokeWidth="15" strokeLinecap="round" strokeDasharray={c}
                  strokeDashoffset={donutOn ? c - (attendance / 100) * c : c}
                  transform="rotate(-90 70 70)" />
                <text x="70" y="70" textAnchor="middle" fontSize="25" fontWeight="800" fill="#173f2c"
                  fontFamily="var(--font-display)">{attendance.toFixed(1)}%</text>
                <text x="70" y="90" textAnchor="middle" fontSize="10.5" fill="#6b7263">last 30 days</text>
              </svg>
            </div>
            <p className="panel-sub" style={{ marginBottom: 0 }}>
              {checkedInAt
                ? `You checked in at ${checkedInAt} — that's the extra 0.3%.`
                : "Not checked in yet today. The button up top fixes that."}
            </p>
          </section>

          <section className="card panel">
            <h2>{t(lang, "pendingApprovals")}</h2>
            <p className="panel-sub">{pending.length ? "Decide here — every decision can be undone from the toast." : t(lang, "noPending")}</p>
            {pending.slice(0, 3).map((l) => {
              const emp = empOf(l.employeeId);
              return (
                <div className={`list-row${exiting === l.id ? " exiting" : ""}`} key={l.id}
                  style={exiting === l.id ? { animation: "rowOut .38s var(--ease) both", overflow: "hidden" } : undefined}>
                  {face(l.employeeId, emp?.name ?? "?")}
                  <span className="grow"><b>{emp?.name ?? "Former employee"}</b>
                    <span>{l.type} · {fmtDate(l.from)} → {fmtDate(l.to)} ({l.days} working d)</span></span>
                  <span style={{ display: "flex", gap: 6 }}>
                    <button className="btn small" onClick={() => decide(l.id, emp?.name ?? "Employee", "Approved")}>{t(lang, "approve")}</button>
                    <button className="btn small danger" onClick={() => decide(l.id, emp?.name ?? "Employee", "Rejected")}>{t(lang, "reject")}</button>
                  </span>
                </div>
              );
            })}
            {pending.length > 0 && (
              <Link href="/app/leave" className="nav-link" style={{ fontWeight: 800, color: "var(--forest-2)", display: "inline-block", marginTop: 8 }}>
                Open the leave queue →
              </Link>
            )}
          </section>

          <section className="card panel">
            <h2>{t(lang, "birthdays")}</h2>
            <p className="panel-sub">Next 45 days at {org.name}. Cake fund responsibly.</p>
            {celebrations.length === 0
              ? <p className="muted" style={{ margin: 0 }}>Nothing in the next 45 days. Suspiciously quiet.</p>
              : celebrations.map((c) => (
                <div className="list-row" key={c.id}>
                  <span className="grow"><b>{c.name}</b><span>{c.what}</span></span>
                  <span className="badge amber">{c.inDays === 0 ? "today!" : c.inDays === 1 ? "tomorrow" : `${c.when} · in ${c.inDays}d`}</span>
                </div>
              ))}
          </section>
        </div>
      </div>
      <Toast toast={toast.toast} onUndo={toast.onUndo} undoLabel={t(lang, "undo")} />
    </Shell>
  );
}
