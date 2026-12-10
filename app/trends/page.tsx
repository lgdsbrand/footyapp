import { getSnapshot } from "@/lib/data";
import EuroTrendsClient from "@/components/EuroTrendsClient";

export default function TrendsPage() {
  const data = getSnapshot();
  return (
    <EuroTrendsClient
      trends={data.trend_radar || []}
      matchups={data.matchups || []}
      generatedAt={data.generated_at}
    />
  );
}
