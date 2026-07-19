import apiClient from "../client";

export interface PRReportParams {
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export const reportApi = {
  getHistory: async (params?: PRReportParams) => {
    const response = await apiClient.get("/reports/history", { params });
    return response.data;
  },
};