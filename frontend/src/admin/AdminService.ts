import api from "@/services/apiClient";

export interface AdminUserDto {
  userId: number;
  username: string;
  email: string;
  role: {
    roleId: number;
    name: string;
  };
  createdAt: string;
}

export interface UserStats {
  createdAt: string;
  totalUploads: number;
  totalLogs: number;
  lastUpload: string | null;
}

export interface RoleDto {
  roleId: number;
  name: string;
}

export interface SystemStats {
  totalUsers: number;
  totalAdmins: number;
  totalRegularUsers: number;
}

export const AdminService = {
  // Get all users
  getAllUsers: async (): Promise<AdminUserDto[]> => {
    const response = await api.get<AdminUserDto[]>("/api/admin/users");
    return response.data;
  },

  // Get user statistics
  getUserStats: async (userId: number): Promise<UserStats> => {
    const response = await api.get<UserStats>(
      `/api/admin/users/${userId}/stats`
    );
    return response.data;
  },

  // Get all available roles
  getAllRoles: async (): Promise<RoleDto[]> => {
    const response = await api.get<RoleDto[]>("/api/admin/roles");
    return response.data;
  },

  // Update user role
  updateUserRole: async (
    userId: number,
    roleId: number
  ): Promise<{ message: string; user: AdminUserDto }> => {
    const response = await api.put(`/api/admin/users/${userId}/role`, {
      roleId,
    });
    return response.data;
  },

  // Get system statistics
  getSystemStats: async (): Promise<SystemStats> => {
    const response = await api.get<SystemStats>("/api/admin/system/stats");
    return response.data;
  },
};
