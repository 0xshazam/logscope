import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import api from "@/services/apiClient";
import type { LogStats } from "@/services/types";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface ChartData {
  hour: string;   // ISO timestamp (rounded to hour)
  count: number;  // number of logs
  label: string;  // formatted for axis
}

const chartConfig = {
  count: {
    label: "Log Entries",
    icon: Activity,
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function AppBarChart() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trend, setTrend] = useState<"up" | "down" | "stable">("stable");
  const [changePct, setChangePct] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<LogStats>(
        "/api/logs/analytics/aggregated-stats"
      );
      const stats = response.data;

      // ✅ Build timeline for last 24h (hour precision)
      const now = new Date();
      const hours: Date[] = [];
      for (let i = 23; i >= 0; i--) {
        const d = new Date(now);
        d.setMinutes(0, 0, 0);
        d.setHours(now.getHours() - i);
        hours.push(d);
      }

      // ✅ Fill with logs (match exact hour)
      const transformed: ChartData[] = hours.map((d) => {
        const match = stats.hourlyCounts.find(
          (item: { hour: string | number | Date; }) =>
            new Date(item.hour).setMinutes(0, 0, 0) === d.getTime()
        );

        return {
          hour: d.toISOString(),
          count: match ? match.count : 0,
          label: d.toLocaleTimeString(undefined, { hour: "2-digit" }),
        };
      });

      setChartData(transformed);

      // ✅ Trend calculation (last 6h vs prev 6h)
      if (transformed.length >= 12) {
        const recent = transformed.slice(-6).reduce((s, x) => s + x.count, 0);
        const prev = transformed.slice(-12, -6).reduce((s, x) => s + x.count, 0);

        if (prev > 0) {
          const pct = ((recent - prev) / prev) * 100;
          setChangePct(Math.abs(pct));
          setTrend(pct > 5 ? "up" : pct < -5 ? "down" : "stable");
        }
      }
    } catch (err) {
      console.error("Error fetching bar chart data:", err);
      setError("Failed to load log volume");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
        <div className="h-[250px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error || chartData.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
        <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">
          {error || "No log activity in last 24h"}
        </div>
      </div>
    );
  }

  const totalLogs = chartData.reduce((s, x) => s + x.count, 0);
  const avgLogs = Math.round(totalLogs / chartData.length);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Log Volume Over Time</h3>
        <div className="text-sm text-muted-foreground">
          Avg: {avgLogs}/hour
        </div>
      </div>

      <ChartContainer config={chartConfig} className="min-h-[220px] w-full">
        <BarChart
          data={chartData}
          margin={{ left: 12, right: 12, top: 12, bottom: 12 }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            interval={2} // ✅ show every 2nd tick
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
            allowDecimals={false}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(val, _, obj) => [
                  `${val} logs`,
                  new Date(obj.payload.hour).toLocaleString(),
                ]}
              />
            }
          />
          <Bar
            dataKey="count"
            fill="var(--color-count)"
            radius={[4, 4, 0, 0]}
            name="Logs"
          />
        </BarChart>
      </ChartContainer>

      <div className="flex flex-col mt-3 gap-1 items-center">
        {trend === "up" && (
          <span className="flex items-center gap-2 font-medium text-green-600">
            Activity trending up by {changePct.toFixed(1)}% <TrendingUp className="h-4 w-4" />
          </span>
        )}
        {trend === "down" && (
          <span className="flex items-center gap-2 font-medium text-red-600">
            Activity trending down by {changePct.toFixed(1)}% <TrendingDown className="h-4 w-4" />
          </span>
        )}
        {trend === "stable" && (
          <span className="flex items-center gap-2 font-medium text-blue-500">
            Activity stable <Activity className="h-4 w-4" />
          </span>
        )}
        <span className="text-muted-foreground text-sm">
          Total: {totalLogs} logs • Last 24h
        </span>
      </div>
    </div>
  );
}
