"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { EuroGoalBucket } from "@/lib/types";

export default function GoalDistributionChart({ data }: { data: EuroGoalBucket[] }) {
  const chartData = (data || []).map(d => ({ name: `${d.goals} Goals`, prob: d.prob, isOver: !["0", "1", "2"].includes(d.goals) }));
  return (
    <div style={{ width: "100%", height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fill: "#9898b8", fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#5a5a7a", fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
          <Tooltip
            cursor={{ fill: "rgba(124,92,252,0.08)" }}
            contentStyle={{ backgroundColor: "#111127", border: "1px solid #2a2a45", borderRadius: "8px", fontSize: "12px", color: "#e8e8f0" }}
            formatter={(val) => [`${val}%`, "Probability"]}
          />
          <Bar dataKey="prob" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, idx) => (
              <Cell key={idx} fill={entry.isOver ? "#00d084" : "#7c5cfc"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

