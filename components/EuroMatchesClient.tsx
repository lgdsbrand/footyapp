"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import {
  EURO_LEAGUES,
  fmtAmerican,
  fmtKickoff,
  type EuroMatchup,
} from "@/lib/types";
import {
  FormPills,
  LeagueFilterBar,
  RotationBadge,
  StakesBadge,
  TeamLogo,
} from "./EuroBadges";

export default function EuroMatchesClient({ matchups }: { matchups: EuroMatchup[] }) {
  const [league, setLeague] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: matchups.length };
    for (const lg of EURO_LEAGUES) {
      if (lg !== "ALL") map[lg] = matchups.filter(m => m.league === lg).length;
    }
    return map;
  }, [matchups]);

  const filtered = useMemo(() => {
    let list = league === "ALL" ? matchups : matchups.filter(m => m.league === league);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(m => m.home_team.toLowerCase().includes(q) || m.away_team.toLowerCase().includes(q));
    }
    return list;
  }, [matchups, league, search]);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "16px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)" }}>âš½ Upcoming Matchups &amp; Projections</h1>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            Win/Draw/Loss %, BTTS %, O/U, exact goal-count distributions, formations, stakes, rotation alerts &amp; scouting briefs. Click any match for full Starting XI pitch boards.
          </p>
        </div>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Filter by team..."
          style={{
            padding: "8px 12px", borderRadius: "8px", fontSize: "13px", minWidth: "200px",
            backgroundColor: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)",
          }}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <LeagueFilterBar selected={league} onSelect={setLeague} counts={counts} />
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
          No upcoming fixtures match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(m => {
            const p = m.prediction;
            const hp = m.home_profile;
            const ap = m.away_profile;
            const v = m.vegas || {};
            const ph = (p.home_win_prob * 100).toFixed(1);
            const pd = (p.draw_prob * 100).toFixed(1);
            const pa = (p.away_win_prob * 100).toFixed(1);
            const maxDist = Math.max(...p.goal_distribution.map(g => g.prob), 1);
            const worstRot =
              m.home_stakes.rotation_risk === "High" || m.away_stakes.rotation_risk === "High"
                ? "High"
                : m.home_stakes.rotation_risk === "Medium" || m.away_stakes.rotation_risk === "Medium"
                  ? "Medium"
                  : "Low";

            return (
              <Link
                key={m.event_id}
                href={`/matches/${m.event_id}`}
                className="card fixture-row"
                style={{ padding: "18px", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}
              >
                <div>
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "6px", paddingBottom: "10px", borderBottom: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800, backgroundColor: "rgba(0,208,132,0.16)", color: "var(--accent-green)" }}>
                        {m.league_name}
                      </span>
                      <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{fmtKickoff(m.kickoff)}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                      {m.plays.length > 0 && (
                        <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800, backgroundColor: "rgba(124,92,252,0.22)", color: "#c4b5fd" }}>
                          ðŸŽ¯ {m.plays[0].selection}
                        </span>
                      )}
                      <RotationBadge risk={worstRot} />
                    </div>
                  </div>

                  {/* Teams Row */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "10px", alignItems: "center", padding: "12px 0" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <TeamLogo logo={m.home_logo} abbr={m.home_abbr} size={28} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {hp.rank ? <span style={{ color: "var(--accent-green)", marginRight: "4px" }}>#{hp.rank}</span> : null}
                            {m.home_team}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                            {hp.overall.record} ({hp.overall.pts} pts) {m.home_lineup.formation ? `â€¢ ${m.home_lineup.formation}` : ""}
                          </div>
                        </div>
                      </div>
                      <div style={{ marginTop: "6px", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                        <FormPills results={hp.last5} />
                        <StakesBadge stakes={m.home_stakes} />
                      </div>
                    </div>

                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--text-muted)" }}>VS</div>
                      <div style={{ fontSize: "12px", fontWeight: 900, color: "var(--accent-gold)", marginTop: "2px" }}>{p.expected_total_goals}g</div>
                    </div>

                    <div style={{ minWidth: 0, textAlign: "right" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "8px" }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {m.away_team}
                            {ap.rank ? <span style={{ color: "#7dd3fc", marginLeft: "4px" }}>#{ap.rank}</span> : null}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                            {m.away_lineup.formation ? `${m.away_lineup.formation} â€¢ ` : ""}{ap.overall.record} ({ap.overall.pts} pts)
                          </div>
                        </div>
                        <TeamLogo logo={m.away_logo} abbr={m.away_abbr} size={28} />
                      </div>
                      <div style={{ marginTop: "6px", display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "6px", alignItems: "center" }}>
                        <StakesBadge stakes={m.away_stakes} />
                        <FormPills results={ap.last5} />
                      </div>
                    </div>
                  </div>

                  {/* 1X2 Bar */}
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: 700, marginBottom: "5px" }}>
                      <span style={{ color: "var(--accent-green)" }}>Home {ph}% ({fmtAmerican(v.home_ml)})</span>
                      <span style={{ color: "var(--accent-gold)" }}>Draw {pd}% ({fmtAmerican(v.draw_ml)})</span>
                      <span style={{ color: "#7dd3fc" }}>Away {pa}% ({fmtAmerican(v.away_ml)})</span>
                    </div>
                    <div style={{ display: "flex", height: "7px", borderRadius: "9999px", overflow: "hidden", backgroundColor: "var(--border)" }}>
                      <div style={{ width: `${ph}%`, backgroundColor: "#00d084" }} />
                      <div style={{ width: `${pd}%`, backgroundColor: "#f5a623" }} />
                      <div style={{ width: `${pa}%`, backgroundColor: "#38bdf8" }} />
                    </div>
                  </div>

                  {/* BTTS / O/U + Mini Goal Distribution */}
                  <div style={{ display: "grid", gridTemplateColumns: "5fr 7fr", gap: "10px", alignItems: "center", padding: "10px 12px", borderRadius: "10px", backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)", marginBottom: "10px" }}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                        <span style={{ color: "var(--text-muted)" }}>BTTS Yes</span>
                        <strong style={{ color: p.btts_prob >= 0.56 ? "var(--accent-green)" : "var(--text-primary)" }}>{(p.btts_prob * 100).toFixed(1)}%</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                        <span style={{ color: "var(--text-muted)" }}>Over 2.5</span>
                        <strong style={{ color: p.over_25_prob >= 0.55 ? "var(--accent-gold)" : "var(--text-primary)" }}>{(p.over_25_prob * 100).toFixed(1)}%</strong>
                      </div>
                      <div style={{ fontSize: "10px", color: "var(--text-secondary)" }}>
                        O1.5: {(p.over_15_prob * 100).toFixed(0)}% â€¢ O3.5: {(p.over_35_prob * 100).toFixed(0)}%
                        {v.ou_line ? ` â€¢ Line ${v.ou_line}` : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", borderLeft: "1px solid var(--border)", paddingLeft: "10px" }}>
                      {p.goal_distribution.map(g => {
                        const hPct = Math.max(12, Math.round((g.prob / maxDist) * 100));
                        return (
                          <div key={g.goals} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                            <span style={{ fontSize: "9px", color: "var(--text-muted)" }}>{g.prob.toFixed(0)}%</span>
                            <div style={{ width: "100%", height: "34px", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                              <div style={{ width: "78%", height: `${hPct}%`, borderRadius: "3px 3px 0 0", backgroundColor: ["3", "4", "5+"].includes(g.goals) ? "#00d084" : "#7c5cfc" }} />
                            </div>
                            <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--text-secondary)" }}>{g.goals}g</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Scouting Brief */}
                  <div style={{ padding: "8px 10px", borderRadius: "8px", backgroundColor: "rgba(124, 92, 252, 0.07)", border: "1px solid rgba(124, 92, 252, 0.18)" }}>
                    <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-green)", marginBottom: "2px" }}>ðŸ“‹ {m.scouting_brief.headline}</div>
                    <div style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{m.scouting_brief.bullets[0]}</div>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid var(--border)", fontSize: "11px" }}>
                  <span style={{ color: "var(--text-muted)" }}>XI: <strong style={{ color: "var(--text-secondary)" }}>{m.home_lineup.source_label}</strong></span>
                  <span style={{ color: "var(--accent-purple)", fontWeight: 700 }}>Lineups, Pitch &amp; Trends â†’</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

