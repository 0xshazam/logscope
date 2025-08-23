// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Calendar } from "@/components/ui/calendar";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { format } from "date-fns";
// import {
//   AlertCircle,
//   AlertTriangle,
//   CalendarIcon,
//   Download,
//   Eye,
//   Filter,
//   Info,
//   RefreshCw,
//   Search,
// } from "lucide-react";
// import { useEffect, useState } from "react";

// interface LogEntry {
//   id: string;
//   level: "INFO" | "WARN" | "ERROR";
//   message: string;
//   timestamp: string;
//   source: string;
//   details?: string;
//   stackTrace?: string;
// }

// interface LogFile {
//   id: string;
//   filename: string;
//   uploadedAt: string;
//   size: number;
//   entryCount: number;
//   status: "processing" | "completed" | "error";
// }

// export function Logs() {
//   const [logs, setLogs] = useState<LogEntry[]>([]);
//   const [logFiles, setLogFiles] = useState<LogFile[]>([]);
//   const [loading, setLoading] = useState(false);
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

//   // Filters
//   const [searchTerm, setSearchTerm] = useState("");
//   const [levelFilter, setLevelFilter] = useState("all");
//   const [sourceFilter, setSourceFilter] = useState("all");
//   const [dateFrom, setDateFrom] = useState<Date>();
//   const [dateTo, setDateTo] = useState<Date>();

//   // Pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalEntries, setTotalEntries] = useState(0);
//   const itemsPerPage = 50;

//   // Mock data - replace with actual API calls
//   const mockLogFiles: LogFile[] = [
//     {
//       id: "1",
//       filename: "app-server.log",
//       uploadedAt: "2024-01-15T10:30:00Z",
//       size: 2048576,
//       entryCount: 1250,
//       status: "completed",
//     },
//     {
//       id: "2",
//       filename: "error.log",
//       uploadedAt: "2024-01-15T09:15:00Z",
//       size: 512000,
//       entryCount: 89,
//       status: "completed",
//     },
//     {
//       id: "3",
//       filename: "worker-01.log",
//       uploadedAt: "2024-01-15T08:45:00Z",
//       size: 1024000,
//       entryCount: 567,
//       status: "processing",
//     },
//   ];

//   const mockLogs: LogEntry[] = [
//     {
//       id: "1",
//       level: "ERROR",
//       message:
//         "Database connection failed: Connection timeout after 30 seconds",
//       timestamp: "2024-01-15T14:30:22.123Z",
//       source: "api-server",
//       details: "Failed to connect to PostgreSQL database at localhost:5432",
//       stackTrace:
//         "java.sql.SQLException: Connection timeout\n\tat com.example.DatabaseManager.connect(DatabaseManager.java:45)",
//     },
//     {
//       id: "2",
//       level: "WARN",
//       message: "High memory usage detected: 85% of heap space used",
//       timestamp: "2024-01-15T14:28:15.456Z",
//       source: "worker-01",
//       details: "Current heap usage: 850MB / 1000MB",
//     },
//     {
//       id: "3",
//       level: "INFO",
//       message: "User authentication successful for user: john.doe@example.com",
//       timestamp: "2024-01-15T14:25:10.789Z",
//       source: "auth-service",
//       details: "Login from IP: 192.168.1.100, User-Agent: Mozilla/5.0...",
//     },
//     {
//       id: "4",
//       level: "ERROR",
//       message: "Payment processing failed: Invalid credit card number",
//       timestamp: "2024-01-15T14:22:45.321Z",
//       source: "payment-gateway",
//       details: "Transaction ID: txn_1234567890, Amount: $99.99",
//     },
//     {
//       id: "5",
//       level: "INFO",
//       message: "Scheduled backup completed successfully",
//       timestamp: "2024-01-15T14:20:30.654Z",
//       source: "backup-service",
//       details: "Backup size: 2.3GB, Duration: 45 minutes",
//     },
//   ];

//   useEffect(() => {
//     fetchLogs();
//     fetchLogFiles();
//   }, [currentPage, searchTerm, levelFilter, sourceFilter, dateFrom, dateTo]);

