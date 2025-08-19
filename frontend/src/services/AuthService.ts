import api from "./apiClient";

//request types
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

//response types
export interface UserDto {
  userId: number;
  email: string;
  roleId: number;
}

export interface LoginResponse {
  token: string;
}

export const registerUser = (user: RegisterRequest) =>
  api.post<UserDto>("/auth/register", user);

export const loginUser = (user: LoginRequest) =>
  api.post<LoginResponse>("auth/login", user);
