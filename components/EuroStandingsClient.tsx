"use client";
import { useState, useMemo } from "react";
import { EURO_LEAGUE_LABELS, type EuroTableRow } from "@/lib/types";
import { FormPills, LeagueFilterBar, TeamLogo } from "./EuroBadges";

export default function EuroStandingsClient({ tables }: { tables: Record<string, EuroTableRow[]> }) {
  const [league, setLeague] = useState("EPL");
  const rows = tables?.[league] || [];

  const legend = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of rows) {
      if (r.zone) map.set(r.zone, r.zone_color || "#7c5cfc");
    }
    return Array.from(map.entries());
  }, [rows]);

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)" }}>ðŸ† League Tables &amp; Qualification Zones</h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Live standings across all 6 competitions with Overall, Home &amp; Away W-D-L splits, Last 5 form, Club Elo, and rolling O2.5 / BTTS hit rates.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
        <LeagueFilterBar selected={league} onSelect={setLeague} excludeAll />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
          {legend.map(([zone, color]) => (
            <span key={zone} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--text-secondary)" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "2px", backgroundColor: color }} />
              {zone}
            </span>
          ))}
        </div>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", backgroundColor: "rgba(124,92,252,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 800, fontSize: "15px" }}>{EURO_LEAGUE_LABELS[league]} Table ({rows.length} Clubs)</span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>2026â€“27 Season</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "780px" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                <th style={{ padding: "10px 12px", textAlign: "left" }}>#</th>
                <th style={{ padding: "10px 8px", textAlign: "left" }}>Club</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>GP</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>W-D-L</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>Home</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>Away</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>GF:GA</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>GD</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>PTS</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>Elo</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>O2.5 (L10)</th>
                <th style={{ padding: "10px 6px", textAlign: "center" }}>BTTS (L10)</th>
                <th style={{ padding: "10px 12px", textAlign: "right" }}>Last 5</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.team}-${r.rank}`} style={{ borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", fontSize: "12px" }}>
                  <td style={{ padding: "10px 12px", fontWeight: 800, color: "var(--text-secondary)", whiteSpace: "nowrap" }}>
                    <span style={{ display: "inline-block", width: "4px", height: "16px", borderRadius: "2px", backgroundColor: r.zone_color || "transparent", marginRight: "8px", verticalAlign: "middle" }} />
                    {r.rank}
                  </td>
                  <td style={{ padding: "10px 8px", fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <TeamLogo logo={r.logo} abbr={r.abbr} size={20} />
                      <span>{r.team}</span>
                    </div>
                  </td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "var(--text-secondary)" }}>{r.played}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", fontWeight: 700, color: "var(--text-primary)" }}>{r.record}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "var(--text-muted)" }}>{r.home_record}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "var(--text-muted)" }}>{r.away_record}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "var(--text-secondary)" }}>{r.gf}:{r.ga}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", fontWeight: 700, color: r.gd > 0 ? "var(--accent-green)" : r.gd < 0 ? "#ff6b7a" : "var(--text-muted)" }}>
                    {r.gd > 0 ? `+${r.gd}` : r.gd}
                  </td>
                  <td style={{ padding: "10px 6px", textAlign: "center", fontWeight: 900, fontSize: "14px", color: "var(--text-primary)" }}>{r.points}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "#7dd3fc", fontWeight: 600 }}>{r.elo}</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "var(--accent-gold)" }}>{r.o25_pct}%</td>
                  <td style={{ padding: "10px 6px", textAlign: "center", color: "var(--accent-green)" }}>{r.btts_pct}%</td>
                  <td style={{ padding: "10px 12px", textAlign: "right" }}>
                    <FormPills results={r.last5} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

