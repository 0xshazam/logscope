import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import api from "@/services/apiClient";
import type { HourlyErrorDto } from "@/services/types";
import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

interface ChartData {
  hour: string;
  errorRate: number;
  errorCount: number;
  totalCount: number;
  displayHour: string;
}

const chartConfig = {
  errorRate: {
    label: "Error Rate (%)",
    color: "var(--chart-5)", // Red color for errors
  },
} satisfies ChartConfig;

export function ErrorTrendsChart() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [avgErrorRate, setAvgErrorRate] = useState(0);
  const [trend, setTrend] = useState<"improving" | "worsening" | "stable">(
    "stable"
  );

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<HourlyErrorDto[]>(
        "/api/logs/analytics/error-trends"
      );
      const errorTrends = response.data;

      if (errorTrends.length === 0) {
        setChartData([]);
        return;
      }

      // Transform and sort data
      const transformedData: ChartData[] = errorTrends
        .map((item) => ({
          hour: item.hour.toString(),
          errorRate: item.errorRate,
          errorCount: item.errorCount,
          totalCount: item.totalCount,
          displayHour: formatHourDisplay(new Date(item.hour)),
        }))
        .sort((a, b) => new Date(a.hour).getTime() - new Date(b.hour).getTime())
        .slice(-24); // Last 24 hours

      setChartData(transformedData);

      // Calculate average error rate
      const totalErrorRate = transformedData.reduce(
        (sum, item) => sum + item.errorRate,
        0
      );
      const avgRate =
        transformedData.length > 0
          ? totalErrorRate / transformedData.length
          : 0;
      setAvgErrorRate(avgRate);

      // Determine trend (compare first half vs second half)
      if (transformedData.length >= 4) {
        const midpoint = Math.floor(transformedData.length / 2);
        const firstHalf = transformedData.slice(0, midpoint);
        const secondHalf = transformedData.slice(midpoint);

        const firstHalfAvg =
          firstHalf.reduce((sum, item) => sum + item.errorRate, 0) /
          firstHalf.length;
        const secondHalfAvg =
          secondHalf.reduce((sum, item) => sum + item.errorRate, 0) /
          secondHalf.length;

        const difference = secondHalfAvg - firstHalfAvg;
        if (difference > 1) setTrend("worsening");
        else if (difference < -1) setTrend("improving");
        else setTrend("stable");
      }
    } catch (err) {
      console.error("Error fetching error trends:", err);
      setError("Failed to load error trends");
    } finally {
      setLoading(false);
    }
  };

  const formatHourDisplay = (date: Date): string => {
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours === 0) return "Now";
    if (diffInHours === 1) return "1h";
    if (diffInHours < 24) return `${diffInHours}h`;

    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Error Trends</h3>
        <div className="h-[200px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Error Trends</h3>
        <div className="h-[200px] flex items-center justify-center">
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Error Trends</h3>
        <div className="h-[200px] flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No error data available
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              Error trends will appear here
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Error Trends</h3>
        <div className="text-sm text-muted-foreground">
          Avg: {avgErrorRate.toFixed(1)}%
        </div>
      </div>

      <ChartContainer config={chartConfig} className="min-h-[180px] w-full">
        <LineChart
          accessibilityLayer
          data={chartData}
          margin={{
            left: 12,
            right: 12,
            top: 12,
            bottom: 12,
          }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="displayHour"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tick={{ fontSize: 12 }}
          />
          <YAxis
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tick={{ fontSize: 12 }}
            domain={[0, "dataMax"]}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value) => [`${value}%`, "Error Rate"]}
                labelFormatter={(value) => `${value} ago`}
              />
            }
          />
          <Line
            dataKey="errorRate"
            type="monotone"
            stroke="var(--color-errorRate)"
            strokeWidth={2}
            dot={{
              fill: "var(--color-errorRate)",
              strokeWidth: 2,
              r: 4,
            }}
            activeDot={{
              r: 6,
              stroke: "var(--color-errorRate)",
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ChartContainer>

      <div className="flex flex-col mt-4 gap-2 items-center">
        <div className="flex items-center gap-2 leading-none font-medium">
          {trend === "improving" && (
            <>
              Error rate improving
              <TrendingDown className="h-4 w-4 text-green-500" />
            </>
          )}
          {trend === "worsening" && (
            <>
              Error rate increasing
              <TrendingUp className="h-4 w-4 text-red-500" />
            </>
          )}
          {trend === "stable" && (
            <>
              Error rate stable
              <AlertTriangle className="h-4 w-4 text-blue-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none text-sm">
          Tracking error rates • Last 24 hours
        </div>
      </div>
    </div>
  );
}
