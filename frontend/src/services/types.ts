// Updated types.ts to match backend DTOs exactly

export interface LogFile {
  logFileId: number;
  fileName: string;
  uploadTime: string; // ISO string from LocalDateTime
  owner: {
    userId: number;
    username: string;
    email: string;
    role: { roleId: number; name: string };
    createdAt: string;
  };
}

export interface LogStats {
  levelCounts: Record<string, number>; // { "INFO": 10, "ERROR": 2 }
  hourlyCounts: { hour: string; count: number }[];
}

export interface LogEntry {
  logEntryId: number; // Changed from 'id' to match backend
  logFileId: number;
  source: string;
  logLevel: string; // Changed from 'level' to match backend
  logTime: string; // Changed from 'logTime' to match backend
  rawLog: string; // Changed from 'message' to match backend - you might want to display this or parsed data
  parsedData?: unknown; // Optional parsed JSON data
}

export interface HourlyCount {
  hour: string; //"2025-08-19T14:00:00" or similar
  count: number;
}

// New interface for dashboard stats
export interface DashboardStats {
  totalLogs: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  uploadsToday: number;
  avgProcessingTime: string;
}