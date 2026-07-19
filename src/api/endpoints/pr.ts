import apiClient from "../client";

export interface PRItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
}

export interface PR {
  id: string;
  prNumber: string;
  requester: {
    id: string;
    name: string;
    email: string;
  };
  items: PRItem[];
  totalAmount: number;
  status: 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REJECTED';
  urgency: 'LOW' | 'URGENT' | 'CRITICAL';
  expectedDeliveryDate: string;
  justification: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePRData {
  items: Array<{
    description: string;
    quantity: number;
    unit: string;
    estimatedPrice: number;
  }>;
  urgency: string;
  expectedDeliveryDate: string;
  justification: string;
}
// get all PRs with filters
export const prApi = {
  getAll: async (filters?: {
    status?: string;
    urgency?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.urgency) params.append('urgency', filters.urgency);
    if (filters?.search) params.append('search', filters.search );
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await apiClient.get(
      `/purchase-requisitions?${params.toString()}`
    );
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/purchase-requisitions/${id}`)
    return response.data;
  },

  create: async (data: CreatePRData) => {
    const response = await apiClient.post("/purchase-requisitions", data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreatePRData>) => {
    const response = await apiClient.put(`/purchase-requisitions/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/purchase-requisitions/${id}`);
  },

  submit: async (id: string) => {
    const response = await apiClient.post(`/purchase-requisitions/${id}/submit`);
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get("/purchase-requisitions/stats");
    return response.data;
  },

};

export default prApi;
