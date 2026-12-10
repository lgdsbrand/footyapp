"use client";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { EURO_LEAGUE_LABELS, type EuroBacktestReport } from "@/lib/types";

type MarketKey = "winner" | "totals" | "btts";

export default function EuroBacktestClient({ backtest }: { backtest: EuroBacktestReport }) {
  const [market, setMarket] = useState<MarketKey>("winner");
  const bm = backtest.best_models;
  const rows = backtest.leaderboards[market] || [];
  const imp = backtest.feature_importance[market] || [];
  const rules = backtest.decision_tree_rules[market] || [];

  const tabs: { id: MarketKey; label: string }[] = [
    { id: "winner", label: "ðŸ† Overall Winner (1X2)" },
    { id: "totals", label: "âš½ Total Goals (O/U 2.5)" },
    { id: "btts", label: "ðŸŽ¯ Both Teams To Score (BTTS)" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <h1 style={{ fontSize: "24px", fontWeight: 900, color: "var(--text-primary)" }}>ðŸŒ³ Model Tournament &amp; Walk-Forward Backtest Lab</h1>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          Chronological out-of-sample backtest: trained on <strong>{backtest.train_seasons.join(", ")}</strong> ({backtest.train_matches.toLocaleString()} matches) â†’ tested on <strong>{backtest.test_seasons.join(", ")}</strong> ({backtest.test_matches.toLocaleString()} matches) across Decision Tree, Random Forest, Gradient Boosting, Logistic Regression, Dixon-Coles &amp; Ensembles.
        </p>
      </div>

      {/* Best Model Crowns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card" style={{ padding: "16px", borderColor: "rgba(0,208,132,0.4)" }}>
          <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-green)", textTransform: "uppercase" }}>ðŸ† Best Overall Winner (1X2)</div>
          <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--text-primary)", marginTop: "4px" }}>{bm.winner.model_name}</div>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Log-Loss <strong>{bm.winner.log_loss}</strong> â€¢ Accuracy <strong>{bm.winner.accuracy_pct}%</strong>
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Best Pure-Stats: <strong style={{ color: "var(--text-secondary)" }}>{bm.winner_pure_stats.model_name}</strong> ({bm.winner_pure_stats.accuracy_pct}%)
          </div>
        </div>

        <div className="card" style={{ padding: "16px", borderColor: "rgba(245,166,35,0.4)" }}>
          <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--accent-gold)", textTransform: "uppercase" }}>âš½ Best Total Goals (O/U 2.5)</div>
          <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--text-primary)", marginTop: "4px" }}>{bm.totals.model_name}</div>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Log-Loss <strong>{bm.totals.log_loss}</strong> â€¢ Accuracy <strong>{bm.totals.accuracy_pct}%</strong>
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Best Pure-Stats: <strong style={{ color: "var(--text-secondary)" }}>{bm.totals_pure_stats.model_name}</strong> ({bm.totals_pure_stats.accuracy_pct}%)
          </div>
        </div>

        <div className="card" style={{ padding: "16px", borderColor: "rgba(124,92,252,0.45)" }}>
          <div style={{ fontSize: "11px", fontWeight: 800, color: "#c4b5fd", textTransform: "uppercase" }}>ðŸŽ¯ Best BTTS Model</div>
          <div style={{ fontSize: "20px", fontWeight: 900, color: "var(--text-primary)", marginTop: "4px" }}>{bm.btts.model_name}</div>
          <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
            Log-Loss <strong>{bm.btts.log_loss}</strong> â€¢ Accuracy <strong>{bm.btts.accuracy_pct}%</strong>
          </div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
            Sim ROI: <strong style={{ color: "var(--accent-green)" }}>+{bm.btts.roi_edge5_pct}%</strong> ({bm.btts.win_rate}% win rate)
          </div>
        </div>
      </div>

      {/* Market Selector */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setMarket(t.id)}
            style={{
              padding: "8px 14px", borderRadius: "10px", fontSize: "12px", fontWeight: 800, cursor: "pointer",
              border: market === t.id ? "1px solid var(--accent-green)" : "1px solid var(--border)",
              backgroundColor: market === t.id ? "var(--accent-green)" : "var(--bg-card)",
              color: market === t.id ? "#061a14" : "var(--text-secondary)",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px" }}>
          <span style={{ fontWeight: 800, fontSize: "14px" }}>Model Leaderboard (Sorted by Lowest Out-of-Sample Log-Loss)</span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Sim ROI = flat 1u bets on â‰¥5% edge vs closing odds</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "680px" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px", textAlign: "left" }}>Model</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Inputs</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Log-Loss â†“</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Brier â†“</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Accuracy â†‘</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Edge Bets (Win%)</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>Sim ROI (Units)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => {
                const isBest = !r.is_baseline && idx === (rows[0]?.is_baseline ? 1 : 0);
                return (
                  <tr
                    key={r.model_name}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      fontSize: "12px",
                      backgroundColor: r.is_baseline ? "rgba(245,166,35,0.08)" : isBest ? "rgba(0,208,132,0.08)" : "transparent",
                    }}
                  >
                    <td style={{ padding: "10px 14px", fontWeight: 700, color: "var(--text-primary)" }}>
                      {r.model_name}
                      {isBest && (
                        <span style={{ marginLeft: "6px", padding: "1px 6px", borderRadius: "4px", fontSize: "9px", fontWeight: 800, backgroundColor: "rgba(0,208,132,0.22)", color: "var(--accent-green)" }}>
                          BEST
                        </span>
                      )}
                      {r.is_baseline && (
                        <span style={{ marginLeft: "6px", padding: "1px 6px", borderRadius: "4px", fontSize: "9px", fontWeight: 800, backgroundColor: "rgba(245,166,35,0.22)", color: "var(--accent-gold)" }}>
                          VEGAS BENCHMARK
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "10px 8px", textAlign: "center", color: "var(--text-muted)" }}>{r.uses_odds ? "Stats + Odds" : "Pure Stats"}</td>
                    <td style={{ padding: "10px 8px", textAlign: "center", fontFamily: "monospace", fontWeight: 800 }}>{r.log_loss.toFixed(4)}</td>
                    <td style={{ padding: "10px 8px", textAlign: "center", fontFamily: "monospace", color: "var(--text-secondary)" }}>{r.brier.toFixed(4)}</td>
                    <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, color: "#7dd3fc" }}>{r.accuracy_pct}%</td>
                    <td style={{ padding: "10px 8px", textAlign: "center", color: "var(--text-secondary)" }}>{r.bets} ({r.win_rate}%)</td>
                    <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 700, color: r.roi_edge5_pct > 0 ? "var(--accent-green)" : r.roi_edge5_pct < 0 ? "#ff6b7a" : "var(--text-muted)" }}>
                      {r.roi_edge5_pct > 0 ? "+" : ""}{r.roi_edge5_pct}% ({r.profit_units > 0 ? "+" : ""}{r.profit_units}u)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feature Importance + Decision Tree Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card" style={{ padding: "16px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>
            ðŸ“Š What Stats Matter Most? (Pure-Stats Importance)
          </h3>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "12px" }}>
            Weighted importance across Random Forest, Gradient Boosting &amp; Decision Tree using strictly on-field metrics (zero odds leakage).
          </p>
          <div style={{ width: "100%", height: 310 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={imp} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 4 }}>
                <XAxis type="number" tick={{ fill: "#9898b8", fontSize: 11 }} unit="%" axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="label" width={165} tick={{ fill: "#e8e8f0", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(124,92,252,0.08)" }}
                  contentStyle={{ backgroundColor: "#111127", border: "1px solid #2a2a45", borderRadius: "8px", fontSize: "12px", color: "#e8e8f0" }}
                  formatter={(v) => [`${v}%`, "Importance"]}
                />
                <Bar dataKey="importance_pct" fill="#00d084" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ padding: "16px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>
            ðŸŒ³ Learned Decision Tree Splits
          </h3>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "12px" }}>
            Interpretable IF/THEN decision tree rules extracted directly from the backtested model.
          </p>
          <pre style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            fontSize: "11.5px", lineHeight: 1.55, color: "#cbd5e1",
            backgroundColor: "var(--bg-primary)", border: "1px solid var(--border)",
            borderRadius: "10px", padding: "12px", overflowX: "auto", maxHeight: "310px", margin: 0,
          }}>
            {rules.join("\n")}
          </pre>
        </div>
      </div>

      {/* Per-League Breakdown */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", fontWeight: 800, fontSize: "14px" }}>
          ðŸŒ Out-of-Sample Accuracy &amp; Scoring Environment by League
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase" }}>
                <th style={{ padding: "10px 14px", textAlign: "left" }}>League</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Test Games</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>1X2 Acc</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>O/U 2.5 Acc</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>BTTS Acc</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>Avg Goals</th>
                <th style={{ padding: "10px 8px", textAlign: "center" }}>O2.5 Rate</th>
                <th style={{ padding: "10px 14px", textAlign: "right" }}>BTTS Rate</th>
              </tr>
            </thead>
            <tbody>
              {backtest.league_breakdown.map(l => (
                <tr key={l.league} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: "12px" }}>
                  <td style={{ padding: "10px 14px", fontWeight: 700, color: "var(--text-primary)" }}>{EURO_LEAGUE_LABELS[l.league] || l.league}</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", color: "var(--text-secondary)" }}>{l.matches}</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, color: "var(--accent-green)" }}>{l.winner_acc}%</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, color: "var(--accent-gold)" }}>{l.totals_acc}%</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, color: "#7dd3fc" }}>{l.btts_acc}%</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", color: "var(--text-secondary)" }}>{l.avg_goals}</td>
                  <td style={{ padding: "10px 8px", textAlign: "center", color: "var(--text-secondary)" }}>{l.over25_rate}%</td>
                  <td style={{ padding: "10px 14px", textAlign: "right", color: "var(--text-secondary)" }}>{l.btts_rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

