// "use client"

// import { useState } from "react"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import { Switch } from "@/components/ui/switch"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { Textarea } from "@/components/ui/textarea"
// import { Badge } from "@/components/ui/badge"
// import { Separator } from "@/components/ui/separator"
// import {
//   Settings,
//   Bell,
//   Shield,
//   Database,
//   Mail,
//   Smartphone,
//   Globe,
//   Clock,
//   Save,
//   RefreshCw,
//   Download,
//   Upload,
// } from "lucide-react"

// export default function Settingss() {
//   const [settings, setSettings] = useState({
//     // General Settings
//     siteName: "LogScope",
//     timezone: "UTC",
//     language: "en",
//     theme: "system",

//     // Log Settings
//     retentionPeriod: "90",
//     maxFileSize: "100",
//     autoArchive: true,
//     compressionEnabled: true,

//     // Notification Settings
//     emailNotifications: true,
//     pushNotifications: false,
//     alertThreshold: "100",
//     notificationEmail: "admin@logscope.com",

//     // Security Settings
//     sessionTimeout: "30",
//     twoFactorAuth: false,
//     apiRateLimit: "1000",
//     allowedIPs: "",

//     // Integration Settings
//     webhookUrl: "",
//     slackIntegration: false,
//     elasticsearchUrl: "",

//     // Performance Settings
//     cacheEnabled: true,
//     indexingEnabled: true,
//     batchSize: "1000",
//   })

//   // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   const handleSettingChange = (key: string, value: any) => {
//     setSettings((prev) => ({ ...prev, [key]: value }))
//   }

//   const handleSave = () => {
//     // TODO: Implement save functionality with backend API
//     console.log("Saving settings:", settings)
//   }

//   const handleReset = () => {
//     // TODO: Reset to default values
//     console.log("Resetting settings")
//   }

//   const handleExport = () => {
//     // TODO: Export settings as JSON
//     console.log("Exporting settings")
//   }

//   const handleImport = () => {
//     // TODO: Import settings from file
//     console.log("Importing settings")
//   }

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-3xl font-bold text-foreground">Settings</h1>
//           <p className="text-muted-foreground">Manage your LogScope configuration and preferences</p>
//         </div>
//         <div className="flex items-center space-x-2">
//           <Button variant="outline" size="sm" onClick={handleExport}>
//             <Download className="h-4 w-4 mr-2" />
//             Export
//           </Button>
//           <Button variant="outline" size="sm" onClick={handleImport}>
//             <Upload className="h-4 w-4 mr-2" />
//             Import
//           </Button>
//           <Button variant="outline" size="sm" onClick={handleReset}>
//             <RefreshCw className="h-4 w-4 mr-2" />
//             Reset
//           </Button>
//           <Button onClick={handleSave}>
//             <Save className="h-4 w-4 mr-2" />
//             Save Changes
//           </Button>
//         </div>
//       </div>

//       <Tabs defaultValue="general" className="space-y-4">
//         <TabsList className="grid w-full grid-cols-6">
//           <TabsTrigger value="general">General</TabsTrigger>
//           <TabsTrigger value="logs">Logs</TabsTrigger>
//           <TabsTrigger value="notifications">Notifications</TabsTrigger>
//           <TabsTrigger value="security">Security</TabsTrigger>
//           <TabsTrigger value="integrations">Integrations</TabsTrigger>
//           <TabsTrigger value="performance">Performance</TabsTrigger>
//         </TabsList>

