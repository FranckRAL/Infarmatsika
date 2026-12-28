
import OverviewChart, { type ChartData } from "./OverviewChart";
import RecentCycles, { type RecentCycle } from "./RecentCycles";

interface DashboardOverviewProps {
  chartData: ChartData[];
  recentCycles: RecentCycle[];
}

export default function DashboardOverview({
  chartData,
  recentCycles,
}: DashboardOverviewProps) {
  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
      <OverviewChart data={chartData} />
      <RecentCycles cycles={recentCycles} />
    </section>
  );
}
