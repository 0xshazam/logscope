import { AppAreaChart } from "@/components/AppAreaChart";
import { AppBarChart } from "@/components/AppBarChart";
import { AppPieChart } from "@/components/AppPieChart";
import { ErrorTrendsChart } from "@/components/ErrorTrendsChart";
import { RecentErrorsList } from "@/components/RecentErrorsList";
import { TopErrorSources } from "@/components/TopErrorSources";

const Analytics = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground">
          Monitor your log data and system performance
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 2xl:grid-cols-4 gap-4">
        <div className="bg-card/80 backdrop-blur border shadow-sm p-4 rounded-lg lg:col-span-2">
          <AppBarChart />
        </div>
        <div className="bg-card/80 backdrop-blur border shadow-sm p-4 rounded-lg">
          <AppPieChart />
        </div>
        <div className="bg-card/80 backdrop-blur border shadow-sm p-4 rounded-lg">
          <RecentErrorsList />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 2xl:grid-cols-4 gap-4">
        <div className="bg-card/80 backdrop-blur border shadow-sm p-4 rounded-lg lg:col-span-2">
          <ErrorTrendsChart />
        </div>
        <div className="bg-card/80 backdrop-blur border shadow-sm p-4 rounded-lg lg:col-span-2">
          <TopErrorSources />
        </div>
      </div>
      <div className="bg-card/80 backdrop-blur border shadow-sm p-4 rounded-lg">
        <AppAreaChart />
      </div>
    </div>
  );
};

export default Analytics;
