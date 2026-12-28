import DashboardOverview from "@/components/dashboard/DashboardOverview";
import { PoultryBanner } from "@/components/dashboard/poultry-banner";
import { QuickActionsBar } from "@/components/dashboard/QuickActionBar";
import StatsGrid from "@/components/dashboard/StatsGrid";
import { stats, chartData, recentCycles } from "@/constants";

const Page = () => {
  return (
    <>
      <PoultryBanner userName="Franck" imageSrc="/images/banner.webp" />
      <div className="space-y-6 mb-6">
        <StatsGrid stats={stats} />
      </div>
      <div className="space-y-6 mb-6">
        <DashboardOverview chartData={chartData} recentCycles={recentCycles} />
      </div>
      <div className="space-y-6 mb-6">
        <QuickActionsBar />
      </div>
    </>
  );
};

export default Page;
