import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import { LogService } from "@/services/LogService";
import type { LogStats } from "@/services/types";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface ChartData {
  hour: string;
  logs: number;
  displayHour: string;
}

const chartConfig = {
  logs: {
    label: "Log Entries",
    icon: Activity,
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function AppBarChart() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trend, setTrend] = useState<{
    direction: "up" | "down" | "stable";
    percentage: number;
  }>({
    direction: "stable",
    percentage: 0,
  });

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const stats: LogStats = await LogService.getAggregatedStats();

      // Transform and sort data
      const transformedData: ChartData[] = stats.hourlyCounts
        .map((item) => {
          const hourDate = new Date(item.hour);
          return {
            hour: item.hour.toString(),
            logs: item.count,
            displayHour: formatHourDisplay(hourDate),
          };
        })
        .sort((a, b) => new Date(a.hour).getTime() - new Date(b.hour).getTime())
        .slice(-24); // Last 24 hours

      setChartData(transformedData);

      // Calculate trend
      if (transformedData.length >= 2) {
        const recent = transformedData
          .slice(-6)
          .reduce((sum, item) => sum + item.logs, 0);
        const previous = transformedData
          .slice(-12, -6)
          .reduce((sum, item) => sum + item.logs, 0);

        if (previous > 0) {
          const change = ((recent - previous) / previous) * 100;
          setTrend({
            direction: change > 5 ? "up" : change < -5 ? "down" : "stable",
            percentage: Math.abs(change),
          });
        }
      }
    } catch (err) {
      console.error("Error fetching aggregated stats:", err);
      setError("Failed to load chart data");
    } finally {
      setLoading(false);
    }
  };

  const formatHourDisplay = (date: Date): string => {
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
          <div className="text-sm text-muted-foreground">Last 24 hours</div>
        </div>
        <div className="h-[250px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
          <div className="text-sm text-muted-foreground">Last 24 hours</div>
        </div>
        <div className="h-[250px] flex items-center justify-center">
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
          <div className="text-sm text-muted-foreground">Last 24 hours</div>
        </div>
        <div className="h-[250px] flex items-center justify-center">
          <div className="text-center">
            <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No activity data available
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              Start logging to see trends
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalLogs = chartData.reduce((sum, item) => sum + item.logs, 0);
  const avgLogsPerHour = Math.round(totalLogs / Math.max(chartData.length, 1));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
        <div className="text-sm text-muted-foreground">
          Avg: {avgLogsPerHour}/hour
        </div>
      </div>

      <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="var(--border)"
          />

          <XAxis
            dataKey="displayHour"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#6b7280" }}
            interval="preserveStartEnd"
            minTickGap={40}
            angle={0} // keep straight, no tilt
          />

          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#6b7280" }}
            allowDecimals={false}
          />

          <ChartTooltip
            cursor={{ fill: "rgba(0,0,0,0.05)" }}
            labelFormatter={(_, payload) => {
              if (payload && payload.length > 0) {
                const raw = payload[0].payload.hour;
                return new Date(raw).toLocaleString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                });
              }
              return "";
            }}
            formatter={(value) => [`${value} logs`]}
          />

          <Bar
            dataKey="logs"
            fill="var(--color-logs)"
            radius={[8, 8, 0, 0]}
            barSize={45}
          />
        </BarChart>
      </ChartContainer>

      <div className="flex flex-col mt-4 gap-2 items-center">
        <div className="flex items-center gap-2 leading-none font-medium">
          {trend.direction === "up" && (
            <>
              Activity trending up by {trend.percentage.toFixed(1)}%
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          )}
          {trend.direction === "down" && (
            <>
              Activity trending down by {trend.percentage.toFixed(1)}%
              <TrendingDown className="h-4 w-4 text-red-500" />
            </>
          )}
          {trend.direction === "stable" && (
            <>
              Activity levels stable
              <Activity className="h-4 w-4 text-blue-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none text-sm">
          Total: {totalLogs.toLocaleString()} logs • Last 24 hours
        </div>
      </div>
    </div>
  );
}
