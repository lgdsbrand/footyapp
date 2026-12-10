"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const navItems = [
  { href: "/", label: "Dashboard", desc: "Daily matches, lineups & top plays" },
  { href: "/trends", label: "Trend Radar", desc: "Hot O/U, BTTS & form streaks" },
  { href: "/standings", label: "League Tables", desc: "All 7 live tables & zones" },
  { href: "/backtest", label: "Backtest Lab", desc: "Model tournament & feature importance" },
];

export default function TopNav({ generatedAt }: { generatedAt?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentItem =
    navItems.find(item =>
      item.href === "/"
        ? pathname === "/" || pathname.startsWith("/matches")
        : pathname === item.href || pathname.startsWith(item.href + "/")
    ) || navItems[0];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const updatedLabel = generatedAt
    ? new Date(generatedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    : "";

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backgroundColor: "rgba(10, 10, 20, 0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6"
        style={{
          height: "60px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        {/* Brand */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "9px",
              background: "linear-gradient(135deg, var(--accent-green), #0ea5e9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 18px rgba(0, 208, 132, 0.3)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#061a14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9.5" />
              <polygon points="12,7 16,10 14.5,14.8 9.5,14.8 8,10" fill="#061a14" />
              <line x1="12" y1="2.5" x2="12" y2="7" />
              <line x1="21" y1="9" x2="16" y2="10" />
              <line x1="18" y1="19.5" x2="14.5" y2="14.8" />
              <line x1="6" y1="19.5" x2="9.5" y2="14.8" />
              <line x1="3" y1="9" x2="8" y2="10" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: "15px", color: "var(--text-primary)", letterSpacing: "-0.2px", lineHeight: 1.1 }}>
              FootyApp <span style={{ color: "var(--accent-green)" }}>AI</span>
            </div>
            <div style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: 600 }}>
              UCL • Europa • Top 5
            </div>
          </div>
        </Link>

        {/* Right Side: Sync badge + Dropdown Navigation Menu */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {updatedLabel && (
            <span className="hidden sm:inline-flex" style={{
              alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--text-muted)",
              padding: "4px 10px", borderRadius: "9999px", backgroundColor: "var(--bg-card)", border: "1px solid var(--border)",
            }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "var(--accent-green)", display: "inline-block" }} />
              Synced {updatedLabel}
            </span>
          )}

          <div ref={menuRef} style={{ position: "relative" }}>
            <button
              onClick={() => setOpen(v => !v)}
              aria-expanded={open}
              aria-haspopup="menu"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "10px",
                backgroundColor: open ? "rgba(0, 208, 132, 0.14)" : "var(--bg-card)",
                border: open ? "1px solid var(--accent-green)" : "1px solid var(--border)",
                color: "var(--text-primary)",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2.4" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
              <span>{currentItem.label}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.15s ease" }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {open && (
              <div
                role="menu"
                style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 8px)",
                  width: "260px",
                  backgroundColor: "#111127",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  padding: "6px",
                  boxShadow: "0 18px 40px rgba(0, 0, 0, 0.65)",
                  zIndex: 60,
                }}
              >
                {navItems.map(item => {
                  const active =
                    item.href === "/"
                      ? pathname === "/" || pathname.startsWith("/matches")
                      : pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      style={{
                        display: "block",
                        padding: "10px 12px",
                        borderRadius: "8px",
                        textDecoration: "none",
                        backgroundColor: active ? "rgba(0, 208, 132, 0.14)" : "transparent",
                        borderLeft: active ? "3px solid var(--accent-green)" : "3px solid transparent",
                        marginBottom: "2px",
                        transition: "background-color 0.15s",
                      }}
                    >
                      <div style={{ fontSize: "13px", fontWeight: 800, color: active ? "var(--accent-green)" : "var(--text-primary)" }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "1px" }}>
                        {item.desc}
                      </div>
                    </Link>
                  );
                })}
                {updatedLabel && (
                  <div className="sm:hidden" style={{ padding: "8px 12px 4px", marginTop: "4px", borderTop: "1px solid var(--border)", fontSize: "10px", color: "var(--text-muted)" }}>
                    Last sync: {updatedLabel} • 7 Competitions
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
