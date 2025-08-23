import type React from "react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { LogService } from "@/services/LogService";
import type { DashboardStats, LogEntry } from "@/services/types";
import {
  Activity,
  AlertTriangle,
  CircleAlert,
  CircleDot,
  Database,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function Dashboard() {
  const { user } = useAuth();
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recentLogs, setRecentLogs] = useState<LogEntry[]>([]);
  //states for the table filering
  const [filterLevel, setFilterLevel] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchDashboardStats = useCallback(async () => {
    try {
      setError(null);
      const stats = await LogService.getDashboardStats();
      setDashboardStats(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      setError("Failed to load dashboard statistics");
      setDashboardStats({
        totalLogs: 0,
        errorCount: 0,
        warningCount: 0,
        infoCount: 0,
        uploadsToday: 0,
        avgProcessingTime: "0s",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const fetchRecentLogs = async () => {
    try {
      //we will filter locally
      const logs = await LogService.getRecentLogs(50);
      setRecentLogs(logs);
    } catch (error) {
      console.error("Error fetching recent logs:", error);
    }
  };

  useEffect(() => {
    fetchRecentLogs();
  }, []);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      await LogService.uploadLog(file, setUploadProgress);

      // refresh stats after one scheduler cycle
      setTimeout(() => {
        fetchDashboardStats();
        fetchRecentLogs();
      }, 15000); // 15s same as backend schedule
    } catch (error) {
      console.error("Upload failed:", error);
      setError("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const extractLogMessage = (log: LogEntry) => {
    // Try parsed data first
    if (log.parsedData && typeof log.parsedData === "object") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const parsed = log.parsedData as any;
      // For web server logs (nginx/apache)
      if (parsed.request) return parsed.request;
      // For JSON logs
      if (parsed.message) return parsed.message;
      // For syslog
      if (parsed.process && parsed.message) {
        return `[${parsed.process}] ${parsed.message}`;
      }
    }
    // Fallback to truncated raw log
    return log.rawLog.length > 100
      ? log.rawLog.substring(0, 100) + "..."
      : log.rawLog;
  };

  const getLevelBadge = (level: string) => {
    const variants = {
      ERROR: "destructive",
      WARN: "secondary",
      INFO: "default",
    } as const;

    return (
      <Badge variant={variants[level as keyof typeof variants] || "default"}>
        {level}
      </Badge>
    );
  };

  // CLIENT-SIDE FILTERING - This was missing!
  const filteredLogs = recentLogs.filter((log) => {
    // Level filter
    const matchesLevel = filterLevel === "all" || log.logLevel === filterLevel;
    // Source filter
    const matchesSource = filterSource === "all" || log.source === filterSource;
    // Search filter
    const message = extractLogMessage(log).toLowerCase();
    const source = log.source.toLowerCase();
    const level = log.logLevel.toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch =
      searchTerm === "" ||
      message.includes(searchLower) ||
      source.includes(searchLower) ||
      level.includes(searchLower);

    return matchesLevel && matchesSource && matchesSearch;
  });

  // Get unique sources for the filter dropdown
  const availableSources = Array.from(
    new Set(recentLogs.map((log) => log.source))
  ).sort();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-muted-foreground">
              Here's what's happening with your logs today.
            </p>
            {error && <p className="text-sm text-destructive mt-1">{error}</p>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Last updated</p>
          <p className="text-sm font-medium">
            {new Date().toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats?.totalLogs?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">Updated just now</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Infos</CardTitle>
            <CircleDot className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">
              {dashboardStats?.infoCount?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">No action required</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {dashboardStats?.warningCount || 0}
            </div>
            <p className="text-xs text-muted-foreground">Review recommended</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <CircleAlert className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {dashboardStats?.errorCount?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uploads Today</CardTitle>
            <Upload className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardStats?.uploadsToday || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Processing pipeline active
            </p>
          </CardContent>
        </Card>
      </div>

      {/* File Upload Zone */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Log Files
          </CardTitle>
          <CardDescription>
            Files are processed automatically. Stats will update within ~15
            seconds.{" "}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-muted-foreground/50 transition-colors">
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Drop your log files here, or{" "}
                <label className="text-primary hover:text-primary/80 cursor-pointer font-medium">
                  browse
                  <input
                    type="file"
                    className="hidden"
                    accept=".log,.txt,.json"
                    onChange={handleFileUpload}
                  />
                </label>
              </p>
              <p className="text-xs text-muted-foreground">
                Supports .log, .txt, .json files up to 50MB
              </p>
            </div>
          </div>

          {isUploading && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Logs
          </CardTitle>
          <CardDescription>
            Latest log entries from your applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="ERROR">Error</SelectItem>
                <SelectItem value="WARN">Warning</SelectItem>
                <SelectItem value="INFO">Info</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="All Sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                {availableSources.map((source) => (
                  <SelectItem key={source} value={source}>
                    {source.charAt(0).toUpperCase() + source.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Level</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <TableRow key={log.logEntryId}>
                      <TableCell>{getLevelBadge(log.logLevel)}</TableCell>
                      <TableCell className="font-medium">
                        {extractLogMessage(log)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <Badge variant="outline">{log.source}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(log.logTime).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-4 text-muted-foreground"
                    >
                      No logs match your current filters
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
