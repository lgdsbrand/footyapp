"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import {
  EURO_LEAGUES,
  fmtAmerican,
  fmtKickoff,
  type EuroDashboardSnapshot,
  type EuroMatchup,
} from "@/lib/types";
import {
  FormPills,
  LeagueFilterBar,
  RotationBadge,
  StakesBadge,
  TeamLogo,
  TierBadge,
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

export default function EuroDashboardClient({ data }: { data: EuroDashboardSnapshot }) {
  const anchorMid = useMemo(() => {
    const base = data.generated_at ? new Date(data.generated_at) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12, 0, 0);
  }, [data.generated_at]);

  const todayKey = useMemo(() => toDateKey(anchorMid.toISOString()), [anchorMid]);

  // Automatically default to TODAY's date instead of ALL
  const [selectedDay, setSelectedDay] = useState<string>(todayKey);
  const [league, setLeague] = useState<string>("ALL");
  const [market, setMarket] = useState<string>("ALL");
  const [playsOpen, setPlaysOpen] = useState<boolean>(true);
  const [showAllPlays, setShowAllPlays] = useState<boolean>(false);

  const matchups = data.matchups || [];
  const recentResults = data.recent_results || [];

  const allMatches = useMemo(() => {
    const map = new Map<string, EuroMatchup>();
    for (const r of recentResults) map.set(String(r.event_id), r);
    for (const u of matchups) map.set(String(u.event_id), u);
    return Array.from(map.values());
  }, [matchups, recentResults]);

  // Square day tiles: Previous 2 days -> TODAY -> Next 3 days -> ALL
  const dayTiles = useMemo(() => {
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
    }[] = [];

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

    tiles.push({
      key: "ALL",
      topLabel: "SLATE",
      dayNum: "ALL",
      monthLabel: "Upcoming",
      subLabel: `${matchups.length} games`,
      isToday: false,
      isPast: false,
      count: matchups.length,
    });

    return tiles;
  }, [allMatches, matchups.length, anchorMid, todayKey]);

  const activeTile = dayTiles.find(t => t.key === selectedDay);

  // Day-filtered matches
  const dayMatches = useMemo(() => {
    if (selectedDay === "ALL") return matchups;
    return allMatches
      .filter(m => toDateKey(m.kickoff) === selectedDay)
      .sort((a, b) => a.kickoff.localeCompare(b.kickoff));
  }, [allMatches, matchups, selectedDay]);

  const leagueCounts = useMemo(() => {
    const map: Record<string, number> = { ALL: dayMatches.length };
    for (const lg of EURO_LEAGUES) {
      if (lg !== "ALL") map[lg] = dayMatches.filter(m => m.league === lg).length;
    }
    return map;
  }, [dayMatches]);

  const filteredMatches = useMemo(() => {
    return league === "ALL" ? dayMatches : dayMatches.filter(m => m.league === league);
  }, [dayMatches, league]);

  // Top plays filtered by selected date, league, and market
  const dayPlays = useMemo(() => {
    let list = data.recommended_plays || [];
    if (selectedDay !== "ALL") {
      list = list.filter(p => toDateKey(p.kickoff) === selectedDay);
    }
    if (league !== "ALL") {
      list = list.filter(p => p.league === league);
    }
    if (market !== "ALL") {
      list = list.filter(p => p.market === market);
    }
    return list;
  }, [data.recommended_plays, selectedDay, league, market]);

  const visiblePlays = showAllPlays ? dayPlays : dayPlays.slice(0, 6);

  return (
    <div>
      {/* 0. Tech / AI Soccer Header Banner above the square dates */}
      <div className="ai-soccer-banner">
        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px", flexWrap: "wrap" }}>
          <div style={{ maxWidth: "560px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(0, 208, 132, 0.12)", border: "1px solid rgba(0, 208, 132, 0.35)", marginBottom: "8px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#00d084", boxShadow: "0 0 8px #00d084" }} />
              <span style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "1.4px", color: "#00d084", textTransform: "uppercase" }}>
                Neural Match Engine • Live Projections
              </span>
            </div>
            <h1 style={{ fontSize: "clamp(22px, 3.6vw, 34px)", fontWeight: 900, letterSpacing: "-0.5px", lineHeight: 1.12, color: "#f8fafc", margin: 0 }}>
              AI Soccer Intelligence{" "}
              <span style={{ background: "linear-gradient(90deg, #00d084, #38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Matchday Hub
              </span>
            </h1>
            <p style={{ fontSize: "12.5px", color: "#94a3b8", marginTop: "6px", marginBottom: 0 }}>
              Probabilistic 1X2, BTTS, O/U distributions, tactical formations &amp; live Vegas edges across 7 European competitions.
            </p>
          </div>

          {/* Tech AI + Tactical Soccer Pitch SVG Graphic */}
          <div className="hidden sm:block" style={{ flexShrink: 0 }}>
            <svg width="230" height="106" viewBox="0 0 230 106" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              {/* Outer pitch frame */}
              <rect x="4" y="6" width="222" height="94" rx="10" stroke="rgba(0,208,132,0.45)" strokeWidth="1.4" fill="rgba(6, 22, 30, 0.55)" />
              {/* Halfway line & center circle */}
              <line x1="115" y1="6" x2="115" y2="100" stroke="rgba(56,189,248,0.32)" strokeWidth="1.2" strokeDasharray="3 3" />
              <circle cx="115" cy="53" r="18" stroke="rgba(0,208,132,0.4)" strokeWidth="1.2" />
              {/* Penalty boxes */}
              <rect x="4" y="29" width="26" height="48" stroke="rgba(56,189,248,0.28)" strokeWidth="1.1" />
              <rect x="200" y="29" width="26" height="48" stroke="rgba(56,189,248,0.28)" strokeWidth="1.1" />
              {/* Neural passing network lines */}
              <path d="M36 53 L76 28 L115 53 L156 30 L192 53" stroke="#00d084" strokeWidth="1.5" strokeOpacity="0.85" />
              <path d="M36 53 L78 78 L115 53 L156 76 L192 53" stroke="#38bdf8" strokeWidth="1.4" strokeOpacity="0.78" />
              <path d="M76 28 L78 78 M156 30 L156 76 M76 28 L156 76 M78 78 L156 30" stroke="rgba(124,92,252,0.55)" strokeWidth="1" strokeDasharray="2 2" />
              {/* Glowing AI player/data nodes */}
              <circle cx="36" cy="53" r="4.5" fill="#00d084" />
              <circle cx="76" cy="28" r="4" fill="#38bdf8" />
              <circle cx="78" cy="78" r="4" fill="#38bdf8" />
              <circle cx="156" cy="30" r="4" fill="#7c5cfc" />
              <circle cx="156" cy="76" r="4" fill="#7c5cfc" />
              <circle cx="192" cy="53" r="4.5" fill="#00d084" />
              {/* Center glowing soccer AI core */}
              <circle cx="115" cy="53" r="9" fill="#071824" stroke="#00d084" strokeWidth="1.8" />
              <polygon points="115,47.5 119.5,51 117.8,56.5 112.2,56.5 110.5,51" fill="#00d084" />
            </svg>
          </div>
        </div>
      </div>

      {/* 1. Square Day Selector Bar (Previous 2 days -> TODAY -> Next 3 days -> ALL) */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          paddingBottom: "6px",
          marginBottom: "18px",
        }}
      >
        {dayTiles.map(tile => {
          const active = selectedDay === tile.key;
          return (
            <button
              key={tile.key}
              onClick={() => {
                setSelectedDay(tile.key);
                setShowAllPlays(false);
              }}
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

      {/* 2. Collapsible Top Plays Rectangle Section directly below the square date boxes */}
      {!activeTile?.isPast && (
        <section
          className="card"
          style={{
            marginBottom: "22px",
            overflow: "hidden",
            borderColor: "rgba(0, 208, 132, 0.34)",
            background: "linear-gradient(180deg, rgba(0, 208, 132, 0.06) 0%, var(--bg-card) 72px)",
          }}
        >
          {/* Clickable Collapsible Header Bar */}
          <button
            type="button"
            onClick={() => setPlaysOpen(v => !v)}
            aria-expanded={playsOpen}
            style={{
              width: "100%",
              padding: "14px 18px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              background: "transparent",
              border: "none",
              borderBottom: playsOpen ? "1px solid var(--border)" : "none",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "16px", fontWeight: 900, color: "var(--text-primary)" }}>
                Top Plays
                {selectedDay === todayKey ? " — Today" : selectedDay === "ALL" ? " — Full Slate" : activeTile ? ` — ${activeTile.monthLabel} ${activeTile.dayNum}` : ""}
              </span>
              <span style={{
                padding: "2px 9px", borderRadius: "9999px", fontSize: "11px", fontWeight: 800,
                backgroundColor: "rgba(0, 208, 132, 0.16)", color: "var(--accent-green)", border: "1px solid rgba(0, 208, 132, 0.35)",
              }}>
                {dayPlays.length} {dayPlays.length === 1 ? "play" : "plays"}
              </span>
              {!playsOpen && dayPlays.length > 0 && (
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Top edge: <strong style={{ color: "var(--text-primary)" }}>{dayPlays[0].selection}</strong> ({dayPlays[0].matchup}) • +{dayPlays[0].edge_pct}%
                </span>
              )}
            </div>

            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", fontWeight: 700, color: "var(--accent-green)" }}>
              <span>{playsOpen ? "Collapse" : "Expand"}</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transform: playsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.18s ease" }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </button>

          {playsOpen && (
            <div style={{ padding: "14px 18px 18px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "12px" }}>
                <span style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>
                  Model fair probabilities vs Vegas lines (DraftKings) with Quarter-Kelly sizing
                </span>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {["ALL", "1X2", "Total Goals", "BTTS"].map(m => (
                    <button
                      key={m}
                      onClick={() => setMarket(m)}
                      style={{
                        padding: "5px 10px", borderRadius: "8px", fontSize: "11px", fontWeight: 700, cursor: "pointer",
                        border: market === m ? "1px solid var(--accent-purple)" : "1px solid var(--border)",
                        backgroundColor: market === m ? "rgba(124, 92, 252, 0.2)" : "var(--bg-secondary)",
                        color: market === m ? "var(--text-primary)" : "var(--text-secondary)",
                      }}
                    >
                      {m === "ALL" ? "All Markets" : m}
                    </button>
                  ))}
                </div>
              </div>

              {dayPlays.length === 0 ? (
                <div style={{ padding: "16px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px", borderRadius: "10px", backgroundColor: "var(--bg-secondary)" }}>
                  No EV+ plays posted for this day &amp; filter yet.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {visiblePlays.map((p, idx) => (
                      <Link
                        key={`${p.event_id}-${p.selection}-${idx}`}
                        href={`/matches/${p.event_id}`}
                        className="fixture-row"
                        style={{
                          padding: "13px 14px", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px",
                          borderRadius: "10px", backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)",
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "6px", marginBottom: "6px" }}>
                            <TierBadge tier={p.tier} />
                            <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--text-muted)" }}>
                              {p.league_name} • {p.market}
                            </span>
                          </div>
                          <div style={{ fontSize: "15px", fontWeight: 800, color: "var(--text-primary)" }}>
                            {p.selection}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "2px" }}>
                            {p.matchup}
                          </div>
                          {p.caution && (
                            <div style={{ fontSize: "11px", color: "#ff8592", fontWeight: 700, marginTop: "4px" }}>
                              {p.caution}
                            </div>
                          )}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "8px", borderTop: "1px solid var(--border)" }}>
                          <div>
                            <div style={{ fontSize: "10px", color: "var(--text-muted)" }}>Vegas ({p.provider})</div>
                            <div style={{ fontSize: "14px", fontWeight: 900, color: "var(--text-primary)" }}>
                              {fmtAmerican(p.vegas_odds_american)}
                              <span style={{ fontSize: "11px", fontWeight: 500, color: "var(--text-muted)", marginLeft: "5px" }}>
                                Fair {fmtAmerican(p.fair_odds_american)}
                              </span>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--accent-green)" }}>
                              {p.model_prob}% (+{p.edge_pct}%)
                            </div>
                            <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-gold)" }}>
                              {p.units}u
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {dayPlays.length > 6 && (
                    <div style={{ marginTop: "12px", textAlign: "center" }}>
                      <button
                        onClick={() => setShowAllPlays(v => !v)}
                        style={{
                          padding: "6px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, cursor: "pointer",
                          backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--accent-green)",
                        }}
                      >
                        {showAllPlays ? "Show Fewer Plays" : `Show All ${dayPlays.length} Plays`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      )}

      {/* 3. Horizontal League Filter Pills */}
      <div style={{ marginBottom: "18px" }}>
        <LeagueFilterBar selected={league} onSelect={setLeague} counts={leagueCounts} />
      </div>

      {/* 4. Daily Matchups & Results */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "12px" }}>
        <h2 style={{ fontSize: "17px", fontWeight: 900, color: "var(--text-primary)" }}>
          {activeTile?.isPast
            ? `Final Results — ${activeTile.monthLabel} ${activeTile.dayNum}`
            : selectedDay === todayKey
              ? "Today's Matches"
              : selectedDay === "ALL"
                ? "All Upcoming Matchups"
                : activeTile
                  ? `Matches — ${activeTile.monthLabel} ${activeTile.dayNum}`
                  : "Matches"}
        </h2>
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          Click any match for formations &amp; Starting XI
        </span>
      </div>

      {filteredMatches.length === 0 ? (
        <div className="card" style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
          No matches scheduled for this day &amp; league filter. Try selecting another day square above.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredMatches.map(m => {
            const p = m.prediction;
            const hp = m.home_profile;
            const ap = m.away_profile;
            const v = m.vegas || {};
            const ph = (p.home_win_prob * 100).toFixed(1);
            const pd = (p.draw_prob * 100).toFixed(1);
            const pa = (p.away_win_prob * 100).toFixed(1);
            const maxDist = Math.max(...p.goal_distribution.map(g => g.prob), 1);
            const isDone = Boolean(
              m.completed &&
              m.home_score !== null &&
              m.home_score !== undefined &&
              m.away_score !== null &&
              m.away_score !== undefined
            );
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
