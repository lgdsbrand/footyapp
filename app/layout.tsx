import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { getSnapshot } from "@/lib/data";

export const metadata: Metadata = {
  title: "FootyApp — Top 5 Leagues & Champions League Prediction Model",
  description:
    "Multi-model soccer prediction, trend radar, formations & lineups, stakes/rotation risk, and walk-forward backtest lab across Champions League, Premier League, La Liga, Serie A, Bundesliga, and Ligue 1.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let generatedAt = "";
  try {
    generatedAt = getSnapshot().generated_at;
  } catch {
    generatedAt = "";
  }

  return (
    <html lang="en">
      <body style={{ backgroundColor: "var(--bg-primary)" }}>
        <div style={{ display: "flex", minHeight: "100vh" }}>
          <Sidebar generatedAt={generatedAt} />
          <main className="px-4 pb-8 pt-20 md:px-7 md:pt-6 md:ml-[256px]" style={{ flex: 1, overflowY: "auto" }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