//         <TabsContent value="general" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center space-x-2">
//                 <Settings className="h-5 w-5" />
//                 <span>General Settings</span>
//               </CardTitle>
//               <CardDescription>Basic application configuration</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="siteName">Site Name</Label>
//                   <Input
//                     id="siteName"
//                     value={settings.siteName}
//                     onChange={(e) => handleSettingChange("siteName", e.target.value)}
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="timezone">Timezone</Label>
//                   <Select value={settings.timezone} onValueChange={(value) => handleSettingChange("timezone", value)}>
//                     <SelectTrigger>
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="UTC">UTC</SelectItem>
//                       <SelectItem value="EST">Eastern Time</SelectItem>
//                       <SelectItem value="PST">Pacific Time</SelectItem>
//                       <SelectItem value="GMT">Greenwich Mean Time</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="language">Language</Label>
//                   <Select value={settings.language} onValueChange={(value) => handleSettingChange("language", value)}>
//                     <SelectTrigger>
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="en">English</SelectItem>
//                       <SelectItem value="es">Spanish</SelectItem>
//                       <SelectItem value="fr">French</SelectItem>
//                       <SelectItem value="de">German</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="theme">Theme</Label>
//                   <Select value={settings.theme} onValueChange={(value) => handleSettingChange("theme", value)}>
//                     <SelectTrigger>
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="light">Light</SelectItem>
//                       <SelectItem value="dark">Dark</SelectItem>
//                       <SelectItem value="system">System</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="logs" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center space-x-2">
//                 <Database className="h-5 w-5" />
//                 <span>Log Management</span>
//               </CardTitle>
//               <CardDescription>Configure log storage and processing settings</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="retentionPeriod">Retention Period (days)</Label>
//                   <Input
//                     id="retentionPeriod"
//                     type="number"
//                     value={settings.retentionPeriod}
//                     onChange={(e) => handleSettingChange("retentionPeriod", e.target.value)}
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="maxFileSize">Max File Size (MB)</Label>
//                   <Input
//                     id="maxFileSize"
//                     type="number"
//                     value={settings.maxFileSize}
//                     onChange={(e) => handleSettingChange("maxFileSize", e.target.value)}
//                   />
//                 </div>
//               </div>
//               <Separator />
//               <div className="space-y-4">
//                 <div className="flex items-center justify-between">
//                   <div className="space-y-0.5">
//                     <Label>Auto Archive</Label>
//                     <p className="text-sm text-muted-foreground">Automatically archive old logs</p>
//                   </div>
//                   <Switch
//                     checked={settings.autoArchive}
//                     onCheckedChange={(checked) => handleSettingChange("autoArchive", checked)}
//                   />
//                 </div>
//                 <div className="flex items-center justify-between">
//                   <div className="space-y-0.5">
//                     <Label>Compression</Label>
//                     <p className="text-sm text-muted-foreground">Enable log compression to save storage</p>
//                   </div>
//                   <Switch
//                     checked={settings.compressionEnabled}
//                     onCheckedChange={(checked) => handleSettingChange("compressionEnabled", checked)}
//                   />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="notifications" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center space-x-2">
//                 <Bell className="h-5 w-5" />
//                 <span>Notification Settings</span>
//               </CardTitle>
//               <CardDescription>Configure alerts and notification preferences</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="space-y-4">
//                 <div className="flex items-center justify-between">
//                   <div className="space-y-0.5">
//                     <Label className="flex items-center space-x-2">
//                       <Mail className="h-4 w-4" />
//                       <span>Email Notifications</span>
//                     </Label>
//                     <p className="text-sm text-muted-foreground">Receive alerts via email</p>
//                   </div>
//                   <Switch
//                     checked={settings.emailNotifications}
//                     onCheckedChange={(checked) => handleSettingChange("emailNotifications", checked)}
//                   />
//                 </div>
//                 <div className="flex items-center justify-between">
//                   <div className="space-y-0.5">
//                     <Label className="flex items-center space-x-2">
//                       <Smartphone className="h-4 w-4" />
//                       <span>Push Notifications</span>
//                     </Label>
//                     <p className="text-sm text-muted-foreground">Receive push notifications</p>
//                   </div>
//                   <Switch
//                     checked={settings.pushNotifications}
//                     onCheckedChange={(checked) => handleSettingChange("pushNotifications", checked)}
//                   />
//                 </div>
//               </div>
//               <Separator />
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="alertThreshold">Alert Threshold (errors/hour)</Label>
//                   <Input
//                     id="alertThreshold"
//                     type="number"
//                     value={settings.alertThreshold}
//                     onChange={(e) => handleSettingChange("alertThreshold", e.target.value)}
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="notificationEmail">Notification Email</Label>
//                   <Input
//                     id="notificationEmail"
//                     type="email"
//                     value={settings.notificationEmail}
//                     onChange={(e) => handleSettingChange("notificationEmail", e.target.value)}
//                   />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="security" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center space-x-2">
//                 <Shield className="h-5 w-5" />
//                 <span>Security Settings</span>
//               </CardTitle>
//               <CardDescription>Configure security and access control</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
//                   <Input
//                     id="sessionTimeout"
//                     type="number"
//                     value={settings.sessionTimeout}
//                     onChange={(e) => handleSettingChange("sessionTimeout", e.target.value)}
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="apiRateLimit">API Rate Limit (requests/hour)</Label>
//                   <Input
//                     id="apiRateLimit"
//                     type="number"
//                     value={settings.apiRateLimit}
//                     onChange={(e) => handleSettingChange("apiRateLimit", e.target.value)}
//                   />
//                 </div>
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="allowedIPs">Allowed IP Addresses</Label>
//                 <Textarea
//                   id="allowedIPs"
//                   placeholder="Enter IP addresses separated by commas"
//                   value={settings.allowedIPs}
//                   onChange={(e) => handleSettingChange("allowedIPs", e.target.value)}
//                 />
//               </div>
//               <Separator />
//               <div className="flex items-center justify-between">
//                 <div className="space-y-0.5">
//                   <Label>Two-Factor Authentication</Label>
//                   <p className="text-sm text-muted-foreground">Enable 2FA for enhanced security</p>
//                 </div>
//                 <Switch
//                   checked={settings.twoFactorAuth}
//                   onCheckedChange={(checked) => handleSettingChange("twoFactorAuth", checked)}
//                 />
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="integrations" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center space-x-2">
//                 <Globe className="h-5 w-5" />
//                 <span>External Integrations</span>
//               </CardTitle>
//               <CardDescription>Configure third-party service integrations</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="space-y-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="webhookUrl">Webhook URL</Label>
//                   <Input
//                     id="webhookUrl"
//                     placeholder="https://your-webhook-url.com"
//                     value={settings.webhookUrl}
//                     onChange={(e) => handleSettingChange("webhookUrl", e.target.value)}
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="elasticsearchUrl">Elasticsearch URL</Label>
//                   <Input
//                     id="elasticsearchUrl"
//                     placeholder="https://your-elasticsearch-cluster.com"
//                     value={settings.elasticsearchUrl}
//                     onChange={(e) => handleSettingChange("elasticsearchUrl", e.target.value)}
//                   />
//                 </div>
//               </div>
//               <Separator />
//               <div className="flex items-center justify-between">
//                 <div className="space-y-0.5">
//                   <Label>Slack Integration</Label>
//                   <p className="text-sm text-muted-foreground">Send alerts to Slack channels</p>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <Badge variant={settings.slackIntegration ? "default" : "secondary"}>
//                     {settings.slackIntegration ? "Connected" : "Disconnected"}
//                   </Badge>
//                   <Switch
//                     checked={settings.slackIntegration}
//                     onCheckedChange={(checked) => handleSettingChange("slackIntegration", checked)}
//                   />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="performance" className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center space-x-2">
//                 <Clock className="h-5 w-5" />
//                 <span>Performance Settings</span>
//               </CardTitle>
//               <CardDescription>Optimize system performance and resource usage</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="space-y-4">
//                 <div className="flex items-center justify-between">
//                   <div className="space-y-0.5">
//                     <Label>Enable Caching</Label>
//                     <p className="text-sm text-muted-foreground">Cache frequently accessed data</p>
//                   </div>
//                   <Switch
//                     checked={settings.cacheEnabled}
//                     onCheckedChange={(checked) => handleSettingChange("cacheEnabled", checked)}
//                   />
//                 </div>
//                 <div className="flex items-center justify-between">
//                   <div className="space-y-0.5">
//                     <Label>Enable Indexing</Label>
//                     <p className="text-sm text-muted-foreground">Index logs for faster searching</p>
//                   </div>
//                   <Switch
//                     checked={settings.indexingEnabled}
//                     onCheckedChange={(checked) => handleSettingChange("indexingEnabled", checked)}
//                   />
//                 </div>
//               </div>
//               <Separator />
//               <div className="space-y-2">
//                 <Label htmlFor="batchSize">Batch Processing Size</Label>
//                 <Input
//                   id="batchSize"
//                   type="number"
//                   value={settings.batchSize}
//                   onChange={(e) => handleSettingChange("batchSize", e.target.value)}
//                 />
//                 <p className="text-sm text-muted-foreground">Number of logs to process in each batch</p>
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>
//       </Tabs>
//     </div>
//   )
// }
