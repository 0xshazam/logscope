import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { LogService } from "@/services/LogService";
import type { DashboardStats } from "@/services/types";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Label, Pie, PieChart } from "recharts";

interface ChartData {
  level: string;
  count: number;
  fill: string;
}

const chartConfig = {
  count: {
    label: "Count",
  },
  INFO: {
    label: "Info",
    color: "var(--chart-1)", 
  },
  WARN: {
    label: "Warning",
    color: "var(--chart-3)", 
  },
  ERROR: {
    label: "Error",
    color: "var(--chart-5)", 
  },
  DEBUG: {
    label: "Debug",
    color: "var(--chart-2)", 
  },
  TRACE: {
    label: "Trace",
    color: "var(--chart-4)", 
  },
} satisfies ChartConfig;

export function AppPieChart() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalLogs, setTotalLogs] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const stats: DashboardStats = await LogService.getDashboardStats();

      // Transform the counts into chart data
      const data: ChartData[] = [
        {
          level: "INFO",
          count: stats.infoCount,
          fill: "var(--color-INFO)",
        },
        {
          level: "WARN",
          count: stats.warningCount,
          fill: "var(--color-WARN)",
        },
        {
          level: "ERROR",
          count: stats.errorCount,
          fill: "var(--color-ERROR)",
        },
      ].filter((item) => item.count > 0);

      setChartData(data);
      setTotalLogs(data.reduce((sum, item) => sum + item.count, 0));
    } catch (err) {
      console.error("Error fetching dashboard stats:", err);
      setError("Failed to load chart data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Level Distribution</h3>
        <div className="h-[300px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Level Distribution</h3>
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Level Distribution</h3>
        <div className="h-[300px] flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No log data available
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              Upload your first log file to see distribution
            </p>
          </div>
        </div>
      </div>
    );
  }

  const errorPercentage =
    chartData.find((d) => d.level === "ERROR")?.count || 0;
  const errorRate =
    totalLogs > 0 ? ((errorPercentage / totalLogs) * 100).toFixed(1) : "0";
  const isHealthy = parseFloat(errorRate) < 5;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Log Level Distribution</h3>
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square max-h-[300px]"
      >
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Pie
            data={chartData}
            dataKey="count"
            nameKey="level"
            innerRadius={60}
            strokeWidth={5}
          >
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-3xl font-bold"
                      >
                        {totalLogs.toLocaleString()}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 24}
                        className="fill-muted-foreground"
                      >
                        Total Logs
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="flex flex-col mt-auto pt-4 gap-2 items-center">
        <div className="flex items-center gap-2 leading-none font-medium">
          {isHealthy ? (
            <>
              System health is good
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          ) : (
            <>
              High error rate detected
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none text-sm">
          Error rate: {errorRate}% • Last 7 days
        </div>
      </div>
    </div>
  );
}
