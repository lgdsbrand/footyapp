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

function toDateKey(iso: string): string {
  try {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  } catch {
    return "";
  }
}

function addDays(base: Date, delta: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + delta);
  return d;
}

export default function EuroMatchesClient({
  matchups,
  recentResults = [],
  generatedAt,
}: {
  matchups: EuroMatchup[];
  recentResults?: EuroMatchup[];
  generatedAt?: string;
}) {
  const [league, setLeague] = useState<string>("ALL");
  const [selectedDay, setSelectedDay] = useState<string>("ALL");

  // Combine completed recent results + upcoming fixtures cleanly (deduped by event_id)
  const allMatches = useMemo(() => {
    const map = new Map<string, EuroMatchup>();
    for (const r of recentResults) map.set(String(r.event_id), r);
    for (const u of matchups) map.set(String(u.event_id), u);
    return Array.from(map.values());
  }, [matchups, recentResults]);

  // Build square day tiles: All + Previous 2 days + Today + Next 3 days
  const dayTiles = useMemo(() => {
    const anchor = generatedAt ? new Date(generatedAt) : new Date();
    const anchorMid = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 12, 0, 0);
    const todayKey = toDateKey(anchorMid.toISOString());

    const byDayCount = new Map<string, { total: number; done: number }>();
    for (const m of allMatches) {
      const k = toDateKey(m.kickoff);
      if (!k) continue;
      const cur = byDayCount.get(k) || { total: 0, done: 0 };
      cur.total += 1;
      if (m.completed) cur.done += 1;
      byDayCount.set(k, cur);
    }

    const tiles: {
      key: string;
      topLabel: string;
      dayNum: string;
      monthLabel: string;
      subLabel: string;
      isToday: boolean;
      isPast: boolean;
      count: number;
    }[] = [
      {
        key: "ALL",
        topLabel: "SLATE",
        dayNum: "ALL",
        monthLabel: "Upcoming",
        subLabel: `${matchups.length} games`,
        isToday: false,
        isPast: false,
        count: matchups.length,
      },
    ];

    // Previous 2 days (-2, -1), Today (0), Next 3 days (+1, +2, +3)
    for (let offset = -2; offset <= 3; offset++) {
      const d = addDays(anchorMid, offset);
      const k = toDateKey(d.toISOString());
      const stats = byDayCount.get(k) || { total: 0, done: 0 };
      const weekday = d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
      const month = d.toLocaleDateString("en-US", { month: "short" });
      const dayNum = String(d.getDate());
      const topLabel = offset === 0 ? "TODAY" : weekday;
      const subLabel =
        stats.total === 0
          ? "No games"
          : stats.done === stats.total
            ? `${stats.total} FT`
            : stats.done > 0
              ? `${stats.done} FT / ${stats.total - stats.done}`
              : `${stats.total} ${stats.total === 1 ? "game" : "games"}`;

      tiles.push({
        key: k,
        topLabel,
        dayNum,
        monthLabel: month,
        subLabel,
        isToday: k === todayKey,
        isPast: offset < 0,
        count: stats.total,
      });
    }

    return tiles;
  }, [allMatches, matchups.length, generatedAt]);

  // Filter matches by selected day first (so league pill counts reflect the selected day!)
  const dayFiltered = useMemo(() => {
    if (selectedDay === "ALL") return matchups;
    return allMatches
      .filter(m => toDateKey(m.kickoff) === selectedDay)
      .sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  }, [allMatches, matchups, selectedDay]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: dayFiltered.length };
    for (const lg of EURO_LEAGUES) {
      if (lg !== "ALL") map[lg] = dayFiltered.filter(m => m.league === lg).length;
    }
    return map;
  }, [dayFiltered]);

  const filtered = useMemo(() => {
    return league === "ALL" ? dayFiltered : dayFiltered.filter(m => m.league === league);
  }, [dayFiltered, league]);

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)" }}>Upcoming Matchups &amp; Projections</h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Win/Draw/Loss %, BTTS %, O/U, exact goal-count distributions, formations, stakes, rotation alerts &amp; recent results. Click any match for full Starting XI pitch boards.
        </p>
      </div>

      {/* Square Day Selector Bar (Previous days + Today + Next days) */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "6px",
          marginBottom: "14px",
        }}
      >
        {dayTiles.map(tile => {
          const active = selectedDay === tile.key;
          return (
            <button
              key={tile.key}
              onClick={() => setSelectedDay(tile.key)}
              style={{
                minWidth: "82px",
                height: "82px",
                padding: "8px 6px",
                borderRadius: "12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "2px",
                cursor: "pointer",
                flexShrink: 0,
                border: active
                  ? "1.5px solid var(--accent-green)"
                  : tile.isToday
                    ? "1px solid rgba(124, 92, 252, 0.55)"
                    : "1px solid var(--border)",
                backgroundColor: active
                  ? "rgba(0, 208, 132, 0.16)"
                  : "var(--bg-card)",
                transition: "all 0.15s",
              }}
            >
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  letterSpacing: "0.6px",
                  color: active
                    ? "var(--accent-green)"
                    : tile.isToday
                      ? "#c4b5fd"
                      : "var(--text-muted)",
                }}
              >
                {tile.topLabel}
              </span>
              <span
                style={{
                  fontSize: tile.key === "ALL" ? "16px" : "20px",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  color: active ? "var(--text-primary)" : tile.count === 0 ? "var(--text-muted)" : "var(--text-primary)",
                }}
              >
                {tile.dayNum}
              </span>
              <span style={{ fontSize: "10px", fontWeight: 600, color: "var(--text-secondary)" }}>
                {tile.monthLabel}
              </span>
              <span
                style={{
                  fontSize: "9.5px",
                  fontWeight: 700,
                  color: tile.isPast && tile.count > 0 ? "var(--accent-gold)" : tile.count > 0 ? "var(--accent-green)" : "var(--text-muted)",
                }}
              >
                {tile.subLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Horizontal League Filter Pills */}
      <div style={{ marginBottom: "20px" }}>
        <LeagueFilterBar selected={league} onSelect={setLeague} counts={counts} />
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
          No matches scheduled for this day &amp; league filter. Try selecting another day square above.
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
            const isDone = Boolean(m.completed && m.home_score !== null && m.home_score !== undefined && m.away_score !== null && m.away_score !== undefined);
            const totalActual = isDone ? (m.home_score as number) + (m.away_score as number) : 0;
            const bttsHit = isDone && (m.home_score as number) > 0 && (m.away_score as number) > 0;
            const over25Hit = isDone && totalActual > 2.5;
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
                      {isDone ? (
                        <>
                          <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800, backgroundColor: "rgba(245,166,35,0.18)", color: "var(--accent-gold)" }}>
                            FINAL
                          </span>
                          <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 700, backgroundColor: over25Hit ? "rgba(0,208,132,0.18)" : "rgba(56,189,248,0.16)", color: over25Hit ? "var(--accent-green)" : "#7dd3fc" }}>
                            {over25Hit ? "Over 2.5" : "Under 2.5"}
                          </span>
                          <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 700, backgroundColor: bttsHit ? "rgba(0,208,132,0.18)" : "var(--bg-secondary)", color: bttsHit ? "var(--accent-green)" : "var(--text-muted)" }}>
                            {bttsHit ? "BTTS Yes" : "BTTS No"}
                          </span>
                        </>
                      ) : (
                        <>
                          {m.plays.length > 0 && (
                            <span style={{ padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800, backgroundColor: "rgba(124,92,252,0.22)", color: "#c4b5fd" }}>
                              {m.plays[0].selection}
                            </span>
                          )}
                          <RotationBadge risk={worstRot} />
                        </>
                      )}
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
                            {hp.overall.record} ({hp.overall.pts} pts) {m.home_lineup.formation ? `• ${m.home_lineup.formation}` : ""}
                          </div>
                        </div>
                      </div>
                      <div style={{ marginTop: "6px", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                        <FormPills results={hp.last5} />
                        {!isDone && <StakesBadge stakes={m.home_stakes} />}
                      </div>
                    </div>

                    <div style={{ textAlign: "center", padding: isDone ? "6px 12px" : "0", borderRadius: "10px", backgroundColor: isDone ? "var(--bg-secondary)" : "transparent", border: isDone ? "1px solid var(--border)" : "none" }}>
                      {isDone ? (
                        <>
                          <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--text-primary)", lineHeight: 1.1 }}>
                            {m.home_score} – {m.away_score}
                          </div>
                          <div style={{ fontSize: "10px", fontWeight: 700, color: "var(--text-muted)", marginTop: "2px" }}>
                            {m.status || "FT"}
                          </div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--text-muted)" }}>VS</div>
                          <div style={{ fontSize: "12px", fontWeight: 900, color: "var(--accent-gold)", marginTop: "2px" }}>{p.expected_total_goals}g</div>
                        </>
                      )}
                    </div>

                    <div style={{ minWidth: 0, textAlign: "right" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "8px" }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {m.away_team}
                            {ap.rank ? <span style={{ color: "#7dd3fc", marginLeft: "4px" }}>#{ap.rank}</span> : null}
                          </div>
                          <div style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
                            {m.away_lineup.formation ? `${m.away_lineup.formation} • ` : ""}{ap.overall.record} ({ap.overall.pts} pts)
                          </div>
                        </div>
                        <TeamLogo logo={m.away_logo} abbr={m.away_abbr} size={28} />
                      </div>
                      <div style={{ marginTop: "6px", display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "6px", alignItems: "center" }}>
                        {!isDone && <StakesBadge stakes={m.away_stakes} />}
                        <FormPills results={ap.last5} />
                      </div>
                    </div>
                  </div>

                  {/* 1X2 Bar */}
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: 700, marginBottom: "5px" }}>
                      <span style={{ color: "var(--accent-green)" }}>Home {ph}% {!isDone ? `(${fmtAmerican(v.home_ml)})` : ""}</span>
                      <span style={{ color: "var(--accent-gold)" }}>Draw {pd}% {!isDone ? `(${fmtAmerican(v.draw_ml)})` : ""}</span>
                      <span style={{ color: "#7dd3fc" }}>Away {pa}% {!isDone ? `(${fmtAmerican(v.away_ml)})` : ""}</span>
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
                        O1.5: {(p.over_15_prob * 100).toFixed(0)}% • O3.5: {(p.over_35_prob * 100).toFixed(0)}%
                        {v.ou_line ? ` • Line ${v.ou_line}` : ""}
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
                  {!isDone && (
                    <div style={{ padding: "8px 10px", borderRadius: "8px", backgroundColor: "rgba(124, 92, 252, 0.07)", border: "1px solid rgba(124, 92, 252, 0.18)" }}>
                      <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-green)", marginBottom: "2px" }}>{m.scouting_brief.headline}</div>
                      <div style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{m.scouting_brief.bullets[0]}</div>
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid var(--border)", fontSize: "11px" }}>
                  <span style={{ color: "var(--text-muted)" }}>XI: <strong style={{ color: "var(--text-secondary)" }}>{m.home_lineup.source_label}</strong></span>
                  <span style={{ color: "var(--accent-purple)", fontWeight: 700 }}>
                    {isDone ? "Final Lineups & Pitch →" : "Lineups, Pitch & Trends →"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
