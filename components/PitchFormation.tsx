"use client";
import type { EuroLineup } from "@/lib/types";

export default function PitchFormation({
  lineup,
  teamName,
  isHome,
}: {
  lineup: EuroLineup;
  teamName: string;
  isHome: boolean;
}) {
  const starters = lineup?.starters || [];
  const formStr = lineup?.formation || "4-3-3";

  let counts = formStr
    .split("-")
    .map(x => parseInt(x, 10))
    .filter(n => !Number.isNaN(n) && n > 0);
  if (counts.reduce((a, b) => a + b, 0) !== 10) counts = [4, 3, 3];
  const rowCounts = [1, ...counts];

  const rows: typeof starters[] = [];
  let cursor = 0;
  for (const cnt of rowCounts) {
    rows.push(starters.slice(cursor, cursor + cnt));
    cursor += cnt;
  }
  if (cursor < starters.length && rows.length) {
    rows[rows.length - 1] = rows[rows.length - 1].concat(starters.slice(cursor));
  }
  rows.reverse();

  const circleBg = isHome ? "#00d084" : "#7c5cfc";
  const circleFg = isHome ? "#061a14" : "#ffffff";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
        <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--text-primary)" }}>{teamName}</div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{
            padding: "2px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: 800,
            backgroundColor: "rgba(124, 92, 252, 0.2)", color: "#c4b5fd", border: "1px solid rgba(124, 92, 252, 0.4)",
          }}>
            {formStr}
          </span>
          <span style={{ fontSize: "11px", fontWeight: 700, color: lineup?.confirmed ? "var(--accent-green)" : "var(--accent-gold)" }}>
            {lineup?.source_label || "TBD"}
          </span>
        </div>
      </div>

      {starters.length === 0 ? (
        <div className="euro-pitch" style={{ minHeight: "260px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "12px" }}>
          Lineup not yet released
        </div>
      ) : (
        <>
          <div className="euro-pitch" style={{ minHeight: "270px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            {rows.map((row, rIdx) => (
              <div key={rIdx} style={{ display: "flex", justifyContent: "space-around", alignItems: "center", gap: "4px", margin: "6px 0", position: "relative", zIndex: 2 }}>
                {row.map((p, pIdx) => {
                  const last = (p.name || "").split(" ").slice(-1)[0];
                  return (
                    <div key={`${rIdx}-${pIdx}`} title={`${p.name} (${p.position})`} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                      <div style={{
                        width: "28px", height: "28px", borderRadius: "50%",
                        backgroundColor: circleBg, color: circleFg,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "11px", fontWeight: 800, boxShadow: "0 3px 10px rgba(0,0,0,0.45)",
                      }}>
                        {p.jersey || p.position || "â€¢"}
                      </div>
                      <span style={{
                        fontSize: "10px", fontWeight: 600, color: "#f1f5f9",
                        backgroundColor: "rgba(10, 10, 20, 0.82)", padding: "1px 5px", borderRadius: "4px",
                        maxWidth: "82px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {last}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: "10px 12px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px 12px" }}>
            {starters.map((p, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "11px", gap: "4px", overflow: "hidden" }}>
                <span style={{ color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  <span style={{ color: "var(--text-muted)", marginRight: "5px", fontFamily: "monospace" }}>{p.jersey}</span>
                  {p.name}
                </span>
                <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--text-muted)", flexShrink: 0 }}>{p.position}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

