// src/features/pr/hooks/usePRs.ts - UPDATED WITH REAL API
import { useState, useEffect } from 'react';
import { prApi} from '../../../api/endpoints/pr';
import type { PR } from '../../../api/endpoints/pr'
interface UsePRsOptions {
  status?: string;
  urgency?: string;
  search?: string;
  autoFetch?: boolean; // Auto fetch on mount
}

export const usePRs = (options: UsePRsOptions = {}) => {
  const [prs, setPRs] = useState<PR[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Fetch PRs from API
  const fetchPRs = async (filters?: {
    status?: string;
    urgency?: string;
    search?: string;
    page?: number;
  }) => {
    try {
      setLoading(true);
      setError(null);

      const response = await prApi.getAll({
        ...filters,
        page: filters?.page || pagination.page,
        limit: pagination.limit,
      });

      if (response.success) {
        setPRs(response.data);
        setPagination(response.pagination);
      } else {
        setError(response.message || 'Failed to fetch PRs');
      }
    } catch (err: any) {
      console.error('Error fetching PRs:', err);
      setError(err.response?.data?.message || 'Failed to fetch purchase requisitions');
    } finally {
      setLoading(false);
    }
  };

  // Refresh PRs
  const refresh = () => {
    fetchPRs({
      status: options.status,
      urgency: options.urgency,
      search: options.search,
    });
  };

  // Submit PR
  const submitPR = async (id: string) => {
    try {
      const response = await prApi.submit(id);
      if (response.success) {
        // Refresh list after submit
        refresh();
        return { success: true, data: response.data };
      }
      return { success: false, message: response.message };
    } catch (err: any) {
      console.error('Error submitting PR:', err);
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to submit PR',
      };
    }
  };

  // Delete PR
  const deletePR = async (id: string) => {
    try {
      await prApi.delete(id);
      // Refresh list after delete
      refresh();
      return { success: true };
    } catch (err: any) {
      console.error('Error deleting PR:', err);
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to delete PR',
      };
    }
  };

  // Auto-fetch on mount if enabled
  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchPRs({
        status: options.status,
        urgency: options.urgency,
        search: options.search,
      });
    }
  }, [options.status, options.urgency, options.search]); // Re-fetch when filters change

  return {
    prs,
    loading,
    error,
    pagination,
    fetchPRs,
    refresh,
    submitPR,
    deletePR,
  };
};