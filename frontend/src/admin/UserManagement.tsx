import {
  AdminService,
  type AdminUserDto,
  type RoleDto,
  type SystemStats,
  type UserStats,
} from "@/admin/AdminService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { useAuth } from "@/context/AuthContext";
import { format } from "date-fns";
import {
  Calendar,
  Crown,
  Database,
  Search,
  Settings,
  Shield,
  Upload,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

export function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Dialog states
  const [selectedUser, setSelectedUser] = useState<AdminUserDto | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [roleChangeLoading, setRoleChangeLoading] = useState(false);

  useEffect(() => {
    if (currentUser?.roles.includes("ADMIN")) {
      fetchData();
    }
  }, [currentUser]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [usersData, rolesData, statsData] = await Promise.all([
        AdminService.getAllUsers(),
        AdminService.getAllRoles(),
        AdminService.getSystemStats(),
      ]);

      setUsers(usersData);
      setRoles(rolesData);
      setSystemStats(statsData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load user management data");
    } finally {
      setLoading(false);
    }
  };

  const openUserDialog = async (user: AdminUserDto) => {
    try {
      setSelectedUser(user);
      setDialogOpen(true);

      const stats = await AdminService.getUserStats(user.userId);
      setUserStats(stats);
    } catch (err) {
      console.error("Error fetching user stats:", err);
    }
  };

  const updateUserRole = async (userId: number, newRoleId: number) => {
    try {
      setRoleChangeLoading(true);
      const result = await AdminService.updateUserRole(userId, newRoleId);

      // Update local state
      setUsers((prev) =>
        prev.map((u) => (u.userId === userId ? result.user : u))
      );

      // Update selected user if it's the one being changed
      if (selectedUser?.userId === userId) {
        setSelectedUser(result.user);
      }

      // Refresh system stats
      const newStats = await AdminService.getSystemStats();
      setSystemStats(newStats);
    } catch (err) {
      console.error("Error updating user role:", err);
      setError("Failed to update user role");
    } finally {
      setRoleChangeLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchTerm === "" ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === "all" || user.role.name === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getRoleBadgeVariant = (roleName: string) => {
    return roleName === "ROLE_ADMIN" ? "primary" : "sheet";
  };

  const getRoleDisplayName = (roleName: string) => {
    return roleName.replace("ROLE_", "");
  };

  if (!currentUser?.roles.includes("ADMIN")) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">
            You need administrator privileges to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">
            Loading user management...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">
              User Management{" "}
            </h1>
            <Badge variant="primary" className="mt-1">
              Admin Panel
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Manage users, roles, and system permissions
          </p>
        </div>
        <Button onClick={fetchData} variant="outline" size="sm">
          Refresh
        </Button>
      </div>

      {error && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
          {error}
        </div>
      )}

      {/* System Stats */}
      {systemStats && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.totalUsers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Administrators
              </CardTitle>
              <Crown className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {systemStats.totalAdmins}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Regular Users
              </CardTitle>
              <UserCheck className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {systemStats.totalRegularUsers}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
          <CardDescription>Search and manage all system users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role.roleId} value={role.name}>
                    {getRoleDisplayName(role.name)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Users Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4">
                      No users found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.userId}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{user.username}</div>
                          <div className="text-sm text-muted-foreground">
                            {user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role.name)}>
                          {getRoleDisplayName(user.role.name)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(user.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openUserDialog(user)}
                        >
                          <Settings className="h-4 w-4 mr-1" />
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* User Details Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage User</DialogTitle>
            <DialogDescription>
              {selectedUser &&
                `Manage ${selectedUser.username}'s account and permissions`}
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-4">
              {/* User Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="font-medium">Username:</label>
                  <p className="text-muted-foreground">
                    {selectedUser.username}
                  </p>
                </div>
                <div>
                  <label className="font-medium">Email:</label>
                  <p className="text-muted-foreground">{selectedUser.email}</p>
                </div>
                <div>
                  <label className="font-medium">Joined:</label>
                  <p className="text-muted-foreground">
                    {format(new Date(selectedUser.createdAt), "MMM d, yyyy")}
                  </p>
                </div>
                <div>
                  <label className="font-medium">Current Role:</label>
                  <p>
                    <Badge
                      variant={getRoleBadgeVariant(selectedUser.role.name)}
                    >
                      {getRoleDisplayName(selectedUser.role.name)}
                    </Badge>
                  </p>
                </div>
              </div>

              {/* User Stats */}
              {userStats && (
                <div className="grid grid-cols-2 gap-4 p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">
                        {userStats.totalUploads}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Files uploaded
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">
                        {userStats.totalLogs}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Log entries
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">
                        {userStats.lastUpload
                          ? format(
                              new Date(userStats.lastUpload),
                              "MMM d, yyyy 'at' h:mm a"
                            )
                          : "Never"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Last upload
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Role Management */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Change Role:
                </label>
                <Select
                  value={selectedUser.role.roleId.toString()}
                  onValueChange={(value) =>
                    updateUserRole(selectedUser.userId, parseInt(value))
                  }
                  disabled={
                    roleChangeLoading || selectedUser.userId === currentUser?.id
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem
                        key={role.roleId}
                        value={role.roleId.toString()}
                      >
                        {getRoleDisplayName(role.name)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedUser.userId === currentUser?.id && (
                  <p className="text-xs text-muted-foreground mt-1">
                    You cannot change your own role
                  </p>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={roleChangeLoading}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
