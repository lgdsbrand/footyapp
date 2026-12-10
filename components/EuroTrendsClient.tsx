"use client";
import { useState, useMemo } from "react";
import type { EuroTrendItem } from "@/lib/types";
import { FormPills, LeagueFilterBar, TeamLogo } from "./EuroBadges";

const CATEGORIES = ["ALL", "Over 2.5 Goals", "Under 2.5 Goals", "BTTS Yes", "Hot Form"];

export default function EuroTrendsClient({ trends }: { trends: EuroTrendItem[] }) {
  const [league, setLeague] = useState("ALL");
  const [category, setCategory] = useState("ALL");

  const filtered = useMemo(() => {
    let list = trends || [];
    if (league !== "ALL") list = list.filter(t => t.league === league);
    if (category !== "ALL") list = list.filter(t => t.category === category);
    return list;
  }, [trends, league, category]);

  const catStyle = (c: string) => {
    if (c === "Over 2.5 Goals") return { bg: "rgba(245,166,35,0.18)", color: "#fbbf24" };
    if (c === "Under 2.5 Goals") return { bg: "rgba(56,189,248,0.18)", color: "#7dd3fc" };
    if (c === "BTTS Yes") return { bg: "rgba(0,208,132,0.18)", color: "#00d084" };
    return { bg: "rgba(255,71,87,0.18)", color: "#ff8592" };
  };

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)" }}>ðŸ”¥ Cross-League Trend Radar</h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Hottest rolling 10-game Over/Under goals, BTTS, and win/unbeaten streaks across the Top 5 European Leagues &amp; Champions League.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
        <LeagueFilterBar selected={league} onSelect={setLeague} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              style={{
                padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, cursor: "pointer",
                border: category === c ? "1px solid var(--accent-purple)" : "1px solid var(--border)",
                backgroundColor: category === c ? "rgba(124,92,252,0.22)" : "var(--bg-card)",
                color: category === c ? "var(--text-primary)" : "var(--text-secondary)",
              }}
            >
              {c === "ALL" ? "All Trend Types" : c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
          No strong trends match this filter right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t, i) => {
            const st = catStyle(t.category);
            return (
              <div key={`${t.league}-${t.team}-${t.category}-${i}`} className="card" style={{ padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                    <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800, backgroundColor: st.bg, color: st.color }}>
                      {t.category}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600 }}>{t.league_name}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                      <TeamLogo logo={t.logo} abbr={t.team} size={22} />
                      <span style={{ fontSize: "15px", fontWeight: 800, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {t.rank ? `#${t.rank} ` : ""}{t.team}
                      </span>
                    </div>
                    <span style={{ fontSize: "13px", fontWeight: 900, color: "var(--accent-green)", flexShrink: 0 }}>{t.stat}</span>
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.45 }}>{t.detail}</p>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid var(--border)" }}>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Record: <strong style={{ color: "var(--text-primary)" }}>{t.record}</strong>
                  </span>
                  <FormPills results={t.last5} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

