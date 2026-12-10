"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Dashboard", icon: "⚽" },
  { href: "/trends", label: "Trend Radar", icon: "🔥" },
  { href: "/standings", label: "League Tables", icon: "🏆" },
  { href: "/backtest", label: "Backtest Lab", icon: "🌳" },
];

export default function Sidebar({ generatedAt }: { generatedAt?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const updatedLabel = generatedAt
    ? new Date(generatedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    : "";

  return (
    <>
      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Toggle menu"
        className="md:hidden"
        style={{
          position: "fixed", top: "16px", left: "16px", zIndex: 60,
          width: "40px", height: "40px", borderRadius: "8px",
          backgroundColor: "var(--bg-sidebar)", border: "1px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "18px", color: "var(--text-primary)", cursor: "pointer",
        }}
      >
        {open ? "✕" : "☰"}
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="md:hidden"
          style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 40 }}
        />
      )}

      <aside
        className={`${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        style={{
          width: "256px",
          position: "fixed",
          top: 0, left: 0, bottom: 0,
          backgroundColor: "var(--bg-sidebar)",
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          zIndex: 50,
          transition: "transform 0.2s ease",
        }}
      >
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid var(--border)" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <div style={{
              width: "38px", height: "38px", borderRadius: "10px",
              background: "linear-gradient(135deg, var(--accent-green), #0ea5e9)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "19px",
            }}>⚽</div>
            <div>
              <div style={{ fontWeight: 900, fontSize: "15px", color: "var(--text-primary)", letterSpacing: "-0.2px" }}>
                FootyApp AI
              </div>
              <div style={{ fontSize: "11px", color: "var(--accent-green)", fontWeight: 600 }}>
                UCL • Europa • Top 5
              </div>
            </div>
          </Link>
        </div>

        <nav style={{ flex: 1, padding: "14px 12px", overflowY: "auto" }}>
          {navItems.map(({ href, label, icon }) => {
            const active =
              href === "/"
                ? pathname === "/" || pathname.startsWith("/matches")
                : pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "11px 12px",
                  borderRadius: "8px",
                  marginBottom: "4px",
                  textDecoration: "none",
                  fontSize: "14px",
                  fontWeight: active ? 700 : 500,
                  color: active ? "var(--text-primary)" : "var(--text-secondary)",
                  backgroundColor: active ? "rgba(0, 208, 132, 0.14)" : "transparent",
                  borderLeft: active ? "3px solid var(--accent-green)" : "3px solid transparent",
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontSize: "16px" }}>{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "14px 16px", borderTop: "1px solid var(--border)", fontSize: "11px", color: "var(--text-muted)" }}>
          <div style={{ fontWeight: 700, color: "var(--text-secondary)", marginBottom: "2px" }}>Auto-Refreshed Every 6h</div>
          {updatedLabel && <div>Last sync: {updatedLabel}</div>}
          <div style={{ marginTop: "4px", fontSize: "10px" }}>2023–27 • 7 Competitions • DraftKings Odds</div>
        </div>
      </aside>
    </>
  );
}
