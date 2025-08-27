import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import api from "@/services/apiClient";
import type { SourceErrorDto } from "@/services/types";
import { AlertCircle, Server } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";

interface ChartData {
  source: string;
  errorCount: number;
  errorRate: number;
  totalLogs: number;
}

const chartConfig = {
  errorCount: {
    label: "Error Count",
    color: "var(--chart-5)", // Red
  },
} satisfies ChartConfig;

export function TopErrorSources() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<SourceErrorDto[]>(
        "/api/logs/analytics/sources/errors"
      );
      const sourceErrors = response.data;

      // Transform data and limit to top 5
      const transformedData: ChartData[] = sourceErrors
        .slice(0, 5)
        .map((item) => ({
          source: item.source,
          errorCount: item.totalErrors,
          errorRate: item.errorRate,
          totalLogs: item.totalLogs,
        }));

      setChartData(transformedData);
    } catch (err) {
      console.error("Error fetching top error sources:", err);
      setError("Failed to load error sources");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Top Error Sources</h3>
        <div className="h-[200px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Top Error Sources</h3>
        <div className="h-[200px] flex items-center justify-center">
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Top Error Sources</h3>
        <div className="h-[200px] flex items-center justify-center">
          <div className="text-center">
            <Server className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No error sources found
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              All systems running smoothly
            </p>
          </div>
        </div>
      </div>
    );
  }

  // For horizontal bar chart, we need to reverse the data order
  const reversedData = [...chartData].reverse();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Top Error Sources</h3>
        <Badge variant="destructive" className="text-xs">
          {chartData.length} sources
        </Badge>
      </div>

      <ChartContainer config={chartConfig} className="min-h-[180px] w-full">
        <BarChart
          accessibilityLayer
          data={reversedData}
          layout="horizontal"
          margin={{
            left: 60,
            right: 12,
            top: 12,
            bottom: 12,
          }}
        >
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="source"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={50}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value) => [`${value} errors`, "Error Count"]}
                labelFormatter={(label) => (
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{label}</span>
                    <span className="text-xs text-muted-foreground">
                      {/* Error rate: {props.payload?.errorRate?.toFixed(1)}% */}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {/* Total logs: {props.payload?.totalLogs?.toLocaleString()} */}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Bar
            dataKey="errorCount"
            fill="var(--color-errorCount)"
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ChartContainer>

      {/* Show detailed list below chart */}
      <div className="space-y-2 max-h-32 overflow-y-auto">
        {chartData.map((source, index) => (
          <div
            key={source.source}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  index === 0
                    ? "bg-red-500"
                    : index === 1
                    ? "bg-orange-500"
                    : "bg-yellow-500"
                }`}
              />
              <span className="font-medium">{source.source}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{source.errorRate.toFixed(1)}%</span>
              <AlertCircle className="h-3 w-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
