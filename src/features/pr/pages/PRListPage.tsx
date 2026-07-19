// src/features/pr/pages/PRListPage.tsx - UPDATED WITH REAL DATA
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePRs } from "../hooks/usePRs";
import toast from "react-hot-toast";

import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Card from "../../../components/common/Card";

import {
  Search,
  Filter,
  FileText,
  Calendar,
  DollarSign,
  AlertCircle,
} from "lucide-react";

export const PRListPage: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    status: "",
    urgency: "",
    search: "",
  });

  // Use real API hook
  const { prs, loading, error, refresh, submitPR, deletePR } = usePRs({
    status: filters.status,
    urgency: filters.urgency,
    search: filters.search,
    autoFetch: true, // Auto fetch on mount
  });

  const [showFilters, setShowFilters] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleSubmitPR = async (id: string, prNumber: string) => {
    toast(
      (t) => (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-gray-900">
            Submit PR <span className="font-bold">{prNumber}</span> for
            approval?
          </p>
          <div className="flex justify-end gap-2 mt-1">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                toast.dismiss(t.id); // Hapus pop-up konfirmasi dari layar

                setActionLoading(id); // Aktifkan spinner loading pada baris tabel/tombol

                try {
                  const result = await submitPR(id);

                  if (result.success) {
                    toast.success(`PR ${prNumber} submitted successfully!`);
                  } else {
                    toast.error(result.message || "Failed to submit PR");
                  }
                } catch (error: any) {
                  console.error("Submit PR error:", error);
                  toast.error("An error occurred while submitting the PR.");
                } finally {
                  setActionLoading(null); // Matikan loading setelah proses selesai
                }
              }}
              className="px-2.5 py-1.5 text-xs font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700"
            >
              Submit
            </button>
          </div>
        </div>
      ),
      {
        duration: 6000, // Menutup otomatis dalam 6 detik jika didiamkan
        position: "top-center", // Muncul di bagian atas tengah layar agar fokus
      },
    );
  };

  const handleDeletePR = async (id: string, prNumber: string) => {
    // 1. Tampilkan toast konfirmasi custom
    toast(
      (t) => (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-gray-800 font-medium">
            Apakah Anda yakin ingin menghapus <strong>{prNumber}</strong>?
          </p>
          <div className="flex justify-end gap-2 mt-1">
            {/* Tombol Batal */}
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
            >
              Batal
            </button>
            {/* Tombol Konfirmasi (Proses Delete) */}
            <button
              onClick={async () => {
                toast.dismiss(t.id); // Tutup toast konfirmasi terlebih dahulu

                // Jalankan logika delete Anda di sini
                setActionLoading(id);
                try {
                  const result = await deletePR(id);
                  if (result.success) {
                    toast.success(`PR ${prNumber} deleted successfully!`);
                  } else {
                    toast.error(result.message || "Failed to delete PR");
                  }
                } catch (err) {
                  console.error(err);
                  toast.error("Terjadi kesalahan saat menghapus PR");
                } finally {
                  setActionLoading(null);
                }
              }}
              className="px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
            >
              Hapus
            </button>
          </div>
        </div>
      ),
      {
        duration: 6000,
        position: "top-center",
        id: `confirm-delete-${id}`,
      },
    );
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: "bg-gray-100 text-gray-800",
      PENDING: "bg-yellow-100 text-yellow-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getUrgencyColor = (urgency: string) => {
    const colors: Record<string, string> = {
      NORMAL: "text-gray-600",
      URGENT: "text-orange-600",
      CRITICAL: "text-red-600",
    };
    return colors[urgency] || "text-gray-600";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading purchase requisitions...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error Loading Data
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={refresh}>Try Again</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Purchase Requisitions
          </h1>
          <p className="text-gray-600 mt-1">
            Total: {prs.length} PR{prs.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            leftIcon={<Filter className="w-4 h-4" />}
          >
            Filters
          </Button>
          <Button onClick={refresh}>Refresh</Button>
          <Button onClick={() => navigate("/pr/create")}>Create New PR</Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="PR Number or description..."
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <Select
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                options={[
                  { value: "", label: "All Status" },
                  { value: "DRAFT", label: "Draft" },
                  { value: "PENDING", label: "Pending" },
                  { value: "APPROVED", label: "Approved" },
                  { value: "REJECTED", label: "Rejected" },
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Urgency
              </label>
              <Select
                value={filters.urgency}
                onChange={(e) =>
                  setFilters({ ...filters, urgency: e.target.value })
                }
                options={[
                  { value: "", label: "All Urgency" },
                  { value: "NORMAL", label: "Normal" },
                  { value: "URGENT", label: "Urgent" },
                  { value: "CRITICAL", label: "Critical" },
                ]}
              />
            </div>
          </div>
        </Card>
      )}

      {/* PR List */}
      {prs.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Purchase Requisitions
            </h3>
            <p className="text-gray-600 mb-4">
              {filters.status || filters.urgency || filters.search
                ? "No PRs match your filters. Try adjusting the filters."
                : "You haven't created any purchase requisitions yet."}
            </p>
            <Button onClick={() => navigate("/pr/create")}>
              Create Your First PR
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4">
          {prs.map((pr) => (
            <Card key={pr.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {pr.prNumber}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(pr.status)}`}
                    >
                      {pr.status}
                    </span>
                    <span
                      className={`text-sm font-medium ${getUrgencyColor(pr.urgency)}`}
                    >
                      {pr.urgency}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Total Amount</p>
                        <p className="font-medium">
                          {formatCurrency(pr.totalAmount)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-gray-500">Expected Delivery</p>
                        <p className="font-medium">
                          {formatDate(pr.expectedDeliveryDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Items:</span>{" "}
                      {pr.items.length} item(s)
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="font-medium">Justification:</span>{" "}
                      {pr.justification}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => navigate(`/pr/${pr.id}`)}
                  >
                    View Details
                  </Button>

                  {pr.status === "DRAFT" && (
                    <>
                      <Button
                        size="small"
                        onClick={() => handleSubmitPR(pr.id, pr.prNumber)}
                        disabled={actionLoading === pr.id}
                      >
                        {actionLoading === pr.id ? "Submitting..." : "Submit"}
                      </Button>
                      <Button
                        size="small"
                        variant="outline"
                        onClick={() => navigate(`/pr/${pr.id}/edit`)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outline"
                        onClick={() => handleDeletePR(pr.id, pr.prNumber)}
                        disabled={actionLoading === pr.id}
                        className="text-red-600 hover:bg-red-50"
                      >
                        {actionLoading === pr.id ? "Deleting..." : "Delete"}
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="text-xs text-gray-500 pt-3 border-t">
                Created: {formatDate(pr.createdAt)} | Last updated:{" "}
                {formatDate(pr.updatedAt)}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PRListPage;
