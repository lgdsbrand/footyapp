import { getSnapshot } from "@/lib/data";
import EuroStandingsClient from "@/components/EuroStandingsClient";

export default function StandingsPage() {
  const data = getSnapshot();
  return <EuroStandingsClient tables={data.league_tables || {}} />;
}
