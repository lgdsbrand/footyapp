import fs from "fs";
import path from "path";
import type { EuroDashboardSnapshot, EuroMatchup } from "./types";

const SNAPSHOT_PATH = path.join(process.cwd(), "data", "snapshot.json");

let cachedSnapshot: EuroDashboardSnapshot | null = null;
let cachedMtime = 0;

export function getSnapshot(): EuroDashboardSnapshot {
  const stat = fs.statSync(SNAPSHOT_PATH);
  if (!cachedSnapshot || stat.mtimeMs !== cachedMtime) {
    const raw = fs.readFileSync(SNAPSHOT_PATH, "utf-8");
    cachedSnapshot = JSON.parse(raw) as EuroDashboardSnapshot;
    cachedMtime = stat.mtimeMs;
  }
  return cachedSnapshot;
}

export function getMatchupById(eventId: string): EuroMatchup | null {
  const snap = getSnapshot();
  return (
    snap.matchups.find(m => String(m.event_id) === String(eventId)) ??
    (snap.recent_results || []).find(m => String(m.event_id) === String(eventId)) ??
    null
  );
}
