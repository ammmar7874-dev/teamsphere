"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Shell";
import { Counter, Reveal } from "@/components/fx";
import { photos, portrait } from "@/lib/photos";
import { organizations, seedEmployees, seedLeave } from "@/lib/seed";
import { daysUntilBirthday, fmtBirthday, returnDate, tenure, workingDays } from "@/lib/util";

const presenceDot: Record<string, string> = {
  "In office": "#1e563f", WFH: "#dfa53a", "On leave": "#c05f36", "Off today": "#b9b29a",
};

export default function Landing() {
  const verda = organizations[0];
  const fernway = organizations[1];
  const verdaPeople = seedEmployees.filter((e) => e.orgId === "verda");
  const fernwayPeople = seedEmployees.filter((e) => e.orgId === "fernway");
  const board = [verdaPeople[0], verdaPeople[4], verdaPeople[2], verdaPeople[3], verdaPeople[5]];

  // live Lahore clock — eyebrow, headline weekday and board header always agree
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  const pkt = (opts: Intl.DateTimeFormatOptions) =>
    now ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", ...opts }).format(now) : "";
  const weekday = pkt({ weekday: "long" }) || "Today";
  const eyebrow = now
    ? `${weekday} ${pkt({ day: "numeric", month: "long" })}, ${pkt({ hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase()} PKT · Lahore`
    : "This morning · Lahore";
  const clock = now ? pkt({ hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase() : "—";
  const attendance = verdaPeople.reduce((sum, e) => sum + e.attendance, 0) / verdaPeople.length;

  // birthday / anniversary ribbon, computed from the seed
  const ribbon = useMemo(() => {
    const items: string[] = [];
    for (const e of seedEmployees) {
      const d = daysUntilBirthday(e.birthday);
      if (d <= 45) items.push(`🎂 ${e.name.split(" ")[0]} · ${fmtBirthday(e.birthday)}${d === 0 ? " · today!" : d <= 7 ? ` · in ${d} days` : ""}`);
      const joined = new Date(e.joined + "T00:00:00");
      const anniv = `${String(joined.getMonth() + 1).padStart(2, "0")}-${String(joined.getDate()).padStart(2, "0")}`;
      const ad = daysUntilBirthday(anniv);
      if (ad <= 45 && tenure(e.joined).includes("y"))
        items.push(`✿ ${e.name.split(" ")[0]} · ${tenure(e.joined).replace(" here", "")} at ${e.orgId === "verda" ? "Verda" : "Fernway"} · ${fmtBirthday(anniv)}`);
    }
    return items.length ? items : ["🎂 No birthdays this month — suspiciously quiet"];
  }, []);

  // leave-policy playground
  const [leaveDays, setLeaveDays] = useState(6);
  const [leaveFrom, setLeaveFrom] = useState("2026-12-24");
  const [policyOrg, setPolicyOrg] = useState(verda);
  const backOn = returnDate(leaveFrom, leaveDays);
  const spanDays = workingDays(leaveFrom, "2026-12-31");

  // pricing calculator
  const [headcount, setHeadcount] = useState(12);
  const [companies, setCompanies] = useState(2);
  const monthly = headcount <= 10 && companies === 1 ? 0 : headcount * 4;

  const wall = [
    seedEmployees[4], seedEmployees[13], seedEmployees[2], seedEmployees[16],
    seedEmployees[7], seedEmployees[11], seedEmployees[14], seedEmployees[0],
  ];

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          <nav>
            <a href="#morning" className="nav-link hide-sm">This morning</a>
            <a href="#companies" className="nav-link hide-sm">The companies</a>
            <a href="#leave" className="nav-link hide-sm">Leave maths</a>
            <a href="#people" className="nav-link hide-sm">People</a>
            <Link href="/login" className="nav-link">Sign in</Link>
            <Link href="/login" className="btn small">Open demo <span className="arr">→</span></Link>
          </nav>
        </div>
      </header>

      {/* ---------- morning scene: copy left, layered photo + presence right ---------- */}
      <section className="hero monday" id="morning">
        <div className="hero-copy">
          <span className="eyebrow">{eyebrow}</span>
          <h1>
            <span className="line"><span>{weekday} at Verda</span></span>
            <span className="line"><span>starts with <em className="serif">who&apos;s in,</em></span></span>
            <span className="line"><span>not a spreadsheet.</span></span>
          </h1>
          <p className="lead">
            Zainab opens TeamSphere with her chai: who&apos;s in the Gulberg office, who&apos;s
            online from Karachi, whose leave still needs a yes — and Berlin is one switch away.
          </p>
          <div className="hero-cta">
            <Link href="/login" className="btn">Open the live demo <span className="arr">→</span></Link>
            <a href="#leave" className="btn secondary">See how leave works</a>
          </div>
          <div className="hero-proof">
            <span className="avatar-stack" aria-hidden>
              {[verdaPeople[4], verdaPeople[0], fernwayPeople[0], verdaPeople[2], fernwayPeople[5]].map((e, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={e.id} className="avatar" style={{ width: 40, height: 40, ["--i" as string]: i }} src={portrait(e.id, 160) ?? ""} alt="" />
              ))}
            </span>
            <p><b>Verda Health</b> (Lahore) and <b>Fernway Studio</b> (Berlin) run their people on it — demo login is on the sign-in page, nothing to pay.</p>
          </div>
          <div className="hero-stats">
            <span><b><Counter to={seedEmployees.length} /></b> people, two companies</span>
            <span><b><Counter to={attendance} decimals={1} suffix="%" /></b> attendance, flu included</span>
            <span><b>EN / اردو</b> labels, one toggle</span>
          </div>
        </div>

        <div className="hero-visual2">
          <svg className="hero-route" viewBox="0 0 600 680" fill="none" aria-hidden>
            <path d="M70 120 C 220 40, 420 90, 505 210 S 470 520, 300 590" stroke="#c05f36" strokeWidth="2.5" strokeDasharray="2 10" strokeLinecap="round" opacity=".55" />
            <circle cx="70" cy="120" r="6" fill="#c05f36" />
            <circle cx="300" cy="590" r="6" fill="#1e563f" />
          </svg>
          <div className="hero-blob2" aria-hidden />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-arch2" src={photos.teamLaptops} alt="The Verda team working around laptops in the Lahore office" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-photo-sm2" src={photos.friendsLaughing} alt="Teammates laughing together after standup" loading="lazy" />
          <div className="spin-badge2" aria-hidden>
            <svg viewBox="0 0 100 100">
              <defs><path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text><textPath href="#circ">PEOPLE FIRST · TEAMSPHERE · PEOPLE FIRST ·</textPath></text>
            </svg>
            <span className="core">✿</span>
          </div>
          <div className="float-chip2 chip-birthday">
            <span className="chip-ic" aria-hidden>🎂</span>
            <span><b>Daniyal turns 27 Saturday</b><span>cake fund 400 short</span></span>
          </div>
          <div className="float-chip2 chip-leave">
            <span className="chip-ic green" aria-hidden>✓</span>
            <span><b>Hamza&apos;s Murree leave</b><span>approved · back 29 Dec</span></span>
          </div>

          <div className="presence-board" aria-label="Presence board preview">
            <div className="pb-head">
              <strong>Verda Health — this morning</strong>
              <span className="badge"><span className="dot" aria-hidden />{clock} PKT</span>
            </div>
            {board.map((e, i) => (
              <div className="pb-row" key={e.id} style={{ animationDelay: `${350 + i * 120}ms` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="avatar" style={{ width: 42, height: 42 }} src={portrait(e.id, 160) ?? ""} alt={e.name} />
                <span className="grow"><b>{e.name}</b><span>{e.presenceNote}</span></span>
                <span className={`presence-pill pill-${e.presence.replace(" ", "-").toLowerCase()}`}>
                  <i style={{ background: presenceDot[e.presence] }} aria-hidden />{e.presence}
                </span>
              </div>
            ))}
            <div className="pb-foot">
              <span><Counter to={verdaPeople.filter((e) => e.presence === "In office").length} /> in the Gulberg office</span>
              <span><Counter to={verdaPeople.filter((e) => e.presence === "WFH").length} /> from home</span>
              <span><Counter to={seedLeave.filter((l) => l.orgId === "verda" && l.status === "Pending").length} /> leave decisions waiting</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- birthday ribbon (replaces the slogan marquee) ---------- */}
      <div className="marquee ribbon" aria-label="Upcoming birthdays and work anniversaries">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <span key={half}>
              {ribbon.map((r) => <span key={r}>{r} <i>✿</i></span>)}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- the two companies, as stories ---------- */}
      <section className="section" id="companies">
        <Reveal>
          <span className="eyebrow">Two tenants, two temperaments</span>
          <h2>Same login. <em className="serif">Different</em> mornings.</h2>
        </Reveal>

        <div className="story">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="story-photo arch" src={photos.teamLaptops} alt="The Verda team around laptops in the Lahore office" />
          </Reveal>
          <Reveal delay={120}>
            <span className="badge">Lahore · since 2021 · {verda.leavePolicyDays} leave days a year</span>
            <h3 className="story-title">Verda Health, above the pharmacy</h3>
            <p>{verda.story}</p>
            <ul className="story-facts">
              <li><b>{verdaPeople.length} people</b> across Lahore, Karachi, Islamabad, Multan, Faisalabad — and Ruth in Dublin</li>
              <li>Attendance last 30 days: <b>{(verdaPeople.reduce((s, e) => s + e.attendance, 0) / verdaPeople.length).toFixed(1)}%</b> — December flu included</li>
              <li>Shanza does payroll part-time, Tue/Thu. The calendar knows. Nobody books her on a Monday any more.</li>
            </ul>
            <Link href="/login" className="btn secondary">Open Verda in the demo <span className="arr">→</span></Link>
          </Reveal>
        </div>

        <div className="story flip">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="story-photo blob" src={photos.workshop} alt="A Fernway critique session with sticky notes" />
          </Reveal>
          <Reveal delay={120}>
            <span className="badge amber">Berlin + remote · since 2023 · {fernway.leavePolicyDays} leave days a year</span>
            <h3 className="story-title">Fernway Studio, five kitchen tables</h3>
            <p>{fernway.story}</p>
            <ul className="story-facts">
              <li><b>{fernwayPeople.length} people</b> in Berlin, Hamburg, Munich, Amsterdam, Madrid, Gothenburg — and Omar &amp; Iqra in Pakistan</li>
              <li>German-style {fernway.leavePolicyDays}-day allowance, tracked per person, halves and all</li>
              <li>Greta writes copy Mon/Wed/Fri and deletes every exclamation mark. The roster respects her days.</li>
            </ul>
            <Link href="/login" className="btn secondary">Flip to Fernway inside <span className="arr">→</span></Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- leave-policy playground ---------- */}
      <section className="tenant-band leave-lab" id="leave">
        <Reveal>
          <span className="eyebrow" style={{ color: "var(--mustard)" }}>Try the leave maths</span>
          <h2 style={{ fontSize: "clamp(32px,4.4vw,50px)", margin: "14px 0 12px" }}>
            Weekends don&apos;t <em className="serif">eat</em> your balance.
          </h2>
          <p className="sub">
            This is the same working-day calculation the demo uses. Drag the days, move the start
            date — Saturdays and Sundays are never charged.
          </p>
        </Reveal>
        <div className="seg" data-idx={policyOrg.id === "fernway" ? 1 : 0} role="group" aria-label="Policy">
          <span className="thumb" aria-hidden />
          {organizations.map((o) => (
            <button key={o.id} className={o.id === policyOrg.id ? "on" : ""} aria-pressed={o.id === policyOrg.id}
              onClick={() => setPolicyOrg(o)}>{o.name} · {o.leavePolicyDays}d/yr</button>
          ))}
        </div>
        <div className="lab-grid">
          <div className="lab-controls">
            <label htmlFor="lab-days">Working days off: <b>{leaveDays}</b></label>
            <input id="lab-days" type="range" min={1} max={policyOrg.leavePolicyDays} value={leaveDays}
              onChange={(e) => setLeaveDays(Number(e.target.value))} />
            <label htmlFor="lab-from">First day away</label>
            <input id="lab-from" type="date" value={leaveFrom} min="2026-12-17" max="2027-03-31"
              onChange={(e) => setLeaveFrom(e.target.value)} />
            <p className="lab-hint">
              Starting {new Date(leaveFrom + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} —
              that&apos;s {spanDays} working days left in December alone.
            </p>
          </div>
          <div className="lab-result" key={`${leaveDays}-${leaveFrom}-${policyOrg.id}`}>
            <div><span>Balance after</span><b>{policyOrg.leavePolicyDays - leaveDays} days</b></div>
            <div><span>Back at your desk</span><b>{new Date(backOn + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</b></div>
            <div><span>Weekend days saved</span><b>{Math.max(0, Math.round((new Date(backOn).getTime() - new Date(leaveFrom).getTime()) / 86400000) - leaveDays)}</b></div>
            <p>
              {leaveDays >= policyOrg.leavePolicyDays
                ? "The whole year's allowance in one go. Bold. Zainab would like a word about cover."
                : leaveDays >= 10
                  ? "A proper break. Whoever covers for you gets named in the request — that's the house rule."
                  : "Short and sweet. Approval usually lands before the chai goes cold."}
            </p>
          </div>
        </div>
      </section>

      {/* ---------- people wall ---------- */}
      <section className="section" id="people">
        <Reveal>
          <span className="eyebrow">The wall of faces</span>
          <h2>Directories are <em className="serif">people,</em> not rows.</h2>
          <p className="sub">A few of the twenty inside the demo — tenure, birthdays, and the small print that makes a roster feel human.</p>
        </Reveal>
        <div className="people-wall">
          {wall.map((e, i) => (
            <Reveal key={e.id} delay={(i % 4) * 90}>
              <article className={`wall-card${i % 3 === 2 ? " plain" : ""}`}>
                {i % 3 !== 2 && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={portrait(e.id, 700) ?? ""} alt={`Portrait of ${e.name}`} loading="lazy" />
                )}
                <div className="wall-body">
                  <h3>{e.name}</h3>
                  <p className="wall-title">{e.title} · {e.orgId === "verda" ? "Verda" : "Fernway"}</p>
                  <p className="wall-note">“{e.note}”</p>
                  <div className="emp-meta">
                    <span className="badge grey">{tenure(e.joined)}</span>
                    <span className="badge grey">🎂 {fmtBirthday(e.birthday)}</span>
                    <span className="badge grey">⌖ {e.location}</span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- pricing calculator ---------- */}
      <section className="section calc" id="pricing">
        <Reveal>
          <span className="eyebrow">Pricing, without the table</span>
          <h2>Slide to your <em className="serif">actual</em> size.</h2>
          <p className="sub">Free while you&apos;re one company of ten or fewer. After that it&apos;s $4 a person — the demo itself runs on free infrastructure either way.</p>
        </Reveal>
        <div className="calc-card">
          <div className="lab-controls dark">
            <label htmlFor="calc-people">People across your companies: <b>{headcount}</b></label>
            <input id="calc-people" type="range" min={3} max={120} value={headcount}
              onChange={(e) => setHeadcount(Number(e.target.value))} />
            <label>Companies under one login</label>
            <div className="chip-row" style={{ marginBottom: 0 }}>
              {[1, 2, 3, 5].map((n) => (
                <button key={n} className={`chip${companies === n ? " on" : ""}`} onClick={() => setCompanies(n)}>
                  {n} {n === 1 ? "company" : "companies"}
                </button>
              ))}
            </div>
          </div>
          <div className="calc-result" key={monthly}>
            <span className="calc-amount">${monthly}</span>
            <span className="muted">per month{monthly === 0 ? " — free tier covers you" : ` for ${headcount} people in ${companies} ${companies === 1 ? "company" : "companies"}`}</span>
            <p>
              {monthly === 0
                ? "Directory, leave queue and EN/اردو labels included. Grow past ten and we'll talk."
                : "Roles matrix, attendance, CSV export and per-company policies included — no per-company surcharge."}
            </p>
            <Link href="/login" className="btn clay">Try it with the demo data <span className="arr">→</span></Link>
          </div>
        </div>
        <blockquote className="mini-quote">
          “I approve Lahore leave in the morning and check Berlin&apos;s roster after lunch.
          It finally feels like one company — even though it&apos;s two.”
          <cite>— Zainab Ali, People Lead at Verda (fictional, but she'd say it)</cite>
        </blockquote>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <div className="giant">TeamSphere</div>
          <div className="footer-row">
            <Logo />
            <span>A full-stack portfolio project by Muhammad Ammar Amjad. People are fictional; photos via Unsplash.</span>
            <Link href="/login" className="btn clay small">Open demo <span className="arr">→</span></Link>
          </div>
        </div>
      </footer>
    </>
  );
}