//   const fetchLogs = async () => {
//     setLoading(true);
//     try {
//       // Simulate API call to /api/logs
//       // eslint-disable-next-line @typescript-eslint/no-unused-vars
//       const params = new URLSearchParams({
//         page: currentPage.toString(),
//         limit: itemsPerPage.toString(),
//         ...(searchTerm && { search: searchTerm }),
//         ...(levelFilter !== "all" && { level: levelFilter }),
//         ...(sourceFilter !== "all" && { source: sourceFilter }),
//         ...(dateFrom && { dateFrom: dateFrom.toISOString() }),
//         ...(dateTo && { dateTo: dateTo.toISOString() }),
//       });

//       // const response = await fetch(`/api/logs?${params}`)
//       // const data = await response.json()

//       // Mock response
//       setTimeout(() => {
//         let filteredLogs = [...mockLogs];

//         if (searchTerm) {
//           filteredLogs = filteredLogs.filter(
//             (log) =>
//               log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
//               log.source.toLowerCase().includes(searchTerm.toLowerCase())
//           );
//         }

//         if (levelFilter !== "all") {
//           filteredLogs = filteredLogs.filter(
//             (log) => log.level === levelFilter
//           );
//         }

//         if (sourceFilter !== "all") {
//           filteredLogs = filteredLogs.filter(
//             (log) => log.source === sourceFilter
//           );
//         }

//         setLogs(filteredLogs);
//         setTotalEntries(filteredLogs.length);
//         setTotalPages(Math.ceil(filteredLogs.length / itemsPerPage));
//         setLoading(false);
//       }, 500);
//     } catch (error) {
//       console.error("Failed to fetch logs:", error);
//       setLoading(false);
//     }
//   };

//   const fetchLogFiles = async () => {
//     try {
//       // Simulate API call to /api/logs (for file list)
//       // const response = await fetch('/api/logs')
//       // const data = await response.json()

//       setLogFiles(mockLogFiles);
//     } catch (error) {
//       console.error("Failed to fetch log files:", error);
//     }
//   };

//   const fetchLogDetails = async (logId: string) => {
//     try {
//       // Simulate API call to /api/logs/{id}/entries
//       // const response = await fetch(`/api/logs/${logId}/entries`)
//       // const data = await response.json()

//       const log = mockLogs.find((l) => l.id === logId);
//       if (log) {
//         setSelectedLog(log);
//       }
//     } catch (error) {
//       console.error("Failed to fetch log details:", error);
//     }
//   };

//   const exportLogs = () => {
//     // Implement CSV export functionality
//     const csvContent = [
//       ["Timestamp", "Level", "Source", "Message"],
//       ...logs.map((log) => [log.timestamp, log.level, log.source, log.message]),
//     ]
//       .map((row) => row.map((field) => `"${field}"`).join(","))
//       .join("\n");

//     const blob = new Blob([csvContent], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `logs-${format(new Date(), "yyyy-MM-dd")}.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   const getLevelIcon = (level: string) => {
//     switch (level) {
//       case "ERROR":
//         return <AlertCircle className="h-4 w-4 text-destructive" />;
//       case "WARN":
//         return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
//       case "INFO":
//         return <Info className="h-4 w-4 text-blue-500" />;
//       default:
//         return <Info className="h-4 w-4 text-muted-foreground" />;
//     }
//   };

//   const getLevelBadge = (level: string) => {
//     const variants = {
//       ERROR: "destructive",
//       WARN: "secondary",
//       INFO: "default",
//     } as const;

//     return (
//       <Badge variant={variants[level as keyof typeof variants] || "default"}>
//         {level}
//       </Badge>
//     );
//   };

//   const getStatusBadge = (status: string) => {
//     const variants = {
//       processing: "secondary",
//       completed: "default",
//       error: "destructive",
//     } as const;

//     return (
//       <Badge variant={variants[status as keyof typeof variants] || "default"}>
//         {status}
//       </Badge>
//     );
//   };

//   const formatFileSize = (bytes: number) => {
//     if (bytes === 0) return "0 Bytes";
//     const k = 1024;
//     const sizes = ["Bytes", "KB", "MB", "GB"];
//     const i = Math.floor(Math.log(bytes) / Math.log(k));
//     return (
//       Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
//     );
//   };

//   const uniqueSources = Array.from(new Set(mockLogs.map((log) => log.source)));

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-3xl font-bold text-foreground">Log Management</h1>
//           <p className="text-muted-foreground">
//             View and analyze your application logs
//           </p>
//         </div>
//         <div className="flex gap-2">
//           <Button onClick={exportLogs} variant="outline" size="sm">
//             <Download className="h-4 w-4 mr-2" />
//             Export CSV
//           </Button>
//           <Button onClick={fetchLogs} variant="outline" size="sm">
//             <RefreshCw className="h-4 w-4 mr-2" />
//             Refresh
//           </Button>
//         </div>
//       </div>

