import api from "./apiClient";

export interface UserProfile {
  userId: number;
  username: string;
  email: string;
  roleName: string;
  createdAt: string;
  accessToken: string;
}

export interface UserStats {
  createdAt: string;
  totalUploads: number;
  totalLogs: number;
  lastUpload: string | null;
}

export interface ProfileUpdateRequest {
  username: string;
  email: string;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const UserService = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>("/api/users/profile");
    return response.data;
  },

  getStats: async (): Promise<UserStats> => {
    const response = await api.get<UserStats>("/api/users/stats");
    return response.data;
  },

  updateProfile: async (
    profileData: ProfileUpdateRequest
  ): Promise<UserProfile> => {
    const response = await api.put<UserProfile>(
      "/api/users/profile",
      profileData
    );
    return response.data;
  },

  changePassword: async (
    passwordData: PasswordChangeRequest
  ): Promise<string> => {
    const response = await api.put<string>("/api/users/password", passwordData);
    return response.data;
  },
};
