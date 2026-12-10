"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { fmtKickoff, type EuroMatchup, type EuroTrendItem } from "@/lib/types";
import { FormPills, LeagueFilterBar, TeamLogo } from "./EuroBadges";

const CATEGORIES = ["ALL", "Over 2.5 Goals", "Under 2.5 Goals", "BTTS Yes", "Hot Form"];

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

interface EnrichedTrend extends EuroTrendItem {
  todayMatch?: {
    event_id: string;
    opponent: string;
    kickoff: string;
    isHome: boolean;
  };
}

export default function EuroTrendsClient({
  trends,
  matchups = [],
  generatedAt,
}: {
  trends: EuroTrendItem[];
  matchups?: EuroMatchup[];
  generatedAt?: string;
}) {
  const [league, setLeague] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [todayOnly, setTodayOnly] = useState(false);

  const todayKey = useMemo(() => {
    const base = generatedAt ? new Date(generatedAt) : new Date();
    return toDateKey(new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12, 0, 0).toISOString());
  }, [generatedAt]);

  // Build map of teams playing today + extract any strong trends directly from today's matchup profiles
  const { allTrends, todayCount } = useMemo(() => {
    const todayTeamMap = new Map<string, { event_id: string; opponent: string; kickoff: string; isHome: boolean; league: string; league_name: string; logo: string }>();
    const todayFixtures = matchups.filter(m => toDateKey(m.kickoff) === todayKey);

    for (const m of todayFixtures) {
      todayTeamMap.set(m.home_team, {
        event_id: m.event_id,
        opponent: m.away_team,
        kickoff: m.kickoff,
        isHome: true,
        league: m.league,
        league_name: m.league_name,
        logo: m.home_logo,
      });
      todayTeamMap.set(m.away_team, {
        event_id: m.event_id,
        opponent: m.home_team,
        kickoff: m.kickoff,
        isHome: false,
        league: m.league,
        league_name: m.league_name,
        logo: m.away_logo,
      });
    }

    const combined: EnrichedTrend[] = [];
    const seenKeys = new Set<string>();

    for (const t of trends || []) {
      const k = `${t.team}|${t.category}`;
      seenKeys.add(k);
      const tm = todayTeamMap.get(t.team);
      combined.push({
        ...t,
        todayMatch: tm
          ? { event_id: tm.event_id, opponent: tm.opponent, kickoff: tm.kickoff, isHome: tm.isHome }
          : undefined,
      });
    }

    // Also ensure every team playing today with a strong rolling trend (>=65% O2.5/U2.5/BTTS or 3+ streak) is included
    for (const m of todayFixtures) {
      const sides = [
        { prof: m.home_profile, logo: m.home_logo, opponent: m.away_team, isHome: true },
        { prof: m.away_profile, logo: m.away_logo, opponent: m.home_team, isHome: false },
      ];
      for (const s of sides) {
        const p = s.prof;
        const met = p.metrics;
        const st = p.streaks || {};
        if (!met || met.o25_10.n < 5) continue;

        const addIfNew = (cat: string, stat: string, detail: string, score: number) => {
          const k = `${p.team}|${cat}`;
          if (seenKeys.has(k)) return;
          seenKeys.add(k);
          combined.push({
            league: m.league,
            league_name: m.league_name,
            team: p.team,
            logo: s.logo,
            rank: p.rank,
            category: cat,
            stat,
            detail,
            score,
            last5: p.last5,
            record: p.overall.record,
            todayMatch: { event_id: m.event_id, opponent: s.opponent, kickoff: m.kickoff, isHome: s.isHome },
          });
        };

        if (met.o25_10.pct >= 65) {
          addIfNew(
            "Over 2.5 Goals",
            `${met.o25_10.hits}/${met.o25_10.n} (${met.o25_10.pct.toFixed(0)}%)`,
            `Avg ${met.avg_total_goals_10.toFixed(2)} total goals in last ${met.o25_10.n} (L5 xG: ${met.avg_xg5.toFixed(2)} / xGA: ${met.avg_xga5.toFixed(2)})`,
            met.o25_10.pct + (st.over25 || 0) * 3
          );
        }
        if (met.u25_10.pct >= 65) {
          addIfNew(
            "Under 2.5 Goals",
            `${met.u25_10.hits}/${met.u25_10.n} (${met.u25_10.pct.toFixed(0)}%)`,
            `Avg ${met.avg_total_goals_10.toFixed(2)} total goals in last ${met.u25_10.n} (${met.cs_10.hits}/${met.cs_10.n} clean sheets)`,
            met.u25_10.pct + (st.under25 || 0) * 3
          );
        }
        if (met.btts_10.pct >= 65) {
          addIfNew(
            "BTTS Yes",
            `${met.btts_10.hits}/${met.btts_10.n} (${met.btts_10.pct.toFixed(0)}%)`,
            `Scored in ${met.scored_5.hits}/5, conceded in ${met.conceded_5.hits}/5 (streak: ${st.btts || 0})`,
            met.btts_10.pct + (st.btts || 0) * 4
          );
        }
        if ((st.win || 0) >= 3 || (st.unbeaten || 0) >= 5) {
          const lbl = (st.win || 0) >= 3 ? `${st.win}W Streak` : `${st.unbeaten} Unbeaten`;
          addIfNew(
            "Hot Form",
            lbl,
            `#${p.rank ?? "-"} (${p.overall.pts} pts, GD ${p.overall.gd >= 0 ? "+" : ""}${p.overall.gd}) — ${met.avg_gf5.toFixed(2)} GF / ${met.avg_ga5.toFixed(2)} GA (L5)`,
            70 + (st.win || 0) * 6 + (st.unbeaten || 0) * 2
          );
        }
      }
    }

    combined.sort((a, b) => b.score - a.score);
    return {
      allTrends: combined,
      todayCount: combined.filter(t => Boolean(t.todayMatch)).length,
    };
  }, [trends, matchups, todayKey]);

  const filtered = useMemo(() => {
    let list = allTrends;
    if (todayOnly) list = list.filter(t => Boolean(t.todayMatch));
    if (league !== "ALL") list = list.filter(t => t.league === league);
    if (category !== "ALL") list = list.filter(t => t.category === category);
    return list;
  }, [allTrends, todayOnly, league, category]);

  const catStyle = (c: string) => {
    if (c === "Over 2.5 Goals") return { bg: "rgba(245,166,35,0.18)", color: "#fbbf24" };
    if (c === "Under 2.5 Goals") return { bg: "rgba(56,189,248,0.18)", color: "#7dd3fc" };
    if (c === "BTTS Yes") return { bg: "rgba(0,208,132,0.18)", color: "#00d084" };
    return { bg: "rgba(255,71,87,0.18)", color: "#ff8592" };
  };

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)" }}>Cross-League Trend Radar</h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Hottest rolling 10-game Over/Under goals, BTTS, and win/unbeaten streaks across all 7 competitions.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
          <button
            onClick={() => setTodayOnly(v => !v)}
            style={{
              padding: "7px 14px",
              borderRadius: "9999px",
              fontSize: "12px",
              fontWeight: 900,
              letterSpacing: "0.4px",
              cursor: "pointer",
              border: todayOnly ? "1.5px solid var(--accent-gold)" : "1px solid rgba(245,166,35,0.5)",
              backgroundColor: todayOnly ? "var(--accent-gold)" : "rgba(245,166,35,0.14)",
              color: todayOnly ? "#111127" : "var(--accent-gold)",
              transition: "all 0.15s",
            }}
          >
            TODAY ({todayCount})
          </button>
          <LeagueFilterBar selected={league} onSelect={setLeague} />
        </div>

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
          No strong trends match this filter right now.{todayOnly ? " Try turning off TODAY to see all 7 leagues." : ""}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t, i) => {
            const st = catStyle(t.category);
            const cardInner = (
              <>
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

                  {t.todayMatch && (
                    <div style={{
                      marginTop: "8px", padding: "5px 8px", borderRadius: "6px",
                      backgroundColor: "rgba(245,166,35,0.12)", border: "1px solid rgba(245,166,35,0.3)",
                      fontSize: "11px", fontWeight: 700, color: "var(--accent-gold)",
                      display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px",
                    }}>
                      <span>Today: {t.todayMatch.isHome ? "vs" : "@"} {t.todayMatch.opponent}</span>
                      <span style={{ fontSize: "10px", opacity: 0.9 }}>{fmtKickoff(t.todayMatch.kickoff).split(",").slice(-1)[0]?.trim()}</span>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid var(--border)" }}>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Record: <strong style={{ color: "var(--text-primary)" }}>{t.record}</strong>
                  </span>
                  <FormPills results={t.last5} />
                </div>
              </>
            );

            if (t.todayMatch) {
              return (
                <Link
                  key={`${t.league}-${t.team}-${t.category}-${i}`}
                  href={`/matches/${t.todayMatch.event_id}`}
                  className="card fixture-row"
                  style={{ padding: "16px", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px" }}
                >
                  {cardInner}
                </Link>
              );
            }

            return (
              <div
                key={`${t.league}-${t.team}-${t.category}-${i}`}
                className="card"
                style={{ padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px" }}
              >
                {cardInner}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
