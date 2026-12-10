"use client";
import { EURO_LEAGUES, EURO_LEAGUE_LABELS, type EuroStakesInfo } from "@/lib/types";

export function FormPills({ results }: { results?: string[] }) {
  if (!results || results.length === 0) {
    return <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>â€”</span>;
  }
  return (
    <div style={{ display: "inline-flex", gap: "4px", alignItems: "center" }}>
      {results.map((r, i) => {
        const bg =
          r === "W" ? "rgba(0, 208, 132, 0.22)" : r === "D" ? "rgba(245, 166, 35, 0.22)" : "rgba(255, 71, 87, 0.22)";
        const color = r === "W" ? "#00d084" : r === "D" ? "#f5a623" : "#ff6b7a";
        const border = r === "W" ? "rgba(0, 208, 132, 0.45)" : r === "D" ? "rgba(245, 166, 35, 0.45)" : "rgba(255, 71, 87, 0.45)";
        return (
          <span
            key={i}
            style={{
              width: "20px",
              height: "20px",
              borderRadius: "5px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              fontWeight: 800,
              backgroundColor: bg,
              color,
              border: `1px solid ${border}`,
            }}
          >
            {r}
          </span>
        );
      })}
    </div>
  );
}

export function StakesBadge({ stakes }: { stakes?: EuroStakesInfo }) {
  if (!stakes || !stakes.stakes_level) return null;
  const styles: Record<string, { bg: string; color: string; border: string }> = {
    urgent: { bg: "rgba(255, 71, 87, 0.18)", color: "#ff8592", border: "rgba(255, 71, 87, 0.42)" },
    high: { bg: "rgba(245, 166, 35, 0.18)", color: "#fbbf24", border: "rgba(245, 166, 35, 0.42)" },
    medium: { bg: "rgba(56, 189, 248, 0.16)", color: "#7dd3fc", border: "rgba(56, 189, 248, 0.35)" },
    clinched: { bg: "rgba(124, 92, 252, 0.20)", color: "#c4b5fd", border: "rgba(124, 92, 252, 0.45)" },
    eliminated: { bg: "rgba(90, 90, 122, 0.25)", color: "#cbd5e1", border: "rgba(148, 163, 184, 0.35)" },
    neutral: { bg: "rgba(42, 42, 69, 0.55)", color: "#9898b8", border: "rgba(148, 163, 184, 0.2)" },
  };
  const s = styles[stakes.stakes_badge] || styles.neutral;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: "6px",
        fontSize: "10px",
        fontWeight: 700,
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {stakes.stakes_level}
    </span>
  );
}

export function RotationBadge({ risk }: { risk?: string }) {
  if (risk === "High") {
    return (
      <span style={{
        display: "inline-block", padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800,
        backgroundColor: "rgba(255, 71, 87, 0.2)", color: "#ff8592", border: "1px solid rgba(255, 71, 87, 0.45)",
      }}>
        âš ï¸ High Rotation Risk
      </span>
    );
  }
  if (risk === "Medium") {
    return (
      <span style={{
        display: "inline-block", padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 700,
        backgroundColor: "rgba(245, 166, 35, 0.16)", color: "#fbbf24", border: "1px solid rgba(245, 166, 35, 0.38)",
      }}>
        â³ Monitor Lineup
      </span>
    );
  }
  return null;
}

export function TierBadge({ tier }: { tier: string }) {
  const map: Record<string, { bg: string; color: string; border: string }> = {
    "A+ Strong Play": { bg: "rgba(0, 208, 132, 0.2)", color: "#00d084", border: "rgba(0, 208, 132, 0.45)" },
    "A Value Play": { bg: "rgba(56, 189, 248, 0.18)", color: "#7dd3fc", border: "rgba(56, 189, 248, 0.42)" },
    "B Lean": { bg: "rgba(245, 166, 35, 0.18)", color: "#fbbf24", border: "rgba(245, 166, 35, 0.42)" },
    "Model Spotlight": { bg: "rgba(124, 92, 252, 0.22)", color: "#c4b5fd", border: "rgba(124, 92, 252, 0.45)" },
  };
  const s = map[tier] || map["B Lean"];
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 800,
      backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>
      {tier}
    </span>
  );
}

export function TeamLogo({ logo, abbr, size = 24 }: { logo?: string; abbr?: string; size?: number }) {
  if (logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logo} alt={abbr || ""} width={size} height={size} style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }} />
    );
  }
  return (
    <span style={{
      width: size, height: size, borderRadius: "50%", backgroundColor: "var(--bg-secondary)",
      border: "1px solid var(--border)", display: "inline-flex", alignItems: "center", justifyContent: "center",
      fontSize: "9px", fontWeight: 800, color: "var(--text-secondary)", flexShrink: 0,
    }}>
      {(abbr || "?").slice(0, 3)}
    </span>
  );
}

export function LeagueFilterBar({
  selected,
  onSelect,
  counts,
  excludeAll = false,
}: {
  selected: string;
  onSelect: (league: string) => void;
  counts?: Record<string, number>;
  excludeAll?: boolean;
}) {
  const list = excludeAll ? EURO_LEAGUES.filter(l => l !== "ALL") : EURO_LEAGUES;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
      {list.map(lg => {
        const active = selected === lg;
        const cnt = counts ? counts[lg] : undefined;
        return (
          <button
            key={lg}
            onClick={() => onSelect(lg)}
            style={{
              padding: "6px 12px",
              borderRadius: "9999px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              border: active ? "1px solid var(--accent-green)" : "1px solid var(--border)",
              backgroundColor: active ? "var(--accent-green)" : "var(--bg-card)",
              color: active ? "#061a14" : "var(--text-secondary)",
              transition: "all 0.15s",
            }}
          >
            {EURO_LEAGUE_LABELS[lg]}
            {cnt !== undefined ? ` (${cnt})` : ""}
          </button>
        );
      })}
    </div>
  );
}

