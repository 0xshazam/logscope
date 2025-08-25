import { extendColumns, extractLogMessage } from "@/components/Columns";
import { DataTable } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogService } from "@/services/LogService";
import type { LogEntry, LogFile } from "@/services/types";
import { format } from "date-fns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";

export function Logs() {
  const [logFiles, setLogFiles] = useState<LogFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<LogFile | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        setLoading(true);
        const files = await LogService.getFiles();
        // we assume they're completed, so no status filtering here
        setLogFiles(files);
      } catch (err) {
        console.error("Error fetching log files:", err);
        setError("Failed to load log files");
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, []);

  const fetchEntries = async (fileId: number) => {
    setLoadingEntries(true);
    try {
      const data = await LogService.getEntries(fileId);
      setEntries(data);
    } catch (err) {
      console.error("Error fetching log entries:", err);
    } finally {
      setLoadingEntries(false);
    }
  };

  const exportToCSV = (entries: LogEntry[]) => {
    const header = ["Timestamp", "Level", "Source", "Message"];
    const rows = entries.map((log) => [
      format(new Date(log.logTime), "yyyy-MM-dd HH:mm:ss"),
      log.logLevel,
      log.source,
      extractLogMessage(log),
    ]);

    const csvContent = [header, ...rows]
      .map((row) =>
        row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `logs-${format(new Date(), "yyyy-MM-dd")}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = (entries: LogEntry[]) => {
    const doc = new jsPDF();
    doc.text("Log Entries", 14, 16);

    autoTable(doc, {
      head: [["Timestamp", "Level", "Source", "Message"]],
      body: entries.map((log) => [
        format(new Date(log.logTime), "yyyy-MM-dd HH:mm:ss"),
        log.logLevel,
        log.source,
        extractLogMessage(log),
      ]),
      startY: 20,
    });

    doc.save(`logs-${format(new Date(), "yyyy-MM-dd")}.pdf`);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (
      Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Log Management</h1>
          <p className="text-muted-foreground">
            View and analyze your application logs
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportToCSV(entries)}
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportToPDF(entries)}
          >
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Log Files Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Uploaded Log Files</CardTitle>
          <CardDescription>
            Recent log file uploads and processing status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading log files...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : logFiles.length === 0 ? (
            <p>No log files uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {logFiles.map((file) => (
                <div
                  key={file.logFileId}
                  onClick={() => {
                    setSelectedFile(file);
                    fetchEntries(file.logFileId);
                  }}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <div>
                      <p className="font-medium">{file.fileName}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(file.fileSize)} • {file.entryCount}{" "}
                        entries • Uploaded{" "}
                        {format(
                          new Date(file.uploadTime.split(".")[0]),
                          "MMM d, yyyy 'at' h:mm a"
                        )}
                      </p>
                    </div>
                  </div>
                  <Badge variant="default">Completed</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Log Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {selectedFile
              ? `Entries for ${selectedFile.fileName}`
              : "Select a file to view logs"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingEntries ? (
            <p>Loading entries...</p>
          ) : !selectedFile ? (
            <p className="text-muted-foreground">
              Choose a log file above to see entries.
            </p>
          ) : entries.length === 0 ? (
            <p>No entries found for this file.</p>
          ) : (
            <DataTable columns={extendColumns} data={entries} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