//       {/* Log Files Overview */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Uploaded Log Files</CardTitle>
//           <CardDescription>
//             Recent log file uploads and processing status
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <div className="space-y-3">
//             {logFiles.map((file) => (
//               <div
//                 key={file.id}
//                 className="flex items-center justify-between p-3 border rounded-lg"
//               >
//                 <div className="flex items-center space-x-3">
//                   <div className="w-2 h-2 rounded-full bg-primary" />
//                   <div>
//                     <p className="font-medium">{file.filename}</p>
//                     <p className="text-sm text-muted-foreground">
//                       {formatFileSize(file.size)} • {file.entryCount} entries •
//                       Uploaded{" "}
//                       {format(
//                         new Date(file.uploadedAt),
//                         "MMM d, yyyy 'at' h:mm a"
//                       )}
//                     </p>
//                   </div>
//                 </div>
//                 {getStatusBadge(file.status)}
//               </div>
//             ))}
//           </div>
//         </CardContent>
//       </Card>

//       {/* Filters */}
//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center gap-2">
//             <Filter className="h-5 w-5" />
//             Filters
//           </CardTitle>
//         </CardHeader>
//         <CardContent>
//           <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
//             <div className="space-y-2">
//               <label className="text-sm font-medium">Search</label>
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//                 <Input
//                   placeholder="Search logs..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="pl-9"
//                 />
//               </div>
//             </div>

//             <div className="space-y-2">
//               <label className="text-sm font-medium">Level</label>
//               <Select value={levelFilter} onValueChange={setLevelFilter}>
//                 <SelectTrigger>
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Levels</SelectItem>
//                   <SelectItem value="ERROR">Error</SelectItem>
//                   <SelectItem value="WARN">Warning</SelectItem>
//                   <SelectItem value="INFO">Info</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <label className="text-sm font-medium">Source</label>
//               <Select value={sourceFilter} onValueChange={setSourceFilter}>
//                 <SelectTrigger>
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Sources</SelectItem>
//                   {uniqueSources.map((source) => (
//                     <SelectItem key={source} value={source}>
//                       {source}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <label className="text-sm font-medium">Date From</label>
//               <Popover>
//                 <PopoverTrigger asChild>
//                   <Button
//                     variant="outline"
//                     className="w-full justify-start text-left font-normal bg-transparent"
//                   >
//                     <CalendarIcon className="mr-2 h-4 w-4" />
//                     {dateFrom ? format(dateFrom, "MMM d, yyyy") : "Select date"}
//                   </Button>
//                 </PopoverTrigger>
//                 <PopoverContent className="w-auto p-0" align="start">
//                   <Calendar
//                     mode="single"
//                     selected={dateFrom}
//                     onSelect={setDateFrom}
//                     initialFocus
//                   />
//                 </PopoverContent>
//               </Popover>
//             </div>

