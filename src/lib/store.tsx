"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  organizations as seedOrgs, seedChangeLog, seedEmployees, seedLeave, seedNotifications, seedPermissions,
} from "./seed";
import type {
  AppNotification, ChangeLogEntry, Employee, Lang, LeaveRequest, Organization,
  PermissionKey, PermissionMatrix, RoleName,
} from "./types";

interface State {
  orgId: string;
  lang: Lang;
  orgs: Organization[];
  employees: Employee[];
  leave: LeaveRequest[];
  permissions: Record<string, PermissionMatrix>;
  notifications: AppNotification[];
  changeLog: ChangeLogEntry[];
  checkins: Record<string, string>; // orgId -> "Thu 17 Dec, 9:04am"
}

const KEY = "teamsphere-demo-v3";
const initial: State = {
  orgId: "verda",
  lang: "en",
  orgs: seedOrgs,
  employees: seedEmployees,
  leave: seedLeave,
  permissions: seedPermissions,
  notifications: seedNotifications,
  changeLog: seedChangeLog,
  checkins: {},
};

const nowLabel = () =>
  new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });

interface Store extends State {
  org: Organization;
  orgEmployees: Employee[]; // active (not archived)
  orgArchived: Employee[];
  orgLeave: LeaveRequest[];
  orgNotifications: AppNotification[];
  unreadCount: number;
  orgChangeLog: ChangeLogEntry[];
  checkedInAt: string | null;
  setOrg: (id: string) => void;
  setLang: (l: Lang) => void;
  addEmployee: (e: Omit<Employee, "id" | "orgId">) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  setArchived: (id: string, archived: boolean) => void;
  decideLeave: (id: string, status: "Approved" | "Rejected", comment?: string) => void;
  revertLeave: (id: string) => void; // back to Pending, refund balance if it was approved
  addLeave: (l: Omit<LeaveRequest, "id" | "orgId" | "status" | "requestedOn">) => void;
  togglePermission: (role: RoleName, key: PermissionKey, label: string) => void;
  cloneRole: (from: RoleName, to: RoleName) => void;
  resetPermissions: () => void;
  updateOrg: (patch: Partial<Organization>) => void;
  markAllRead: () => void;
  checkIn: () => void;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch { /* seed stays */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const value = useMemo<Store>(() => {
    const org = state.orgs.find((o) => o.id === state.orgId) ?? state.orgs[0];
    const notify = (s: State, text: string): AppNotification[] => [
      { id: `n-${Date.now()}`, orgId: s.orgId, text, when: nowLabel(), read: false },
      ...s.notifications,
    ];
    const log = (s: State, text: string): ChangeLogEntry[] => [
      { id: `c-${Date.now()}`, orgId: s.orgId, text, when: nowLabel() },
      ...s.changeLog,
    ];

    return {
      ...state,
      org,
      orgEmployees: state.employees.filter((e) => e.orgId === org.id && !e.archived),
      orgArchived: state.employees.filter((e) => e.orgId === org.id && e.archived),
      orgLeave: state.leave.filter((l) => l.orgId === org.id),
      orgNotifications: state.notifications.filter((n) => n.orgId === org.id),
      unreadCount: state.notifications.filter((n) => n.orgId === org.id && !n.read).length,
      orgChangeLog: state.changeLog.filter((c) => c.orgId === org.id),
      checkedInAt: state.checkins[org.id] ?? null,

      setOrg: (orgId) => setState((s) => ({ ...s, orgId })),
      setLang: (lang) => setState((s) => ({ ...s, lang })),

      addEmployee: (e) =>
        setState((s) => ({
          ...s,
          employees: [{ ...e, id: `e-${Date.now()}`, orgId: s.orgId }, ...s.employees],
          notifications: notify(s, `${e.name} joined ${org.name} (${e.department})`),
        })),
      updateEmployee: (id, patch) =>
        setState((s) => ({
          ...s,
          employees: s.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),
      setArchived: (id, archived) =>
        setState((s) => ({
          ...s,
          employees: s.employees.map((e) => (e.id === id ? { ...e, archived } : e)),
        })),

      decideLeave: (id, status, comment) =>
        setState((s) => {
          const req = s.leave.find((l) => l.id === id);
          const emp = s.employees.find((e) => e.id === req?.employeeId);
          return {
            ...s,
            leave: s.leave.map((l) =>
              l.id === id
                ? { ...l, status, decisionComment: comment?.trim() || undefined, decidedBy: "You (demo admin)" }
                : l),
            employees: s.employees.map((e) =>
              req && e.id === req.employeeId && status === "Approved" && req.status !== "Approved"
                ? { ...e, leaveBalance: Math.max(0, Math.round((e.leaveBalance - req.days) * 2) / 2) }
                : e),
            notifications: req
              ? notify(s, `${emp?.name ?? "Someone"}'s ${req.type.toLowerCase()} leave was ${status.toLowerCase()}`)
              : s.notifications,
          };
        }),
      revertLeave: (id) =>
        setState((s) => {
          const req = s.leave.find((l) => l.id === id);
          return {
            ...s,
            leave: s.leave.map((l) =>
              l.id === id ? { ...l, status: "Pending" as const, decisionComment: undefined, decidedBy: undefined } : l),
            employees: s.employees.map((e) =>
              req && e.id === req.employeeId && req.status === "Approved"
                ? { ...e, leaveBalance: Math.round((e.leaveBalance + req.days) * 2) / 2 }
                : e),
          };
        }),
      addLeave: (l) =>
        setState((s) => {
          const emp = s.employees.find((e) => e.id === l.employeeId);
          return {
            ...s,
            leave: [
              { ...l, id: `l-${Date.now()}`, orgId: s.orgId, status: "Pending" as const, requestedOn: "2026-12-17" },
              ...s.leave,
            ],
            notifications: notify(s, `${emp?.name ?? "Someone"} requested ${l.days} working day${l.days === 1 ? "" : "s"} of ${l.type.toLowerCase()} leave`),
          };
        }),

      togglePermission: (role, key, label) =>
        setState((s) => {
          const turningOn = !s.permissions[s.orgId][role][key];
          return {
            ...s,
            permissions: {
              ...s.permissions,
              [s.orgId]: {
                ...s.permissions[s.orgId],
                [role]: { ...s.permissions[s.orgId][role], [key]: turningOn },
              },
            },
            changeLog: log(s, `You ${turningOn ? "gave" : "removed"} “${label}” ${turningOn ? "to" : "from"} ${role}`),
          };
        }),
      cloneRole: (from, to) =>
        setState((s) => ({
          ...s,
          permissions: {
            ...s.permissions,
            [s.orgId]: { ...s.permissions[s.orgId], [to]: { ...s.permissions[s.orgId][from] } },
          },
          changeLog: log(s, `You cloned ${from}'s permissions onto ${to}`),
        })),
      resetPermissions: () =>
        setState((s) => ({
          ...s,
          permissions: { ...s.permissions, [s.orgId]: structuredClone(seedPermissions[s.orgId]) },
          changeLog: log(s, `You reset ${org.name}'s permissions to the defaults`),
        })),

      updateOrg: (patch) =>
        setState((s) => {
          const current = s.orgs.find((o) => o.id === s.orgId) ?? s.orgs[0];
          const policyDelta =
            patch.leavePolicyDays !== undefined ? patch.leavePolicyDays - current.leavePolicyDays : 0;
          return {
            ...s,
            orgs: s.orgs.map((o) => (o.id === s.orgId ? { ...o, ...patch } : o)),
            // A policy change moves everyone's remaining balance by the same delta.
            employees: policyDelta
              ? s.employees.map((e) =>
                  e.orgId === s.orgId && !e.archived
                    ? { ...e, leaveBalance: Math.max(0, Math.round((e.leaveBalance + policyDelta) * 2) / 2) }
                    : e)
              : s.employees,
            notifications: notify(
              s,
              policyDelta
                ? `Leave policy is now ${patch.leavePolicyDays} days — balances adjusted by ${policyDelta > 0 ? "+" : ""}${policyDelta}`
                : `${patch.name ?? current.name}'s settings were updated`),
          };
        }),

      markAllRead: () =>
        setState((s) => ({
          ...s,
          notifications: s.notifications.map((n) => (n.orgId === s.orgId ? { ...n, read: true } : n)),
        })),
      checkIn: () =>
        setState((s) => ({
          ...s,
          checkins: {
            ...s.checkins,
            [s.orgId]: new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }),
          },
        })),
      resetDemo: () => setState(initial),
    };
  }, [state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export const initials = (name: string) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
