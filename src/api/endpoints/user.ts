// src/api/endpoints/user.ts
import apiClient from "../client";

export type UserRole = "requester" | "manager" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  name: string;
  email: string;
  password?: string; // optional saat edit, hanya dikirim jika diisi
  role: UserRole;
}

interface GetAllUsersParams {
  search?: string;
  role?: string;
  page?: number;
  limit?: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const userApi = {
  getAll: async (params?: GetAllUsersParams) => {
    const response = await apiClient.get<ApiResponse<User[]>>("/users", {
      params,
    });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
    return response.data;
  },

  create: async (payload: CreateUserPayload) => {
    const response = await apiClient.post<ApiResponse<User>>("/users", payload);
    return response.data;
  },

  update: async (id: string, payload: UpdateUserPayload) => {
    const response = await apiClient.put<ApiResponse<User>>(
      `/users/${id}`,
      payload,
    );
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<null>>(`/users/${id}`);
    return response.data;
  },
};
