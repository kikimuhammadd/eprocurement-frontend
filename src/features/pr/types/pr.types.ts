export type PRStatus = "draft" | "pending" | "approved" | "rejected";
export type UrgencyLevel = "normal" | "urgent" | "critical";

export interface PRItem {
  id?: string;
  description: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
}

export interface PurchaseRequisition {
  id: string;
  prNumber: string;
  requestDate: string;
  requester: {
    id: string;
    name: string;
  };
  department: {
    id: string;
    name: string;
  };
  costCenter: {
    id: string;
    code: string;
    name: string;
  };
  items: PRItem[];
  totalAmount: number;
  urgency: UrgencyLevel;
  expectedDeliveryDate: string;
  justification: string;
  status: PRStatus;
  createdAt: string;
  updatedAt: string;
}
