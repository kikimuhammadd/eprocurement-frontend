import apiClient from "../client";

export interface PendingApproval {
  id: string;
  prNumber: string;
  title: string;
  requester: {
    id: string;
    name: string;
    department: string;
  };
  items: Array<{
    description: string;
    quantity: number;
    unit: string;
    estimatedPrice: number;
  }>;
  totalAmount: number;
  requestDate: string;
  urgency: "normal" | "urgent" | "critical";
  justification: string;
  expectedDeliveryDate: string;
  daysWaiting: number;
}

export interface ApprovalHistory {
  id: string;
  prId: string;
  approverId: string;
  approverName: string;
  action: "approved" | "rejected";
  notes?: string;
  reason?: string;
  timestamp: string;
}

export const approvalApi = {
  /**
   * Get pending approvals for current user (Manager)
   */
  getPendingApprovals: async () => {
    const response = await apiClient.get("/approvals/pending");
    return response.data;
  },

  /**
   * Approve PR
   */
  approve: async (prId: string, notes?: string) => {
    const response = await apiClient.post(`/approvals/${prId}/approve`, {
      notes,
    });
    return response.data;
  },

  /**
   * Reject PR
   */
  reject: async (prId: string, reason: string) => {
    const response = await apiClient.post(`/approvals/${prId}/reject`, {
      reason,
    });
    return response.data;
  },

  /**
   * Get approval history for a PR
   */
  getHistory: async (prId: string) => {
    const response = await apiClient.get(`/approvals/${prId}/history`);
    return response.data;
  },

  /**
   * Get approval statistics
   */
  getStats: async () => {
    const response = await apiClient.get("/approvals/stats");
    return response.data;
  },
};

export default approvalApi;
