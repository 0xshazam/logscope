import { Badge } from "@/components/ui/badge";
import { LogService } from "@/services/LogService";
import type { LogEntry } from "@/services/types";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

export function RecentErrorsList() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get recent ERROR logs
      const recentLogs = await LogService.getRecentLogs(6, "ERROR");
      setLogs(recentLogs);
    } catch (err) {
      console.error("Error fetching recent errors:", err);
      setError("Failed to load recent errors");
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const truncateMessage = (message: string, maxLength: number = 50): string => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + "...";
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Recent Critical Logs</h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Recent Critical Logs</h3>
        <div className="text-center py-8">
          <p className="text-muted-foreground text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Recent Critical Logs</h3>
        <div className="text-center py-8">
          <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-muted-foreground text-sm">No recent errors</p>
          <p className="text-muted-foreground text-xs">
            System running smoothly
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Recent Critical Logs</h3>
        <Badge variant="destructive" className="text-xs">
          {logs.length} errors
        </Badge>
      </div>

      <div className="space-y-3 max-h-56 overflow-y-auto">
        {logs.map((log) => (
          <div
            key={log.logEntryId}
            className="flex items-start gap-3 p-3 rounded-lg border border-red-200/20 bg-red-50/10"
          >
            <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-sm font-medium text-red-600 truncate">
                  {log.source}
                </p>
                <Badge
                  variant="outline"
                  className="text-xs border-red-200 text-red-600"
                >
                  {formatTimeAgo(log.logTime)}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 break-words">
                {truncateMessage(log.rawLog, 80)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
