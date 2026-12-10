import Link from "next/link";
import { notFound } from "next/navigation";
import { getMatchupById, getSnapshot } from "@/lib/data";
import { fmtAmerican, fmtKickoff } from "@/lib/types";
import { FormPills, RotationBadge, StakesBadge, TeamLogo, TierBadge } from "@/components/EuroBadges";
import PitchFormation from "@/components/PitchFormation";
import GoalDistributionChart from "@/components/GoalDistributionChart";

export function generateStaticParams() {
  try {
    const snap = getSnapshot();
    const all = [...(snap.matchups || []), ...(snap.recent_results || [])];
    const seen = new Set<string>();
    return all
      .filter(m => {
        const k = String(m.event_id);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map(m => ({ id: String(m.event_id) }));
  } catch {
    return [];
  }
}

export default async function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = getMatchupById(id);
  if (!m) notFound();

  const p = m.prediction;
  const hp = m.home_profile;
  const ap = m.away_profile;
  const v = m.vegas || {};
  const modelNames = Object.keys(p.model_votes?.winner || {});

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <Link href="/matches" style={{ fontSize: "13px", color: "var(--text-muted)", textDecoration: "none", fontWeight: 600 }}>
          ← Back to All Matchups
        </Link>
      </div>

      {/* Match Header Card */}
      <div className="card" style={{ padding: "20px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ padding: "3px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: 800, backgroundColor: "rgba(0,208,132,0.16)", color: "var(--accent-green)" }}>
              {m.league_name}
            </span>
            <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{fmtKickoff(m.kickoff)}</span>
            {m.venue && <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>• {m.venue}</span>}
          </div>
          <RotationBadge risk={m.home_stakes.rotation_risk === "High" || m.away_stakes.rotation_risk === "High" ? "High" : (m.home_stakes.rotation_risk === "Medium" || m.away_stakes.rotation_risk === "Medium" ? "Medium" : "Low")} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: "16px", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <TeamLogo logo={m.home_logo} abbr={m.home_abbr} size={44} />
            <div>
              <div style={{ fontSize: "clamp(16px, 3vw, 22px)", fontWeight: 900, color: "var(--text-primary)" }}>
                {hp.rank ? <span style={{ color: "var(--accent-green)", marginRight: "6px" }}>#{hp.rank}</span> : null}
                {m.home_team}
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
                {hp.overall.record} ({hp.overall.pts} pts, GD {hp.overall.gd >= 0 ? `+${hp.overall.gd}` : hp.overall.gd}) • Elo {hp.elo}
              </div>
              <div style={{ marginTop: "6px", display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                <FormPills results={hp.last5} />
                <StakesBadge stakes={m.home_stakes} />
              </div>
            </div>
          </div>

          <div style={{ textAlign: "center" }}>
            {m.completed && m.home_score !== null && m.home_score !== undefined && m.away_score !== null && m.away_score !== undefined ? (
              <>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-green)", letterSpacing: "0.8px" }}>FINAL ({m.status || "FT"})</div>
                <div style={{ fontSize: "28px", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1.15 }}>
                  {m.home_score} – {m.away_score}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Proj. {p.expected_home_goals}–{p.expected_away_goals}</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-muted)" }}>PROJ. xG</div>
                <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--accent-gold)" }}>
                  {p.expected_home_goals} – {p.expected_away_goals}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Total {p.expected_total_goals}g</div>
              </>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "12px", textAlign: "right" }}>
            <div>
              <div style={{ fontSize: "clamp(16px, 3vw, 22px)", fontWeight: 900, color: "var(--text-primary)" }}>
                {m.away_team}
                {ap.rank ? <span style={{ color: "#7dd3fc", marginLeft: "6px" }}>#{ap.rank}</span> : null}
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
                Elo {ap.elo} • {ap.overall.record} ({ap.overall.pts} pts, GD {ap.overall.gd >= 0 ? `+${ap.overall.gd}` : ap.overall.gd})
              </div>
              <div style={{ marginTop: "6px", display: "flex", justifyContent: "flex-end", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                <StakesBadge stakes={m.away_stakes} />
                <FormPills results={ap.last5} />
              </div>
            </div>
            <TeamLogo logo={m.away_logo} abbr={m.away_abbr} size={44} />
          </div>
        </div>
      </div>

      {/* Recommended Plays for this match */}
      {m.plays && m.plays.length > 0 && (
        <div className="card" style={{ padding: "16px", borderColor: "rgba(0,208,132,0.45)", backgroundColor: "rgba(0,208,132,0.05)" }}>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "var(--accent-green)", marginBottom: "10px" }}>
            🎯 Recommended Plays for This Match
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            {m.plays.map((pl, idx) => (
              <div key={idx} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "8px", backgroundColor: "var(--bg-card)", border: "1px solid var(--border)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" }}>
                    <TierBadge tier={pl.tier} />
                    <strong style={{ fontSize: "14px", color: "var(--text-primary)" }}>{pl.selection}</strong>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>({pl.market})</span>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{pl.rationale}</div>
                  {pl.caution && <div style={{ fontSize: "11px", color: "#ff8592", fontWeight: 700, marginTop: "2px" }}>⚠️ {pl.caution}</div>}
                </div>
                <div style={{ display: "flex", gap: "14px", alignItems: "center", fontSize: "12px" }}>
                  <div><span style={{ color: "var(--text-muted)" }}>Vegas:</span> <strong>{fmtAmerican(pl.vegas_odds_american)}</strong></div>
                  <div><span style={{ color: "var(--text-muted)" }}>Model:</span> <strong style={{ color: "var(--accent-green)" }}>{pl.model_prob}%</strong></div>
                  <div><span style={{ color: "var(--text-muted)" }}>Edge:</span> <strong style={{ color: "var(--accent-green)" }}>+{pl.edge_pct}%</strong></div>
                  <span style={{ padding: "4px 10px", borderRadius: "6px", backgroundColor: "rgba(0,208,132,0.18)", color: "var(--accent-green)", fontWeight: 900 }}>{pl.units}u</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scouting Brief + Stakes & Rotation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2" style={{ padding: "18px" }}>
          <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--accent-green)", marginBottom: "10px" }}>
            📋 What To Expect — {m.scouting_brief.headline}
          </div>
          <ul style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
            {m.scouting_brief.bullets.map((b, i) => <li key={i}>{b}</li>)}
          </ul>
        </div>

        <div className="card" style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--accent-gold)" }}>⚡ Qualification Stakes &amp; Rotation</div>
          <div style={{ fontSize: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
              <strong style={{ color: "var(--text-primary)" }}>{m.home_team}</strong>
              <StakesBadge stakes={m.home_stakes} />
            </div>
            <p style={{ color: "var(--text-secondary)", margin: 0 }}>{m.home_stakes.stakes_reason}</p>
            {m.home_stakes.rotation_reasons.length > 0 && (
              <div style={{ color: "#ff8592", fontWeight: 700, marginTop: "4px" }}>⚠️ {m.home_stakes.rotation_reasons.join("; ")}</div>
            )}
          </div>
          <div style={{ fontSize: "12px", paddingTop: "10px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
              <strong style={{ color: "var(--text-primary)" }}>{m.away_team}</strong>
              <StakesBadge stakes={m.away_stakes} />
            </div>
            <p style={{ color: "var(--text-secondary)", margin: 0 }}>{m.away_stakes.stakes_reason}</p>
            {m.away_stakes.rotation_reasons.length > 0 && (
              <div style={{ color: "#ff8592", fontWeight: 700, marginTop: "4px" }}>⚠️ {m.away_stakes.rotation_reasons.join("; ")}</div>
            )}
          </div>
        </div>
      </div>

      {/* Probabilities + Goal Distribution Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="card lg:col-span-5" style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)" }}>
            Model Probabilities vs Vegas ({v.provider || "No Live Line"})
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div style={{ padding: "10px", borderRadius: "10px", backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
              <div style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>Home Win</div>
              <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--accent-green)" }}>{(p.home_win_prob * 100).toFixed(1)}%</div>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Vegas {fmtAmerican(v.home_ml)}</div>
            </div>
            <div style={{ padding: "10px", borderRadius: "10px", backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
              <div style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>Draw</div>
              <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--accent-gold)" }}>{(p.draw_prob * 100).toFixed(1)}%</div>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Vegas {fmtAmerican(v.draw_ml)}</div>
            </div>
            <div style={{ padding: "10px", borderRadius: "10px", backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
              <div style={{ fontSize: "10px", color: "var(--text-muted)", textTransform: "uppercase" }}>Away Win</div>
              <div style={{ fontSize: "20px", fontWeight: 900, color: "#7dd3fc" }}>{(p.away_win_prob * 100).toFixed(1)}%</div>
              <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Vegas {fmtAmerican(v.away_ml)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2" style={{ fontSize: "12px" }}>
            <div style={{ padding: "9px 10px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)", display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>BTTS Yes</span>
              <strong style={{ color: "var(--accent-green)" }}>{(p.btts_prob * 100).toFixed(1)}%</strong>
            </div>
            <div style={{ padding: "9px 10px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)", display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Over 1.5</span>
              <strong>{(p.over_15_prob * 100).toFixed(1)}%</strong>
            </div>
            <div style={{ padding: "9px 10px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)", display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Over 2.5</span>
              <strong style={{ color: "var(--accent-gold)" }}>{(p.over_25_prob * 100).toFixed(1)}%</strong>
            </div>
            <div style={{ padding: "9px 10px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)", display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Over 3.5 / Vegas</span>
              <strong>{(p.over_35_prob * 100).toFixed(1)}% / {v.ou_line ?? "—"}</strong>
            </div>
          </div>

          <div>
            <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "6px" }}>
              Most Likely Exact Scorelines
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {p.top_scorelines.map(sc => (
                <span key={sc.score} style={{ padding: "4px 10px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)", fontSize: "12px", fontWeight: 800 }}>
                  {sc.score} <span style={{ color: "var(--accent-green)" }}>{sc.prob}%</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card lg:col-span-7" style={{ padding: "18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <span style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)" }}>Probability of Total Goals in Match</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Green = Over 2.5 (3+ Goals)</span>
          </div>
          <GoalDistributionChart data={p.goal_distribution} />
        </div>
      </div>

      {/* Team Records & Trends Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: "Home Team", prof: hp, name: m.home_team },
          { label: "Away Team", prof: ap, name: m.away_team },
        ].map(side => (
          <div key={side.label} className="card" style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: 700, color: "var(--text-muted)" }}>{side.label}</div>
                <div style={{ fontSize: "15px", fontWeight: 800, color: "var(--text-primary)" }}>
                  {side.prof.rank ? `#${side.prof.rank} ` : ""}{side.name}
                </div>
              </div>
              <FormPills results={side.prof.last5} />
            </div>

            <div className="grid grid-cols-4 gap-2 text-center" style={{ padding: "10px", borderRadius: "8px", backgroundColor: "var(--bg-secondary)", fontSize: "12px" }}>
              <div><div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Overall</div><strong>{side.prof.overall.record}</strong></div>
              <div><div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Home</div><strong>{side.prof.home_record.record}</strong></div>
              <div><div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Away</div><strong>{side.prof.away_record.record}</strong></div>
              <div>
                <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Pts / GD</div>
                <strong style={{ color: "var(--accent-green)" }}>{side.prof.overall.pts} ({side.prof.overall.gd >= 0 ? `+${side.prof.overall.gd}` : side.prof.overall.gd})</strong>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "11px", color: "var(--text-secondary)" }}>
              <span>L5 xG: <strong style={{ color: "var(--text-primary)" }}>{side.prof.metrics.avg_xg5}</strong></span>
              <span>L5 xGA: <strong style={{ color: "var(--text-primary)" }}>{side.prof.metrics.avg_xga5}</strong></span>
              <span>O2.5 (L10): <strong style={{ color: "var(--accent-gold)" }}>{side.prof.metrics.o25_10.hits}/{side.prof.metrics.o25_10.n} ({side.prof.metrics.o25_10.pct}%)</strong></span>
              <span>BTTS (L10): <strong style={{ color: "var(--accent-green)" }}>{side.prof.metrics.btts_10.hits}/{side.prof.metrics.btts_10.n} ({side.prof.metrics.btts_10.pct}%)</strong></span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {side.prof.trends.length > 0 ? (
                side.prof.trends.map((t, idx) => (
                  <div key={idx} style={{ padding: "6px 10px", borderRadius: "6px", backgroundColor: "var(--bg-secondary)", fontSize: "12px", color: "var(--text-primary)" }}>
                    🔥 {t.text}
                  </div>
                ))
              ) : (
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>No extreme 10-game outlier trends.</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Formations & Starting Lineups */}
      <div className="card" style={{ padding: "18px" }}>
        <h2 style={{ fontSize: "15px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "14px" }}>
          🏟️ Formations &amp; Starting Lineups
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PitchFormation lineup={m.home_lineup} teamName={m.home_team} isHome={true} />
          <PitchFormation lineup={m.away_lineup} teamName={m.away_team} isHome={false} />
        </div>
      </div>

      {/* Model Votes Breakdown */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", fontWeight: 800, fontSize: "14px" }}>
          🤖 Model Tournament Votes (★ = Best Backtested Model for Market)
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px", textAlign: "left" }}>Model</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Home / Draw / Away</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Over 2.5</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>BTTS Yes</th>
              </tr>
            </thead>
            <tbody>
              {modelNames.map(mn => {
                const wv = p.model_votes.winner[mn] || [0, 0, 0];
                const ov = p.model_votes.over25[mn];
                const bv = p.model_votes.btts[mn];
                const bestW = p.models_used.winner === mn;
                const bestO = p.models_used.totals === mn;
                const bestB = p.models_used.btts === mn;
                return (
                  <tr key={mn} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: "12px" }}>
                    <td style={{ padding: "9px 14px", fontWeight: 700, color: "var(--text-primary)" }}>{mn}</td>
                    <td style={{ padding: "9px 8px", textAlign: "center", fontWeight: bestW ? 800 : 500, color: bestW ? "var(--accent-green)" : "var(--text-secondary)" }}>
                      {wv[0]}% / {wv[1]}% / {wv[2]}% {bestW ? "★" : ""}
                    </td>
                    <td style={{ padding: "9px 8px", textAlign: "center", fontWeight: bestO ? 800 : 500, color: bestO ? "var(--accent-gold)" : "var(--text-secondary)" }}>
                      {ov}% {bestO ? "★" : ""}
                    </td>
                    <td style={{ padding: "9px 14px", textAlign: "right", fontWeight: bestB ? 800 : 500, color: bestB ? "#7dd3fc" : "var(--text-secondary)" }}>
                      {bv}% {bestB ? "★" : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
