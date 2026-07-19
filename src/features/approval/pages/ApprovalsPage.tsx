import React, { useState, useEffect } from "react";
import Card from "../../../components/common/Card";
import Button from "../../../components/common/Button";
import Modal from "../../../components/common/Modal";
import { CheckCircle, XCircle, Eye, Clock, AlertCircle } from "lucide-react";
import { approvalApi } from "../../../api/endpoints/approval";
import toast from "react-hot-toast";

interface PendingPR {
  id: string;
  prId: string;
  prNumber: string;
  title: string;
  requester: {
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

const ApprovalsPage: React.FC = () => {
  const [pendingPRs, setPendingPRs] = useState<PendingPR[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedPR, setSelectedPR] = useState<PendingPR | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const [approvalNotes, setApprovalNotes] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      const response = await approvalApi.getPendingApprovals();

      if (response.success) {
        setPendingPRs(response.data);
      }
    } catch (err: any) {
      console.error("Error fetching pending approvals.", err);
      setError(
        err.response?.data?.message || "Failed to load pending approvals.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApproveConfirm = async () => {
    if (!selectedPR) return;
    setIsProcessing(true);

    try {
      const response = await approvalApi.approve(
        selectedPR.prId,
        approvalNotes,
      );

      if (response.success) {
        toast.success(`PR ${selectedPR.prNumber} berhasil diapprove!`);
        await fetchPendingApprovals();
        setShowApproveModal(false);
        setSelectedPR(null);
        setApprovalNotes("");
      }
    } catch (error: any) {
      console.error("Error approving PR:", error);
      toast.error(error.response?.data?.message || "Gagal approve PR");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!selectedPR || !rejectReason.trim()) {
      toast.error("Alasan penolakan harus diisi!");
      return;
    }

    setIsProcessing(true);

    try {
      const response = await approvalApi.reject(selectedPR.prId, rejectReason);

      if (response.success) {
        toast.success(`PR ${selectedPR.prNumber} berhasil ditolak!`);
        await fetchPendingApprovals();
        setShowRejectModal(false);
        setSelectedPR(null);
        setRejectReason("");
      }
    } catch (error: any) {
      console.error("Error rejecting PR:", error);
      toast.error(error.response?.data?.message || "Gagal menolak PR");
    } finally {
      setIsProcessing(false);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const stats = {
    total: pendingPRs.length,
    urgent: pendingPRs.filter((pr) => pr.urgency === "urgent").length,
    critical: pendingPRs.filter((pr) => pr.urgency === "critical").length,
    overdue: pendingPRs.filter((pr) => pr.daysWaiting > 3).length,
    totalValue: pendingPRs.reduce((sum, pr) => sum + pr.totalAmount, 0),
  };

  // Get urgency badge
  const getUrgencyBadge = (urgency: string) => {
    const styles = {
      normal: "bg-blue-100 text-blue-800 border-blue-300",
      urgent: "bg-orange-100 text-orange-800 border-orange-300",
      critical: "bg-red-100 text-red-800 border-red-300",
    };

    const icons = {
      normal: "📋",
      urgent: "⚡",
      critical: "🚨",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-bold border-2 inline-flex items-center gap-1 ${
          styles[urgency as keyof typeof styles]
        }`}
      >
        {icons[urgency as keyof typeof icons]} {urgency.toUpperCase()}
      </span>
    );
  };

  // View details
  const handleViewDetails = (pr: PendingPR) => {
    setSelectedPR(pr);
    setShowDetailModal(true);
  };

  // Approve flow
  const handleApproveClick = (pr: PendingPR) => {
    setSelectedPR(pr);
    setApprovalNotes("");
    setShowApproveModal(true);
  };

  // Reject flow
  const handleRejectClick = (pr: PendingPR) => {
    setSelectedPR(pr);
    setRejectReason("");
    setShowRejectModal(true);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Pending Approvals
        </h1>
        <p className="text-gray-600">
          Review dan approve/reject purchase requisitions
        </p>
      </div>

      {/* Info Banner */}
      <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-700 mt-0.5" />
          <div>
            <h4 className="font-bold text-blue-900 mb-1">
              Single-Level Approval System
            </h4>
            <p className="text-sm text-blue-800">
              Anda adalah approver tunggal. Keputusan
              approve/reject Anda bersifat final dan PR akan langsung diproses
              oleh tim procurement setelah disetujui.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border-2 border-gray-300">
          <p className="text-sm text-gray-600 mb-1">Total Pending</p>
          <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg border-2 border-orange-300">
          <p className="text-sm text-orange-700 mb-1">Urgent</p>
          <p className="text-3xl font-bold text-orange-900">{stats.urgent}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border-2 border-red-300">
          <p className="text-sm text-red-700 mb-1">Critical</p>
          <p className="text-3xl font-bold text-red-900">{stats.critical}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg border-2 border-yellow-300">
          <p className="text-sm text-yellow-700 mb-1">Overdue (&gt;3d)</p>
          <p className="text-3xl font-bold text-yellow-900">{stats.overdue}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border-2 border-purple-300">
          <p className="text-sm text-purple-700 mb-1">Total Value</p>
          <p className="text-xl font-bold text-purple-900">
            {formatCurrency(stats.totalValue)}
          </p>
        </div>
      </div>

      {loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading approvals...</p>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-lg">
          <p className="text-red-700 font-semibold">Error:</p>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Pending PRs List */}
      {!loading && !error && (
        <Card>
          <div className="space-y-4">
            {pendingPRs.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-900">
                  All caught up! 🎉
                </p>
                <p className="text-gray-500 mt-2">
                  Tidak ada PR yang pending approval saat ini.
                </p>
              </div>
            ) : (
              pendingPRs.map((pr) => (
                <div
                  key={pr.id}
                  className={`p-5 border-2 rounded-lg transition-all hover:shadow-md ${
                    pr.urgency === "critical"
                      ? "border-red-300 bg-red-50"
                      : pr.urgency === "urgent"
                        ? "border-orange-300 bg-orange-50"
                        : "border-gray-200 hover:border-primary-500"
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {pr.prNumber}
                        </h3>
                        {getUrgencyBadge(pr.urgency)}
                        {pr.daysWaiting > 3 && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {pr.daysWaiting} days waiting
                          </span>
                        )}
                      </div>
                      <h4 className="text-gray-700 font-semibold mb-2">
                        {pr.title}
                      </h4>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-gray-500">Requester</p>
                      <p className="font-semibold text-gray-900">
                        {pr.requester.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Department</p>
                      <p className="font-semibold text-gray-900">
                        {pr.requester.department}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Total Amount</p>
                      <p className="font-semibold text-primary-700">
                        {formatCurrency(pr.totalAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Request Date</p>
                      <p className="font-semibold text-gray-900">
                        {formatDate(pr.requestDate)}
                      </p>
                    </div>
                  </div>

                  {/* Items Preview */}
                  <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                    <p className="text-xs font-semibold text-gray-600 mb-2">
                      ITEMS:
                    </p>
                    {pr.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="text-sm text-gray-700 flex justify-between py-1"
                      >
                        <span>• {item.description}</span>
                        <span className="font-semibold">
                          {item.quantity} {item.unit} ×{" "}
                          {formatCurrency(item.estimatedPrice)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Justification */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-semibold text-gray-600 mb-1">
                      JUSTIFICATION:
                    </p>
                    <p className="text-sm text-gray-700">{pr.justification}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleViewDetails(pr)}
                    >
                      <Eye className="w-4 h-4" />
                      View Full Details
                    </Button>

                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => handleRejectClick(pr)}
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </Button>

                    <Button
                      variant="success"
                      size="small"
                      onClick={() => handleApproveClick(pr)}
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="PR Details"
        size="large"
      >
        {selectedPR && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">PR Number</p>
                <p className="font-semibold">{selectedPR.prNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Request Date</p>
                <p className="font-semibold">
                  {formatDate(selectedPR.requestDate)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Expected Delivery</p>
                <p className="font-semibold">
                  {formatDate(selectedPR.expectedDeliveryDate)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="font-semibold text-primary-700 text-lg">
                  {formatCurrency(selectedPR.totalAmount)}
                </p>
              </div>
            </div>

            <div className="pt-4">
              <Button onClick={() => setShowDetailModal(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Approve Modal */}
      <Modal
        isOpen={showApproveModal}
        onClose={() => !isProcessing && setShowApproveModal(false)}
        title="Approve Purchase Requisition"
        size="medium"
      >
        {selectedPR && (
          <div>
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800 mb-2">
                Anda akan menyetujui PR: <strong>{selectedPR.prNumber}</strong>
              </p>
              <p className="text-sm text-green-700">
                Total: <strong>{formatCurrency(selectedPR.totalAmount)}</strong>
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Approval Notes (Optional)
              </label>
              <textarea
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="Tambahkan catatan approval jika diperlukan..."
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
                disabled={isProcessing}
              />
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => setShowApproveModal(false)}
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={handleApproveConfirm}
                disabled={isProcessing}
              >
                {isProcessing ? "Processing..." : "Confirm Approval"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => !isProcessing && setShowRejectModal(false)}
        title="Reject Purchase Requisition"
        size="medium"
      >
        {selectedPR && (
          <div>
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800 mb-2">
                Anda akan menolak PR: <strong>{selectedPR.prNumber}</strong>
              </p>
              <p className="text-sm text-red-700">
                Requester akan menerima notifikasi penolakan beserta alasannya.
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Reason for Rejection <span className="text-red-500">*</span>
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Jelaskan alasan penolakan secara detail..."
                className="w-full px-4 py-2 border-2 border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                rows={4}
                required
                disabled={isProcessing}
              />
              <p className="mt-1 text-xs text-gray-500">
                Alasan yang jelas membantu requester memahami dan memperbaiki PR
                di masa depan.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                variant="secondary"
                onClick={() => setShowRejectModal(false)}
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                onClick={handleRejectConfirm}
                disabled={isProcessing}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isProcessing ? "Processing..." : "Confirm Rejection"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ApprovalsPage;