//             <div className="space-y-2">
//               <label className="text-sm font-medium">Date To</label>
//               <Popover>
//                 <PopoverTrigger asChild>
//                   <Button
//                     variant="outline"
//                     className="w-full justify-start text-left font-normal bg-transparent"
//                   >
//                     <CalendarIcon className="mr-2 h-4 w-4" />
//                     {dateTo ? format(dateTo, "MMM d, yyyy") : "Select date"}
//                   </Button>
//                 </PopoverTrigger>
//                 <PopoverContent className="w-auto p-0" align="start">
//                   <Calendar
//                     mode="single"
//                     selected={dateTo}
//                     onSelect={setDateTo}
//                     initialFocus
//                   />
//                 </PopoverContent>
//               </Popover>
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       {/* Log Table */}
//       <Card>
//         <CardHeader>
//           <div className="flex items-center justify-between">
//             <div>
//               <CardTitle>Log Entries</CardTitle>
//               <CardDescription>
//                 Showing {logs.length} of {totalEntries} entries
//               </CardDescription>
//             </div>
//           </div>
//         </CardHeader>
//         <CardContent>
//           <div className="rounded-md border">
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead className="w-20">Level</TableHead>
//                   <TableHead className="w-32">Timestamp</TableHead>
//                   <TableHead className="w-32">Source</TableHead>
//                   <TableHead>Message</TableHead>
//                   <TableHead className="w-20">Actions</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {loading ? (
//                   <TableRow>
//                     <TableCell colSpan={5} className="text-center py-8">
//                       <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
//                       Loading logs...
//                     </TableCell>
//                   </TableRow>
//                 ) : logs.length === 0 ? (
//                   <TableRow>
//                     <TableCell
//                       colSpan={5}
//                       className="text-center py-8 text-muted-foreground"
//                     >
//                       No logs found matching your criteria
//                     </TableCell>
//                   </TableRow>
//                 ) : (
//                   logs.map((log) => (
//                     <TableRow key={log.id}>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           {getLevelIcon(log.level)}
//                           {getLevelBadge(log.level)}
//                         </div>
//                       </TableCell>
//                       <TableCell className="font-mono text-sm">
//                         {format(new Date(log.timestamp), "MMM d, HH:mm:ss")}
//                       </TableCell>
//                       <TableCell>
//                         <Badge variant="outline">{log.source}</Badge>
//                       </TableCell>
//                       <TableCell className="max-w-md truncate">
//                         {log.message}
//                       </TableCell>
//                       <TableCell>
//                         <Dialog>
//                           <DialogTrigger asChild>
//                             <Button
//                               variant="ghost"
//                               size="sm"
//                               onClick={() => fetchLogDetails(log.id)}
//                             >
//                               <Eye className="h-4 w-4" />
//                             </Button>
//                           </DialogTrigger>
//                           <DialogContent className="max-w-4xl max-h-[80vh]">
//                             <DialogHeader>
//                               <DialogTitle className="flex items-center gap-2">
//                                 {getLevelIcon(log.level)}
//                                 Log Entry Details
//                               </DialogTitle>
//                               <DialogDescription>
//                                 {format(
//                                   new Date(log.timestamp),
//                                   "MMMM d, yyyy 'at' h:mm:ss a"
//                                 )}{" "}
//                                 • {log.source}
//                               </DialogDescription>
//                             </DialogHeader>
//                             <ScrollArea className="max-h-[60vh]">
//                               <div className="space-y-4">
//                                 <div>
//                                   <h4 className="font-medium mb-2">Message</h4>
//                                   <p className="text-sm bg-muted p-3 rounded-md">
//                                     {log.message}
//                                   </p>
//                                 </div>
//                                 {log.details && (
//                                   <div>
//                                     <h4 className="font-medium mb-2">
//                                       Details
//                                     </h4>
//                                     <p className="text-sm bg-muted p-3 rounded-md">
//                                       {log.details}
//                                     </p>
//                                   </div>
//                                 )}
//                                 {log.stackTrace && (
//                                   <div>
//                                     <h4 className="font-medium mb-2">
//                                       Stack Trace
//                                     </h4>
//                                     <pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto whitespace-pre-wrap">
//                                       {log.stackTrace}
//                                     </pre>
//                                   </div>
//                                 )}
//                               </div>
//                             </ScrollArea>
//                           </DialogContent>
//                         </Dialog>
//                       </TableCell>
//                     </TableRow>
//                   ))
//                 )}
//               </TableBody>
//             </Table>
//           </div>

//           {/* Pagination */}
//           {totalPages > 1 && (
//             <div className="mt-4">
//               <Pagination>
//                 <PaginationContent>
//                   <PaginationItem>
//                     <PaginationPrevious
//                       onClick={() =>
//                         setCurrentPage(Math.max(1, currentPage - 1))
//                       }
//                       className={
//                         currentPage === 1
//                           ? "pointer-events-none opacity-50"
//                           : "cursor-pointer"
//                       }
//                     />
//                   </PaginationItem>
//                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                     const page = i + 1;
//                     return (
//                       <PaginationItem key={page}>
//                         <PaginationLink
//                           onClick={() => setCurrentPage(page)}
//                           isActive={currentPage === page}
//                           className="cursor-pointer"
//                         >
//                           {page}
//                         </PaginationLink>
//                       </PaginationItem>
//                     );
//                   })}
//                   {totalPages > 5 && <PaginationEllipsis />}
//                   <PaginationItem>
//                     <PaginationNext
//                       onClick={() =>
//                         setCurrentPage(Math.min(totalPages, currentPage + 1))
//                       }
//                       className={
//                         currentPage === totalPages
//                           ? "pointer-events-none opacity-50"
//                           : "cursor-pointer"
//                       }
//                     />
//                   </PaginationItem>
//                 </PaginationContent>
//               </Pagination>
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }
