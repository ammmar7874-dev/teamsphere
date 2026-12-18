"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Shell";
import { photos, portrait } from "@/lib/photos";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@teamsphere.app");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Enter the demo email and password shown below.");
      return;
    }
    localStorage.setItem("teamsphere-session", email);
    router.push("/app");
  }

  return (
    <div className="auth-wrap">
      <div className="auth-visual">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photos.friendsLaughing} alt="Teammates laughing together" />
        <div className="float-chip chip-a" style={{ top: 34, left: 34 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={portrait("e5", 200) ?? ""} alt="Zainab Ali" />
          <span><b>Zainab Ali</b><span>HR Manager · Lahore</span></span>
        </div>
        <div className="cap">
          <h2>Two companies. <em className="serif">One</em> front door.</h2>
          <p style={{ color: "#e7efdf" }}>Verda Health in Lahore and Fernway Studio across Europe are both waiting inside.</p>
        </div>
      </div>
      <div className="auth-side">
        <form className="auth-card" onSubmit={submit}>
          <Logo />
          <h1>Welcome <em className="serif">back</em></h1>
          <p className="muted" style={{ marginTop: 0 }}>Sign in to your organizations&apos; workspace.</p>
          <div className="demo-box">
            Demo account — email <code>demo@teamsphere.app</code>, password <code>demo1234</code>.
            No sign-up, no card, nothing to install.
          </div>
          <div className="field">
            <label htmlFor="email">Work email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          </div>
          {error && <p role="alert" style={{ color: "var(--red)", fontWeight: 700 }}>{error}</p>}
          <button className="btn" style={{ width: "100%", justifyContent: "center" }} type="submit">
            Sign in to demo <span className="arr">→</span>
          </button>
          <p className="muted" style={{ fontSize: 14.5, textAlign: "center", marginBottom: 0 }}>
            <Link href="/" className="nav-link">← Back to home</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
