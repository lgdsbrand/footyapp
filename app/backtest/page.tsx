import { getSnapshot } from "@/lib/data";
import EuroBacktestClient from "@/components/EuroBacktestClient";

export default function BacktestPage() {
  const data = getSnapshot();
  return <EuroBacktestClient backtest={data.backtest} />;
}
