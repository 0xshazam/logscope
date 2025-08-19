import type React from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Activity,
  AlertTriangle,
  Clock,
  Database,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

// Mock data - replace with actual API calls
const mockStats = {
  totalLogs: 12847,
  errorCount: 234,
  warningCount: 1456,
  infoCount: 11157,
  uploadsToday: 8,
  avgProcessingTime: "2.3s",
};

const mockRecentLogs = [
  {
    id: 1,
    level: "ERROR",
    message: "Database connection failed",
    timestamp: "2024-01-15 14:30:22",
    source: "api-server",
  },
  {
    id: 2,
    level: "WARN",
    message: "High memory usage detected",
    timestamp: "2024-01-15 14:28:15",
    source: "worker-01",
  },
  {
    id: 3,
    level: "INFO",
    message: "User authentication successful",
    timestamp: "2024-01-15 14:25:10",
    source: "auth-service",
  },
  {
    id: 4,
    level: "ERROR",
    message: "Payment processing timeout",
    timestamp: "2024-01-15 14:22:45",
    source: "payment-gateway",
  },
  {
    id: 5,
    level: "INFO",
    message: "Backup completed successfully",
    timestamp: "2024-01-15 14:20:30",
    source: "backup-service",
  },
];

export function Dashboard() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [filterLevel, setFilterLevel] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const {user} = useAuth();

  // Mock user data - replace with actual auth context
  const user1 = {
    username: "john_doe",
    displayName: "John Doe",
    avatar: "/placeholder.svg?height=40&width=40",
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setUploadProgress(0);

      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);
            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }
  };
  // console.log(user);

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

  const filteredLogs = mockRecentLogs.filter((log) => {
    const matchesLevel = filterLevel === "all" || log.level === filterLevel;
    const matchesSearch =
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.source.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });
  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarImage
              src={user1.avatar || "/placeholder.svg"}
              alt={user?.username}
            />
            <AvatarFallback>
              {user1.displayName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-muted-foreground">
              Here's what's happening with your logs today.
            </p>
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockStats.totalLogs.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {mockStats.errorCount}
            </div>
            <p className="text-xs text-muted-foreground">-8% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {mockStats.warningCount}
            </div>
            <p className="text-xs text-muted-foreground">+3% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uploads Today</CardTitle>
            <Upload className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.uploadsToday}</div>
            <p className="text-xs text-muted-foreground">
              <Clock className="inline h-3 w-3 mr-1" />
              Avg: {mockStats.avgProcessingTime}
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
            Drag and drop your log files here or click to browse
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
                {filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>{getLevelBadge(log.level)}</TableCell>
                    <TableCell className="font-medium">{log.message}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {log.source}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {log.timestamp}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
