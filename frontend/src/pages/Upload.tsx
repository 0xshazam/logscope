import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/context/AuthContext";
import { LogService } from "@/services/LogService";
import { Shield, Trash2, Upload } from "lucide-react";
import { useState } from "react";

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

export function Uploadd() {
  const { user } = useAuth();
  const isAdmin = user?.roles.includes("ADMIN");

  const [files, setFiles] = useState<UploadFile[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    const newFiles: UploadFile[] = Array.from(selectedFiles).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      file,
      progress: 0,
      status: "pending",
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    const droppedFiles = event.dataTransfer.files;
    if (!droppedFiles) return;

    const newFiles: UploadFile[] = Array.from(droppedFiles).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      file,
      progress: 0,
      status: "pending",
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleUploadFile = async (uploadFile: UploadFile) => {
    if (uploadFile.status !== "pending") return;

    setFiles((prev) =>
      prev.map((f) =>
        f.id === uploadFile.id ? { ...f, status: "uploading" } : f
      )
    );

    try {
      await LogService.uploadLog(uploadFile.file, (progress) => {
        setFiles((prev) =>
          prev.map((f) => (f.id === uploadFile.id ? { ...f, progress } : f))
        );
      });

      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadFile.id
            ? { ...f, status: "success", progress: 100 }
            : f
        )
      );
    } catch (error) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadFile.id
            ? {
                ...f,
                status: "error",
                error: error instanceof Error ? error.message : "Upload failed",
              }
            : f
        )
      );
    }
  };

  const uploadAllFiles = async () => {
    const pendingFiles = files.filter((f) => f.status === "pending");
    for (const file of pendingFiles) {
      await handleUploadFile(file);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const clearCompletedFiles = () => {
    setFiles((prev) => prev.filter((f) => f.status !== "success"));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "error":
        return "text-destructive";
      case "uploading":
        return "text-blue-600";
      default:
        return "text-muted-foreground";
    }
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
            <h1 className="text-2xl font-bold text-foreground">Upload Logs</h1>
            {isAdmin && <Badge variant="primary" className="mt-1">Admin Mode</Badge>}
          </div>
          <p className="text-muted-foreground">
            {isAdmin
              ? "Upload log files as an administrator. These will be associated with your admin account."
              : "Upload your application log files for analysis and monitoring."}
          </p>
        </div>
        {files.length > 0 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearCompletedFiles}
              disabled={!files.some((f) => f.status === "success")}
            >
              Clear Completed
            </Button>
          </div>
        )}
      </div>

      {/* Admin Notice */}
      {isAdmin && (
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Administrator Upload:</strong> Files uploaded here will be
            owned by your admin account and will be visible to all users in
            analytics. Use this for system logs or when uploading on behalf of
            the organization.
          </AlertDescription>
        </Alert>
      )}

      {/* File Upload Zone */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Log Files
          </CardTitle>
          <CardDescription>
            Files are processed automatically. Stats will update within ~15
            seconds.
            {isAdmin &&
              " As an admin, your uploads will be visible system-wide."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? "border-primary bg-primary/10"
                : "border-muted-foreground/25 hover:border-muted-foreground/50"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <Upload
              className={`mx-auto h-12 w-12 mb-4 ${
                dragActive ? "text-primary" : "text-muted-foreground"
              }`}
            />
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                {dragActive ? (
                  "Drop your files here"
                ) : (
                  <>
                    Drop your log files here, or{" "}
                    <label className="text-primary hover:text-primary/80 cursor-pointer font-medium">
                      browse
                      <input
                        type="file"
                        className="hidden"
                        accept=".log,.txt,.json"
                        multiple
                        onChange={handleFileSelect}
                      />
                    </label>
                  </>
                )}
              </p>
              <p className="text-xs text-muted-foreground">
                Supports .log, .txt, .json files up to 50MB each
              </p>
            </div>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium">
                  Upload Queue ({files.length} files)
                </h3>
                <div className="flex gap-2">
                  <Button
                    onClick={uploadAllFiles}
                    size="sm"
                    disabled={!files.some((f) => f.status === "pending")}
                  >
                    Upload All (
                    {files.filter((f) => f.status === "pending").length})
                  </Button>
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {files.map((uploadFile) => (
                  <div
                    key={uploadFile.id}
                    className="flex items-center justify-between border rounded-lg p-3 bg-card"
                  >
                    <div className="flex-1 mr-4">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">
                          {uploadFile.file.name}
                        </p>
                        <Badge
                          variant="outline"
                          className={getStatusColor(uploadFile.status)}
                        >
                          {uploadFile.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(uploadFile.file.size)}
                        {isAdmin && uploadFile.status === "pending" && (
                          <span className="ml-2 text-amber-600">
                            • Will upload as admin
                          </span>
                        )}
                      </p>

                      {uploadFile.status === "uploading" && (
                        <div className="mt-2">
                          <Progress
                            value={uploadFile.progress}
                            className="h-2"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            {uploadFile.progress}% uploaded
                          </p>
                        </div>
                      )}

                      {uploadFile.status === "error" && (
                        <p className="text-xs text-destructive mt-1">
                          {uploadFile.error}
                        </p>
                      )}

                      {uploadFile.status === "success" && (
                        <p className="text-xs text-green-600 mt-1">
                          ✓ Upload completed successfully
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {uploadFile.status === "pending" && (
                        <Button
                          onClick={() => handleUploadFile(uploadFile)}
                          size="sm"
                          variant="outline"
                        >
                          Upload
                        </Button>
                      )}
                      <Button
                        onClick={() => removeFile(uploadFile.id)}
                        size="sm"
                        variant="ghost"
                        disabled={uploadFile.status === "uploading"}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Supported Formats:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>
                  • <strong>Nginx:</strong> Combined log format
                </li>
                <li>
                  • <strong>Apache:</strong> Combined log format
                </li>
                <li>
                  • <strong>Syslog:</strong> RFC3164 format
                </li>
                <li>
                  • <strong>JSON:</strong> Structured logs
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Processing:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Files are parsed automatically</li>
                <li>• Invalid entries are filtered out</li>
                <li>• Stats update within 15 seconds</li>
                <li>• Maximum file size: 50MB</li>
              </ul>
            </div>
          </div>
          {/* {isAdmin && (
            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                <strong>Admin Note:</strong> Your uploaded files will be visible
                to all users in analytics and dashboard statistics. Consider
                this when uploading sensitive logs.
              </p>
            </div>
          )} */}
        </CardContent>
      </Card>
    </div>
  );
}
