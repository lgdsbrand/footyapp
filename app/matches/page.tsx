import { getSnapshot } from "@/lib/data";
import EuroMatchesClient from "@/components/EuroMatchesClient";

export default function MatchesPage() {
  const data = getSnapshot();
  return (
    <EuroMatchesClient
      matchups={data.matchups || []}
      recentResults={data.recent_results || []}
      generatedAt={data.generated_at}
    />
  );
}
