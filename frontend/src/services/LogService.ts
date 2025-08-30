import api from "./apiClient";
import type {
  DashboardStats,
  LogEntry,
  LogFile,
  LogStats,
  SourceActivity,
} from "./types";

export const LogService = {
  // Upload a log file
  uploadLog: async (file: File, onProgress?: (percent: number) => void) => {
    const formData = new FormData();
    formData.append("file", file);

    return api.post("/api/logs/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (onProgress) {
          const percent = Math.round((e.loaded * 100) / (e.total ?? 1));
          onProgress(percent);
        }
      },
    });
  },

  // List all log files for the current user
  getFiles: async (): Promise<LogFile[]> => {
    const res = await api.get<LogFile[]>("/api/logs");
    return res.data;
  },

  deleteFile: async (fileId: number): Promise<void> => {
    const res = await api.delete(`api/logs/${fileId}`);
    return res.data;
  },

  // Fetch entries for a given log file
  getEntries: async (
    fileId: number,
    level?: string,
    from?: string,
    to?: string
  ): Promise<LogEntry[]> => {
    const params: Record<string, string> = {};
    if (level && level !== "all") params.level = level;
    if (from) params.from = from;
    if (to) params.to = to;

    const res = await api.get<LogEntry[]>(`/api/logs/${fileId}/entries`, {
      params,
    });
    return res.data;
  },

  // Fetch stats for a given log file
  getStats: async (fileId: number): Promise<LogStats> => {
    const res = await api.get<LogStats>(`/api/logs/${fileId}/stats`);
    return res.data;
  },

  // Dashboard methods
  getDashboardStats: async (): Promise<DashboardStats> => {
    const res = await api.get<DashboardStats>("/api/logs/dashboard/stats");
    return res.data;
  },

  getRecentLogs: async (limit = 10, level?: string): Promise<LogEntry[]> => {
    const params = new URLSearchParams();
    params.append("limit", limit.toString());
    if (level && level !== "all") params.append("level", level);

    const res = await api.get<LogEntry[]>(
      `/api/logs/dashboard/recent?${params}`
    );
    return res.data;
  },

  getAggregatedStats: async (): Promise<LogStats> => {
    const res = await api.get<LogStats>("/api/logs/analytics/aggregated-stats");
    return res.data;
  },

  getSourceActivity: async (): Promise<SourceActivity[]> => {
    const res = await api.get<SourceActivity[]>("/api/logs/analytics/activity");
    return res.data;
  },
};
