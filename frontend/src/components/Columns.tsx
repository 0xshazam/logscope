import { Badge } from "@/components/ui/badge";
import type { LogEntry } from "@/services/types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Eye } from "lucide-react";
import { DataTableColumnHeader } from "./DataTableColumnHeader";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";

// helper to extract readable message
export const extractLogMessage = (log: LogEntry) => {
  //try parsed data first
  if (log.parsedData && typeof log.parsedData === "object") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const parsed: any = log.parsedData;
    //for web server logs
    if (parsed.request) return parsed.request;
    //for json
    if (parsed.message) return parsed.message;
    //for syslog
    if (parsed.process && parsed.message)
      return `[${parsed.process}] ${parsed.message}`;
  }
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

export const baseColumns: ColumnDef<LogEntry>[] = [
  {
    accessorKey: "logLevel",
    header: "Level",
    cell: ({ row }) => getLevelBadge(row.original.logLevel),
  },
  {
    accessorKey: "message",
    header: "Message",
    cell: ({ row }) => extractLogMessage(row.original),
  },
  {
    accessorKey: "source",
    header: "Source",
    cell: ({ row }) => <Badge variant="outline">{row.original.source}</Badge>,
  },
  {
    accessorKey: "logTime",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Timestamp" />
    ),
    cell: ({ row }) => new Date(row.original.logTime).toLocaleString(),
  },
];

export const extendColumns: ColumnDef<LogEntry>[] = [
  ...baseColumns,
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const log = row.original;
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getLevelBadge(log.logLevel)}
                Log Entry Details
              </DialogTitle>
              <DialogDescription>
                {format(new Date(log.logTime), "MMMM d, yyyy 'at' h:mm:ss a")} •{" "}
                {log.source}
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Message</h4>
                  <p className="text-sm bg-muted p-3 rounded-md">
                    {extractLogMessage(log)}
                  </p>
                </div>

                {/* Optionally show raw JSON */}
                <div>
                  <h4 className="font-medium mb-2">Raw Log</h4>
                  <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto whitespace-pre-wrap">
                    {log.rawLog}
                  </pre>
                </div>
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      );
    },
  },
];
