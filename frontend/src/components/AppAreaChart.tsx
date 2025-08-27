import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import api from "@/services/apiClient";
import type { SourceActivityDto } from "@/services/types";
import { Server, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface ChartData {
  hour: string;
  displayHour: string;
  [key: string]: string | number; // Dynamic source properties
}

const sourceColors = {
  nginx: "var(--chart-1)",
  apache: "var(--chart-2)",
  syslog: "var(--chart-3)",
  mysql: "var(--chart-4)",
  postgres: "var(--chart-5)",
  redis: "var(--chart-1)",
  mongodb: "var(--chart-2)",
  elasticsearch: "var(--chart-3)",
  default: "var(--chart-4)",
};

export function AppAreaChart() {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [chartConfig, setChartConfig] = useState<ChartConfig>({});

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<SourceActivityDto[]>(
        "/api/logs/analytics/sources/activity"
      );
      const sourceActivity = response.data;

      if (sourceActivity.length === 0) {
        setChartData([]);
        return;
      }

      // Get unique sources and hours
      const uniqueSources = [
        ...new Set(sourceActivity.map((item) => item.source)),
      ];
      const uniqueHours = [
        ...new Set(sourceActivity.map((item) => item.hour.toString())),
      ]
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
        .slice(-24); // Last 24 hours

      setSources(uniqueSources);

      // Build chart config dynamically
      const config: ChartConfig = {};
      uniqueSources.forEach((source) => {
        config[source] = {
          label: source.charAt(0).toUpperCase() + source.slice(1),
          color:
            sourceColors[source as keyof typeof sourceColors] ||
            sourceColors.default,
        };
      });
      setChartConfig(config);

      // Transform data for area chart
      const transformedData: ChartData[] = uniqueHours.map((hour) => {
        const hourData: ChartData = {
          hour: hour,
          displayHour: formatHourDisplay(new Date(hour)),
        };

        // Add each source's count for this hour
        uniqueSources.forEach((source) => {
          const sourceData = sourceActivity.find(
            (item) => item.hour.toString() === hour && item.source === source
          );
          hourData[source] = sourceData?.count || 0;
        });

        return hourData;
      });

      setChartData(transformedData);
    } catch (err) {
      console.error("Error fetching sources activity:", err);
      setError("Failed to load chart data");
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
        <h3 className="text-lg font-semibold">Log Sources Activity</h3>
        <div className="h-[250px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Sources Activity</h3>
        <div className="h-[250px] flex items-center justify-center">
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (chartData.length === 0 || sources.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Log Sources Activity</h3>
        <div className="h-[250px] flex items-center justify-center">
          <div className="text-center">
            <Server className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No source activity data
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              Upload logs from different sources to see activity
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalActivity = chartData.reduce((sum, hourData) => {
    return (
      sum +
      sources.reduce((hourSum, source) => {
        return hourSum + ((hourData[source] as number) || 0);
      }, 0)
    );
  }, 0);

  const mostActiveSource = sources.reduce((prev, current) => {
    const prevTotal = chartData.reduce(
      (sum, item) => sum + ((item[prev] as number) || 0),
      0
    );
    const currentTotal = chartData.reduce(
      (sum, item) => sum + ((item[current] as number) || 0),
      0
    );
    return currentTotal > prevTotal ? current : prev;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Log Sources Activity</h3>
        <div className="text-sm text-muted-foreground">
          {sources.length} sources active
        </div>
      </div>

      <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
        <AreaChart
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
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <defs>
            {sources.map((source) => (
              <linearGradient
                key={source}
                id={`fill${source}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={`var(--color-${source})`}
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor={`var(--color-${source})`}
                  stopOpacity={0.1}
                />
              </linearGradient>
            ))}
          </defs>
          {sources.map((source) => (
            <Area
              key={source}
              dataKey={source}
              type="natural"
              fill={`url(#fill${source})`}
              fillOpacity={0.4}
              stroke={`var(--color-${source})`}
              stackId="a"
            />
          ))}
        </AreaChart>
      </ChartContainer>

      <div className="flex flex-col mt-4 gap-2 items-center">
        <div className="flex items-center gap-2 leading-none font-medium">
          Most active: {mostActiveSource}
          <TrendingUp className="h-4 w-4 text-green-500" />
        </div>
        <div className="text-muted-foreground leading-none text-sm">
          Total activity: {totalActivity.toLocaleString()} logs • Last 24 hours
        </div>
      </div>
    </div>
  );
}
