// src/features/users/hooks/useUsers.ts
import { useState, useEffect } from "react";
import { userApi } from "../../../api/endpoints/user";
import type {
  User,
  CreateUserPayload,
  UpdateUserPayload,
} from "../../../api/endpoints/user";

interface UseUsersOptions {
  search?: string;
  role?: string;
  autoFetch?: boolean; // Auto fetch on mount
}

export const useUsers = (options: UseUsersOptions = {}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Fetch users from API
  const fetchUsers = async (filters?: {
    search?: string;
    role?: string;
    page?: number;
  }) => {
    try {
      setLoading(true);
      setError(null);

      const response = await userApi.getAll({
        ...filters,
        page: filters?.page || pagination.page,
        limit: pagination.limit,
      });

      if (response.success) {
        setUsers(response.data);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } else {
        setError(response.message || "Failed to fetch users");
      }
    } catch (err: any) {
      console.error("Error fetching users:", err);
      setError(
        err.response?.data?.message || "Failed to fetch data user"
      );
    } finally {
      setLoading(false);
    }
  };

  // Refresh users
  const refresh = () => {
    fetchUsers({
      search: options.search,
      role: options.role,
    });
  };

  // Create user
  const createUser = async (payload: CreateUserPayload) => {
    try {
      const response = await userApi.create(payload);
      if (response.success) {
        refresh();
        return { success: true, data: response.data };
      }
      return { success: false, message: response.message };
    } catch (err: any) {
      console.error("Error creating user:", err);
      return {
        success: false,
        message: err.response?.data?.message || "Failed to create user",
      };
    }
  };

  // Update user
  const updateUser = async (id: string, payload: UpdateUserPayload) => {
    try {
      const response = await userApi.update(id, payload);
      if (response.success) {
        refresh();
        return { success: true, data: response.data };
      }
      return { success: false, message: response.message };
    } catch (err: any) {
      console.error("Error updating user:", err);
      return {
        success: false,
        message: err.response?.data?.message || "Failed to update user",
      };
    }
  };

  // Delete user
  const deleteUser = async (id: string) => {
    try {
      await userApi.delete(id);
      refresh();
      return { success: true };
    } catch (err: any) {
      console.error("Error deleting user:", err);
      return {
        success: false,
        message: err.response?.data?.message || "Failed to delete user",
      };
    }
  };

  // Auto-fetch on mount if enabled
  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchUsers({
        search: options.search,
        role: options.role,
      });
    }
  }, [options.search, options.role]); // Re-fetch when filters change

  return {
    users,
    loading,
    error,
    pagination,
    fetchUsers,
    refresh,
    createUser,
    updateUser,
    deleteUser,
  };
};