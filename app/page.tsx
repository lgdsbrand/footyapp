import { getSnapshot } from "@/lib/data";
import EuroDashboardClient from "@/components/EuroDashboardClient";

export default function HomePage() {
  const data = getSnapshot();
  return <EuroDashboardClient data={data} />;
}
