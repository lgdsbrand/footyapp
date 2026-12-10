import type { Metadata } from "next";
import "./globals.css";
import TopNav from "@/components/TopNav";
import { getSnapshot } from "@/lib/data";

export const metadata: Metadata = {
  title: "FootyApp AI — Top 5 Leagues, Champions & Europa League Model",
  description:
    "Multi-model soccer prediction, trend radar, formations & lineups, stakes/rotation risk, and walk-forward backtest lab across Champions League, Europa League, Premier League, La Liga, Serie A, Bundesliga, and Ligue 1.",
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
      <body style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh" }}>
        <TopNav generatedAt={generatedAt} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          {children}
        </main>
      </body>
    </html>
  );
}
