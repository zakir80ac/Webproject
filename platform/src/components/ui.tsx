import type { ReactNode } from "react";

export function Kpi({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="kpi">
      <span>{label}</span>
      <b>{value}</b>
      {note ? <span>{note}</span> : null}
    </div>
  );
}

export function Card({ title, sub, span = 6, children }: { title: string; sub?: string; span?: 4 | 6 | 8 | 12; children: ReactNode }) {
  return (
    <section className={`card ${span === 6 ? "" : "w" + span}`}>
      <h2>{title}</h2>
      {sub ? <p className="sub">{sub}</p> : <div style={{ height: 8 }} />}
      {children}
    </section>
  );
}

export function Bars({ rows, format }: { rows: { label: string; value: number; color?: string }[]; format: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="bar" key={r.label}>
          <span>{r.label}</span>
          <div className="t">
            <div className="f" style={{ width: `${Math.max(r.value ? 2 : 0, (r.value / max) * 100)}%`, background: r.color }} />
          </div>
          <span className="v">{format(r.value)}</span>
        </div>
      ))}
    </div>
  );
}

const TONE: Record<string, string> = {
  active: "var(--good)", live: "var(--good)", paid: "var(--good)", running: "var(--good)", succeeded: "var(--good)",
  onboarding: "var(--s1)", publishing: "var(--warn)", queued: "var(--warn)", initializing: "var(--warn)", sent: "var(--warn)", draft: "var(--mute)",
  paused: "var(--s2)", failed: "var(--bad)", overdue: "var(--bad)", cancelled: "var(--mute)", off: "var(--mute)",
};

export function Status({ value, label }: { value: string; label?: string }) {
  return (
    <span className="pill">
      <span className="dot" style={{ background: TONE[value] ?? "var(--mute)" }} />
      {label ?? value}
    </span>
  );
}

export function Notice({ ok, error }: { ok?: string; error?: string }) {
  if (error) return <p className="msg err" role="alert">{error}</p>;
  if (ok) return <p className="msg" role="status">{ok}</p>;
  return null;
}
