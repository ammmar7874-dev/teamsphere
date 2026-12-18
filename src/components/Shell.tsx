"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { portrait } from "@/lib/photos";
import { initials, useStore } from "@/lib/store";
import { t } from "@/lib/i18n";

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark" aria-hidden>◍</span> TeamSphere
    </span>
  );
}

function OrgSeg() {
  const { orgs, orgId, setOrg } = useStore();
  const idx = Math.max(0, orgs.findIndex((o) => o.id === orgId));
  return (
    <div className="seg light" data-idx={idx} role="group" aria-label="Switch organization">
      <span className="thumb" aria-hidden />
      {orgs.map((o) => (
        <button key={o.id} className={o.id === orgId ? "on" : ""} aria-pressed={o.id === orgId}
          onClick={() => setOrg(o.id)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

function LangToggle() {
  const { lang, setLang } = useStore();
  return (
    <div className="lang-toggle" data-idx={lang === "ur" ? 1 : 0} role="group" aria-label="Language">
      <span className="thumb" aria-hidden />
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
      <button className={lang === "ur" ? "on" : ""} onClick={() => setLang("ur")}>اردو</button>
    </div>
  );
}

interface Hit { kind: "person" | "org" | "page"; title: string; sub: string; orgId?: string; href: string; face?: string | null; initials?: string }

function CommandK({ open, close }: { open: boolean; close: () => void }) {
  const { orgs, employees, lang, setOrg } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) { setQ(""); setCursor(0); window.setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open]);

  const hits = useMemo<Hit[]>(() => {
    const needle = q.trim().toLowerCase();
    const people: Hit[] = employees
      .filter((e) => !e.archived)
      .filter((e) => !needle || [e.name, e.title, e.department, e.location].join(" ").toLowerCase().includes(needle))
      .slice(0, 7)
      .map((e) => ({
        kind: "person" as const, title: e.name,
        sub: `${e.title} · ${orgs.find((o) => o.id === e.orgId)?.name ?? ""} · ${e.presenceNote}`,
        orgId: e.orgId, href: `/app/employees?q=${encodeURIComponent(e.name)}`,
        face: portrait(e.id, 120), initials: initials(e.name),
      }));
    const companies: Hit[] = orgs
      .filter((o) => !needle || o.name.toLowerCase().includes(needle))
      .map((o) => ({ kind: "org" as const, title: o.name, sub: `${o.industry} · ${o.city}`, orgId: o.id, href: "/app" }));
    const pages: Hit[] = [
      { kind: "page" as const, title: t(lang, "leave"), sub: "Approve, request, calendar", href: "/app/leave" },
      { kind: "page" as const, title: t(lang, "roles"), sub: "Permission matrix, clone, reset", href: "/app/roles" },
      { kind: "page" as const, title: t(lang, "settings"), sub: "Company name, leave policy, exports", href: "/app/settings" },
    ].filter((p) => !needle || p.title.toLowerCase().includes(needle));
    return [...people, ...companies, ...pages];
  }, [q, employees, orgs, lang]);

  if (!open) return null;

  const go = (hit: Hit) => {
    if (hit.orgId) setOrg(hit.orgId);
    close();
    router.push(hit.href);
  };

  return (
    <div className="cmdk-backdrop" onClick={close}>
      <div className="cmdk" role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef} value={q} placeholder={t(lang, "search")} aria-label={t(lang, "search")}
          onChange={(e) => { setQ(e.target.value); setCursor(0); }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
            if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(hits.length - 1, c + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
            if (e.key === "Enter" && hits[cursor]) go(hits[cursor]);
          }}
        />
        <div className="cmdk-list">
          {hits.length === 0 && <p className="cmdk-empty">Nobody by that name in either company. Try a department — “Design”, “Engineering”.</p>}
          {hits.map((h, i) => (
            <button key={`${h.kind}-${h.title}-${i}`} className={`cmdk-hit${i === cursor ? " on" : ""}`}
              onMouseEnter={() => setCursor(i)} onClick={() => go(h)}>
              {h.kind === "person"
                ? h.face
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img className="avatar" style={{ width: 38, height: 38 }} src={h.face} alt="" />
                  : <span className="avatar avatar-fallback" style={{ width: 38, height: 38, fontSize: 13 }}>{h.initials}</span>
                : <span className="cmdk-ic" aria-hidden>{h.kind === "org" ? "◍" : "→"}</span>}
              <span className="grow"><b>{h.title}</b><span>{h.sub}</span></span>
              <span className="badge grey">{h.kind === "person" ? "Person" : h.kind === "org" ? "Company" : "Page"}</span>
            </button>
          ))}
        </div>
        <p className="cmdk-foot">↑↓ to move · Enter to open · Esc to close</p>
      </div>
    </div>
  );
}

function Bell() {
  const { orgNotifications, unreadCount, markAllRead, lang } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div className="bell-wrap">
      <button className="bell" aria-label={`${t(lang, "notifications")} (${unreadCount} unread)`}
        aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span aria-hidden>◔</span>
        {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
      </button>
      {open && (
        <>
          <div className="bell-scrim" onClick={() => setOpen(false)} />
          <div className="bell-panel" role="dialog" aria-label={t(lang, "notifications")}>
            <div className="bell-head">
              <strong>{t(lang, "notifications")}</strong>
              {unreadCount > 0 && <button className="link-btn" onClick={markAllRead}>Mark all read</button>}
            </div>
            {orgNotifications.length === 0
              ? <p className="muted" style={{ margin: 0 }}>Quiet here. Leave decisions and birthdays will land in this list.</p>
              : orgNotifications.slice(0, 8).map((n) => (
                <div className={`bell-item${n.read ? "" : " unread"}`} key={n.id}>
                  <span className="grow"><b style={{ fontWeight: n.read ? 600 : 800 }}>{n.text}</b><span>{n.when}</span></span>
                  {!n.read && <span className="dot" aria-hidden />}
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const { org, orgId, lang } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [cmdk, setCmdk] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdk((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = [
    { href: "/app", label: t(lang, "dashboard"), icon: "◈" },
    { href: "/app/employees", label: t(lang, "employees"), icon: "◎" },
    { href: "/app/leave", label: t(lang, "leave"), icon: "▦" },
    { href: "/app/roles", label: t(lang, "roles"), icon: "⬢" },
    { href: "/app/settings", label: t(lang, "settings"), icon: "✿" },
  ];
  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));
  const activeIdx = Math.max(0, nav.findIndex((n) => isActive(n.href)));
  const signOut = () => { localStorage.removeItem("teamsphere-session"); router.push("/"); };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="side-top">
          <Logo />
          <Bell />
        </div>
        <button className="cmdk-btn" onClick={() => setCmdk(true)}>
          <span>{t(lang, "search")}</span><kbd>⌘K</kbd>
        </button>
        <div className="org-switch">
          <label>{t(lang, "switchOrg")}</label>
          <OrgSeg />
          <div className="org-meta" key={org.id}>
            {org.industry} · {org.city} · {org.plan} plan · {org.leavePolicyDays} leave days/yr
          </div>
        </div>
        <nav className="side-nav" aria-label="Workspace">
          <span className="nav-thumb" aria-hidden style={{ transform: `translateY(${activeIdx * 55}px)` }} />
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n.href) ? "active" : ""}>
              <span className="ic" aria-hidden>{n.icon}</span> {n.label}
            </Link>
          ))}
        </nav>
        <div className="side-foot">
          <LangToggle />
          <button className="signout" onClick={signOut}>{t(lang, "signOut")} →</button>
        </div>
      </aside>

      <div>
        <header className="mobile-head">
          <div className="row">
            <Logo />
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button className="bell" aria-label={t(lang, "search")} onClick={() => setCmdk(true)}>
                <span aria-hidden>⌕</span>
              </button>
              <Bell />
            </span>
          </div>
          <OrgSeg />
          <div style={{ marginTop: 10 }}><LangToggle /></div>
        </header>
        <main className="main">
          <div className="page-enter" key={`${orgId}-${pathname}`}>{children}</div>
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Workspace">
        <div className="track" style={{ gridTemplateColumns: `repeat(${nav.length},1fr)` }}>
          <span className="thumb" aria-hidden
            style={{ width: `${100 / nav.length}%`, transform: `translateX(${activeIdx * 100}%)` }} />
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n.href) ? "active" : ""}>{n.label}</Link>
          ))}
        </div>
      </nav>

      <CommandK open={cmdk} close={() => setCmdk(false)} />
    </div>
  );
}
