"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import {
  EURO_LEAGUES,
  fmtAmerican,
  fmtKickoff,
  type EuroDashboardSnapshot,
} from "@/lib/types";
import {
  FormPills,
  LeagueFilterBar,
  RotationBadge,
  StakesBadge,
  TeamLogo,
  TierBadge,
} from "./EuroBadges";

export default function EuroDashboardClient({ data }: { data: EuroDashboardSnapshot }) {
  const [league, setLeague] = useState<string>("ALL");
  const [market, setMarket] = useState<string>("ALL");

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: data.matchups.length };
    for (const lg of EURO_LEAGUES) {
      if (lg !== "ALL") map[lg] = data.matchups.filter(m => m.league === lg).length;
    }
    return map;
  }, [data.matchups]);

  const plays = useMemo(() => {
    let list = data.recommended_plays || [];
    if (league !== "ALL") list = list.filter(p => p.league === league);
    if (market !== "ALL") list = list.filter(p => p.market === market);
    return list;
  }, [data.recommended_plays, league, market]);

  const previewMatchups = useMemo(() => {
    const list = league === "ALL" ? data.matchups : data.matchups.filter(m => m.league === league);
    return list.slice(0, 6);
  }, [data.matchups, league]);

  const bm = data.backtest?.best_models;

  return (
    <div>
      {/* Hero Banner matching WC & MLS aesthetic */}
      <div className="hero-banner">
        <div className="hero-banner-content">
          <div>
            <div style={{ fontSize: "12px", fontWeight: 800, letterSpacing: "2px", color: "var(--accent-green)", textTransform: "uppercase" }}>
              Multi-Model Prediction &amp; Trend Engine
            </div>
            <div style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1.08, margin: "4px 0" }}>
              Europe Top 5 <span style={{ color: "var(--accent-gold)" }}>&amp; UCL</span>
            </div>
            <div style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "1px", color: "var(--text-secondary)" }}>
              Champions League â€¢ Premier League â€¢ La Liga â€¢ Serie A â€¢ Bundesliga â€¢ Ligue 1
            </div>
          </div>
          <div className="hero-trophy-wrap">
            <div className="hero-trophy">ðŸŒ</div>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <div className="card" style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>4-Season Dataset</div>
          <div style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)", marginTop: "4px" }}>
            {data.summary.total_historical_matches.toLocaleString()}
          </div>
          <div style={{ fontSize: "11px", color: "var(--accent-green)" }}>2023â€“24 to 2026â€“27</div>
        </div>
        <div className="card" style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>Upcoming Slate</div>
          <div style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)", marginTop: "4px" }}>
            {data.summary.upcoming_fixtures}
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Across all 6 leagues</div>
        </div>
        <div className="card" style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>EV+ Plays</div>
          <div style={{ fontSize: "24px", fontWeight: 900, color: "var(--accent-green)", marginTop: "4px" }}>
            {data.summary.recommended_plays}
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{data.summary.strong_plays} A/A+ Value Plays</div>
        </div>
        <div className="card" style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>Best 1X2 Model</div>
          <div style={{ fontSize: "15px", fontWeight: 800, color: "#7dd3fc", marginTop: "8px" }}>{bm?.winner?.model_name || "Blended"}</div>
          <div style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "2px" }}>
            Acc {bm?.winner?.accuracy_pct}% â€¢ LL {bm?.winner?.log_loss}
          </div>
        </div>
        <div className="card col-span-2 lg:col-span-1" style={{ padding: "14px 16px" }}>
          <div style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>Best Totals / BTTS</div>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "var(--accent-gold)", marginTop: "8px" }}>
            O/U: {bm?.totals?.model_name}
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "2px" }}>
            BTTS: {bm?.btts?.model_name} ({bm?.btts?.accuracy_pct}%)
          </div>
        </div>
      </div>

      {/* League Filter */}
      <div style={{ marginBottom: "20px" }}>
        <LeagueFilterBar selected={league} onSelect={setLeague} counts={counts} />
      </div>

      {/* Recommended Plays Section */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "14px" }}>
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: "var(--text-primary)" }}>ðŸŽ¯ Backtest-Backed Recommended Plays</h2>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Model fair probabilities vs live Vegas lines (DraftKings) with Quarter-Kelly unit sizing.
          </p>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {["ALL", "1X2", "Total Goals", "BTTS"].map(m => (
            <button
              key={m}
              onClick={() => setMarket(m)}
              style={{
                padding: "5px 11px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, cursor: "pointer",
                border: market === m ? "1px solid var(--accent-purple)" : "1px solid var(--border)",
                backgroundColor: market === m ? "rgba(124, 92, 252, 0.2)" : "var(--bg-card)",
                color: market === m ? "var(--text-primary)" : "var(--text-secondary)",
              }}
            >
              {m === "ALL" ? "All Markets" : m}
            </button>
          ))}
        </div>
      </div>

      {plays.length === 0 ? (
        <div className="card" style={{ padding: "36px", textAlign: "center", color: "var(--text-muted)", fontSize: "13px", marginBottom: "28px" }}>
          No EV+ plays match this filter right now. Try switching to All 6 Leagues or inspect Upcoming Matchups below.
        </div>
      ) : (
        <div style={{ display: "grid", gap: "12px", marginBottom: "28px" }}>
          {plays.slice(0, 18).map((p, idx) => (
            <Link
              key={`${p.event_id}-${p.selection}-${idx}`}
              href={`/matches/${p.event_id}`}
              className="card fixture-row"
              style={{ padding: "16px", textDecoration: "none", display: "block" }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "14px" }}>
                <div style={{ flex: "1 1 300px" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                    <TierBadge tier={p.tier} />
                    <span style={{ padding: "2px 7px", borderRadius: "6px", fontSize: "10px", fontWeight: 700, backgroundColor: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                      {p.league_name}
                    </span>
                    <span style={{ padding: "2px 7px", borderRadius: "6px", fontSize: "10px", fontWeight: 700, backgroundColor: "rgba(56,189,248,0.14)", color: "#7dd3fc" }}>
                      {p.market}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{fmtKickoff(p.kickoff)}</span>
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)" }}>
                    {p.selection}{" "}
                    <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>in {p.matchup}</span>
                  </div>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>{p.rationale}</p>
                  {p.caution && <div style={{ fontSize: "11px", color: "#ff8592", fontWeight: 700, marginTop: "4px" }}>âš ï¸ {p.caution}</div>}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "10px", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 700 }}>
                      Vegas ({p.provider})
                    </div>
                    <div style={{ fontSize: "16px", fontWeight: 900, color: "var(--text-primary)" }}>{fmtAmerican(p.vegas_odds_american)}</div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Fair: {fmtAmerican(p.fair_odds_american)}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "10px", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 700 }}>Model vs Imp</div>
                    <div style={{ fontSize: "16px", fontWeight: 900, color: "var(--accent-green)" }}>
                      {p.model_prob}%{" "}
                      <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 500 }}>
                        vs {p.implied_prob !== null ? `${p.implied_prob}%` : "â€”"}
                      </span>
                    </div>
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#00d084" }}>
                      Edge +{p.edge_pct}% {p.ev_pct !== null ? `â€¢ EV +${p.ev_pct}%` : ""}
                    </div>
                  </div>
                  <div style={{
                    padding: "8px 12px", borderRadius: "10px", textAlign: "center", minWidth: "62px",
                    backgroundColor: "rgba(0, 208, 132, 0.14)", border: "1px solid rgba(0, 208, 132, 0.38)",
                  }}>
                    <div style={{ fontSize: "9px", textTransform: "uppercase", fontWeight: 800, color: "var(--accent-green)" }}>Stake</div>
                    <div style={{ fontSize: "16px", fontWeight: 900, color: "var(--accent-green)" }}>{p.units}u</div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Upcoming Slate Preview */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <h2 style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)" }}>âš½ Featured Upcoming Matchups</h2>
        <Link href="/matches" style={{ fontSize: "12px", color: "var(--accent-green)", textDecoration: "none", fontWeight: 700 }}>
          View All {data.matchups.length} Matchups â†’
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {previewMatchups.map(m => {
          const p = m.prediction;
          const ph = (p.home_win_prob * 100).toFixed(0);
          const pd = (p.draw_prob * 100).toFixed(0);
          const pa = (p.away_win_prob * 100).toFixed(0);
          return (
            <Link key={m.event_id} href={`/matches/${m.event_id}`} className="card fixture-row" style={{ padding: "16px", textDecoration: "none", display: "block" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--accent-green)" }}>{m.league_name} â€¢ {fmtKickoff(m.kickoff)}</span>
                <RotationBadge risk={m.home_stakes.rotation_risk === "High" || m.away_stakes.rotation_risk === "High" ? "High" : "Low"} />
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginBottom: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                  <TeamLogo logo={m.home_logo} abbr={m.home_abbr} size={24} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.home_profile.rank ? `#${m.home_profile.rank} ` : ""}{m.home_team}
                    </div>
                    <div style={{ marginTop: "3px" }}><FormPills results={m.home_profile.last5} /></div>
                  </div>
                </div>
                <div style={{ textAlign: "center", flexShrink: 0 }}>
                  <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-gold)" }}>{p.expected_total_goals}g</div>
                  <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>BTTS {(p.btts_prob * 100).toFixed(0)}%</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, textAlign: "right" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.away_team}{m.away_profile.rank ? ` #${m.away_profile.rank}` : ""}
                    </div>
                    <div style={{ marginTop: "3px", display: "flex", justifyContent: "flex-end" }}><FormPills results={m.away_profile.last5} /></div>
                  </div>
                  <TeamLogo logo={m.away_logo} abbr={m.away_abbr} size={24} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: 700, marginBottom: "4px" }}>
                <span style={{ color: "var(--accent-green)" }}>H {ph}%</span>
                <span style={{ color: "var(--accent-gold)" }}>D {pd}%</span>
                <span style={{ color: "#7dd3fc" }}>A {pa}%</span>
              </div>
              <div style={{ display: "flex", height: "6px", borderRadius: "9999px", overflow: "hidden", backgroundColor: "var(--border)", marginBottom: "10px" }}>
                <div style={{ width: `${ph}%`, backgroundColor: "#00d084" }} />
                <div style={{ width: `${pd}%`, backgroundColor: "#f5a623" }} />
                <div style={{ width: `${pa}%`, backgroundColor: "#38bdf8" }} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", fontSize: "11px", color: "var(--text-secondary)" }}>
                <span>ðŸ“‹ {m.scouting_brief.headline}</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  <StakesBadge stakes={m.home_stakes} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

