"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }),
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal${seen ? " in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Counter({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const dur = 1100;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      setVal(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <span>{val.toFixed(decimals)}{suffix}</span>;
}

interface ToastState { msg: string; undo?: () => void; key: number }

export function Toast({ toast, onUndo, undoLabel = "Undo" }: {
  toast: ToastState | null; onUndo: () => void; undoLabel?: string;
}) {
  if (!toast) return null;
  return (
    <div className="toast" role="status" key={toast.key}>
      <span>{toast.msg}</span>
      {toast.undo && (
        <button className="toast-undo" onClick={onUndo}>{undoLabel}</button>
      )}
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = (msg: string, undo?: () => void) => {
    window.clearTimeout(timer.current);
    setToast({ msg, undo, key: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), undo ? 6500 : 3400);
  };
  const onUndo = () => {
    toast?.undo?.();
    window.clearTimeout(timer.current);
    setToast(null);
  };
  return { toast, show, onUndo };
}
