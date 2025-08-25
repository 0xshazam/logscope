export interface LogFile {
  uploadedAt: string | number | Date;
  logFileId: number;
  fileName: string;
  uploadTime: string;
  fileSize: number;
  entryCount: number;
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
  logEntryId: number;
  logFileId: number;
  source: string;
  logLevel: string;
  logTime: string;
  rawLog: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  parsedData?: any;
}

export interface HourlyCount {
  hour: string; //"2025-08-19T14:00:00" or similar
  count: number;
}

// dashboard stats
export interface DashboardStats {
  totalLogs: number;
  errorCount: number;
  warningCount: number;
  infoCount: number;
  uploadsToday: number;
  avgProcessingTime: string;
}
