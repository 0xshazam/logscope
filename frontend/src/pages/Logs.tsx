import { extendColumns, extractLogMessage } from "@/components/Columns";
import { DataTable } from "@/components/DataTable";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { LogService } from "@/services/LogService";
import type { LogEntry, LogFile } from "@/services/types";
import { format } from "date-fns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";

export function Logs() {
  const { user } = useAuth();
  const isAdmin = user?.roles.includes("ADMIN");
  const [logFiles, setLogFiles] = useState<LogFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<LogFile | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<LogFile | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const handleDeleteFile = async () => {
    if (!fileToDelete || !isAdmin) return;

    setDeleting(true);
    try {
      await LogService.deleteFile(fileToDelete.logFileId);

      // Remove from local state
      setLogFiles((prev) =>
        prev.filter((f) => f.logFileId !== fileToDelete.logFileId)
      );

      // Clear selected file if it was the deleted one
      if (selectedFile?.logFileId === fileToDelete.logFileId) {
        setSelectedFile(null);
        setEntries([]);
      }

      setDeleteDialogOpen(false);
      setFileToDelete(null);
    } catch (err) {
      console.error("Error deleting file:", err);
      setError("Failed to delete file");
    } finally {
      setDeleting(false);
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
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">
              Log Management{" "}
            </h1>
            {isAdmin && (
              <Badge variant="primary" className="mt-1">
                Admin View
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground">
            {isAdmin
              ? "View and manage all application logs across all users"
              : "View and analyze your application logs"}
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

      {error && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
          {error}
        </div>
      )}

      {/* Log Files Overview */}
      <Card>
        <CardHeader>
          {isAdmin ? "All Log Files" : "Uploaded Log Files"}{" "}
          <CardDescription>
            {isAdmin
              ? "All log file uploads from all users and processing status"
              : "Recent log file uploads and processing status"}{" "}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading log files...</p>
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
                      {isAdmin && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <User className="h-3 w-3" />
                          <span>{file.owner.username}</span>
                        </div>
                      )}
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(file.fileSize)} • {file.entryCount}{" "}
                        entries • Uploaded{" "}
                        {format(
                          new Date(file.uploadTime.split(".")[0]),
                          "MMM d, yyyy 'at' h:mm a"
                        )}
                        {isAdmin && (
                          <span className="ml-2">by {file.owner.email}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success">Completed</Badge>
                    {isAdmin && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFileToDelete(file);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>{" "}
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
            {selectedFile && isAdmin && (
              <div className="text-sm font-normal text-muted-foreground mt-1">
                Owner: {selectedFile.owner.username} ({selectedFile.owner.email}
                )
              </div>
            )}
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
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Log File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{fileToDelete?.fileName}"? This
              action cannot be undone and will remove all associated log
              entries.
              {fileToDelete && (
                <div className="mt-2 text-sm">
                  <strong>Owner:</strong> {fileToDelete.owner.username} (
                  {fileToDelete.owner.email})
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFile}
              disabled={deleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
