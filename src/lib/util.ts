// Shared helpers: working-day maths, tenure, CSV download, demo "today".
// The seeded story is set on Thursday 17 Dec 2026, so presence/birthdays
// are computed against that morning rather than the visitor's clock.
export const DEMO_TODAY = "2026-12-17";

export const parseISO = (iso: string) => new Date(iso + "T00:00:00");
export const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Working days (Mon–Fri) in an inclusive range. 0 if the range is backwards. */
export function workingDays(from: string, to: string): number {
  if (!from || !to || to < from) return 0;
  let n = 0;
  const d = parseISO(from);
  const end = parseISO(to);
  while (d <= end) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) n++;
    d.setDate(d.getDate() + 1);
  }
  return n;
}

/** Date you return to work after taking `days` working days from `from`. */
export function returnDate(from: string, days: number): string {
  const d = parseISO(from);
  let left = days;
  while (left > 0) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) left--;
    if (left > 0) d.setDate(d.getDate() + 1);
  }
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return toISO(d);
}

export function tenure(joined: string): string {
  const start = parseISO(joined);
  const now = parseISO(DEMO_TODAY);
  const months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (months < 1) return "joined this month";
  if (months < 12) return `${months} mo here`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return m ? `${y}y ${m}mo here` : `${y} ${y === 1 ? "year" : "years"} here`;
}

/** Days from DEMO_TODAY until the next occurrence of an MM-DD birthday. */
export function daysUntilBirthday(mmdd: string): number {
  const now = parseISO(DEMO_TODAY);
  let next = parseISO(`${now.getFullYear()}-${mmdd}`);
  if (next < now) next = parseISO(`${now.getFullYear() + 1}-${mmdd}`);
  return Math.round((next.getTime() - now.getTime()) / 86400000);
}

export const fmtBirthday = (mmdd: string) =>
  parseISO(`2026-${mmdd}`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const blob = new Blob(["﻿" + rows.map((r) => r.map(esc).join(",")).join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
