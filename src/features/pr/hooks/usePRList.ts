import { useState, useEffect } from "react";
import type { PurchaseRequisition } from "../types/pr.types";
// import apiClient from '../../../api/client';

export const usePRList = () => {
  const [prs, setPRs] = useState<PurchaseRequisition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPRs();
  }, []);

  const fetchPRs = async () => {
    try {
      setLoading(true);

      // TODO: Ganti dengan API call yang sebenarnya
      // const response = await apiClient.get('/purchase-requisitions');
      // setPRs(response.data);

      // Dummy data untuk sementara
      const dummyData: PurchaseRequisition[] = [
        {
          id: "1",
          prNumber: "PR/2026/02/0032",
          requestDate: "2026-02-13",
          requester: {
            id: "1",
            name: "Budi Santoso",
          },
          department: {
            id: "1",
            name: "IT Department",
          },
          costCenter: {
            id: "1",
            code: "CC-001",
            name: "IT Infrastructure",
          },
          items: [
            {
              id: "1",
              description: "Dell PowerEdge Server",
              quantity: 1,
              unit: "Unit",
              estimatedPrice: 52000000,
            },
          ],
          totalAmount: 52000000,
          urgency: "normal",
          expectedDeliveryDate: "2026-02-20",
          justification: "Server upgrade untuk project Q1",
          status: "approved",
          createdAt: "2026-02-13T09:15:00Z",
          updatedAt: "2026-02-13T14:30:00Z",
        },
      ];

      setPRs(dummyData);
      setError(null);
    } catch (err) {
      setError("Failed to fetch PRs");
      console.error("Error fetching PRs:", err);
    } finally {
      setLoading(false);
    }
  };

  return {
    prs,
    loading,
    error,
    refetch: fetchPRs,
  };
};
