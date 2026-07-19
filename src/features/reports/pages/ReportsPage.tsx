// src/features/reports/pages/ReportsPage.tsx
import { useState, useEffect, useCallback } from "react";
import {
  Search,
  FileText,
  CheckCircle,
  XCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Loader2,
  TrendingUp,
  User,
} from "lucide-react";
import apiClient from "../../../api/client";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PRItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
}

interface Approval {
  id: string;
  status: string;
  notes?: string;
  approver: { id: string; name: string };
  createdAt: string;
}

interface PR {
  id: string;
  prNumber: string;
  status: "APPROVED" | "REJECTED";
  urgency: string;
  justification: string;
  totalAmount: number;
  expectedDeliveryDate: string;
  createdAt: string;
  updatedAt: string;
  requester: { id: string; name: string; email: string };
  items: PRItem[];
  approvals: Approval[];
}

interface Summary {
  total: number;
  approved: number;
  rejected: number;
  totalApprovedValue: number;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const isApproved = status === "APPROVED";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isApproved
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {isApproved ? (
        <CheckCircle className="w-3 h-3" />
      ) : (
        <XCircle className="w-3 h-3" />
      )}
      {isApproved ? "Disetujui" : "Ditolak"}
    </span>
  );
};

const UrgencyBadge = ({ urgency }: { urgency: string }) => {
  const map: Record<string, string> = {
    LOW: "bg-gray-100 text-gray-600",
    NORMAL: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
        map[urgency] || map.NORMAL
      }`}
    >
      {urgency}
    </span>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ReportsPage() {
  const [prs, setPRs] = useState<PR[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  // Detail expand
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      params.append("page", String(page));
      params.append("limit", "10");

      const res = await apiClient.get(`/reports/history?${params.toString()}`);
      if (res.data.success) {
        setPRs(res.data.data);
        setSummary(res.data.summary);
        setPagination(res.data.pagination);
      }
    } catch {
      setError("Gagal memuat data laporan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [search, startDate, endDate, page]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  // Reset page when filters change
  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
  };
  const handleStartDate = (val: string) => {
    setStartDate(val);
    setPage(1);
  };
  const handleEndDate = (val: string) => {
    setEndDate(val);
    setPage(1);
  };
  const clearFilters = () => {
    setSearch("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const hasFilters = search || startDate || endDate;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Laporan Pengadaan</h1>
        <p className="text-sm text-gray-500 mt-1">
          Riwayat historis seluruh transaksi pengadaan barang yang telah selesai
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Transaksi</p>
              <FileText className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {summary.total}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Disetujui</p>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-green-600 mt-1">
              {summary.approved}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Ditolak</p>
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-red-600 mt-1">
              {summary.rejected}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Nilai Disetujui</p>
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-lg font-bold text-blue-600 mt-1">
              {formatCurrency(summary.totalApprovedValue)}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nomor PR, justifikasi, atau nama requester..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Date range */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => handleStartDate(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-gray-400 text-sm">–</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => handleEndDate(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700 underline whitespace-nowrap"
            >
              Reset filter
            </button>
          )}
        </div>
      </div>

      {/* Table / Content */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span className="text-sm">Memuat data...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-red-500 gap-2">
            <AlertCircle className="w-8 h-8" />
            <p className="text-sm">{error}</p>
            <button
              onClick={fetchReport}
              className="mt-2 text-sm text-blue-600 underline"
            >
              Coba lagi
            </button>
          </div>
        ) : prs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
            <FileText className="w-10 h-10" />
            <p className="text-sm font-medium">Belum ada riwayat transaksi</p>
            {hasFilters && (
              <p className="text-xs text-gray-400">
                Tidak ada hasil untuk filter yang dipilih.{" "}
                <button
                  onClick={clearFilters}
                  className="text-blue-500 underline"
                >
                  Reset filter
                </button>
              </p>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Nomor PR
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Requester
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Urgensi
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                      Total Nilai
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Diproses
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Approver
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {prs.map((pr) => (
                    <>
                      <tr
                        key={pr.id}
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() =>
                          setExpandedId(expandedId === pr.id ? null : pr.id)
                        }
                      >
                        <td className="px-4 py-3 font-mono text-xs text-blue-700 font-semibold">
                          {pr.prNumber}
                        </td>
                        <td className="px-4 py-3 text-gray-700">
                          <div className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-gray-400" />
                            {pr.requester.name}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <UrgencyBadge urgency={pr.urgency} />
                        </td>
                        <td className="px-4 py-3 text-right font-medium text-gray-900">
                          {formatCurrency(pr.totalAmount)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={pr.status} />
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {formatDate(pr.updatedAt)}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {pr.approvals[0]?.approver.name ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-xs text-blue-500 hover:underline">
                            {expandedId === pr.id ? "Tutup" : "Detail"}
                          </span>
                        </td>
                      </tr>

                      {/* Expanded detail */}
                      {expandedId === pr.id && (
                        <tr key={`${pr.id}-detail`}>
                          <td colSpan={8} className="px-4 py-4 bg-blue-50">
                            <div className="space-y-3">
                              {/* Justification */}
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                  Justifikasi
                                </p>
                                <p className="text-sm text-gray-700">
                                  {pr.justification}
                                </p>
                              </div>

                              {/* Notes from approver */}
                              {pr.approvals[0]?.notes && (
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                    Catatan Approver
                                  </p>
                                  <p className="text-sm text-gray-700 italic">
                                    "{pr.approvals[0].notes}"
                                  </p>
                                </div>
                              )}

                              {/* Items */}
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                  Item ({pr.items.length})
                                </p>
                                <div className="rounded-lg overflow-hidden border border-gray-200 bg-white">
                                  <table className="w-full text-xs">
                                    <thead>
                                      <tr className="bg-gray-50">
                                        <th className="text-left px-3 py-2 font-medium text-gray-600">
                                          Deskripsi
                                        </th>
                                        <th className="text-right px-3 py-2 font-medium text-gray-600">
                                          Qty
                                        </th>
                                        <th className="text-left px-3 py-2 font-medium text-gray-600">
                                          Satuan
                                        </th>
                                        <th className="text-right px-3 py-2 font-medium text-gray-600">
                                          Harga Est.
                                        </th>
                                        <th className="text-right px-3 py-2 font-medium text-gray-600">
                                          Subtotal
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                      {pr.items.map((item) => (
                                        <tr key={item.id}>
                                          <td className="px-3 py-2 text-gray-700">
                                            {item.description}
                                          </td>
                                          <td className="px-3 py-2 text-right text-gray-600">
                                            {item.quantity}
                                          </td>
                                          <td className="px-3 py-2 text-gray-600">
                                            {item.unit}
                                          </td>
                                          <td className="px-3 py-2 text-right text-gray-600">
                                            {formatCurrency(item.estimatedPrice)}
                                          </td>
                                          <td className="px-3 py-2 text-right font-medium text-gray-800">
                                            {formatCurrency(
                                              item.quantity * item.estimatedPrice
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                    <tfoot>
                                      <tr className="bg-gray-50">
                                        <td
                                          colSpan={4}
                                          className="px-3 py-2 text-right font-semibold text-gray-700"
                                        >
                                          Total
                                        </td>
                                        <td className="px-3 py-2 text-right font-bold text-gray-900">
                                          {formatCurrency(pr.totalAmount)}
                                        </td>
                                      </tr>
                                    </tfoot>
                                  </table>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-100">
              {prs.map((pr) => (
                <div key={pr.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-xs text-blue-700 font-semibold">
                      {pr.prNumber}
                    </span>
                    <StatusBadge status={pr.status} />
                  </div>
                  <p className="text-sm text-gray-700">{pr.requester.name}</p>
                  <p className="text-xs text-gray-500 line-clamp-2">
                    {pr.justification}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(pr.totalAmount)}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDate(pr.updatedAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Menampilkan{" "}
                  {(pagination.page - 1) * pagination.limit + 1}–
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}{" "}
                  dari {pagination.total} transaksi
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-gray-600 px-2">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    disabled={page === pagination.totalPages}
                    className="p-1.5 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}