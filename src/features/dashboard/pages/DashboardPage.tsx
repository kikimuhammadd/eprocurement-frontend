import React from "react";
import { Link } from "react-router-dom";
import Card from "../../../components/common/Card";
import Button from "../../../components/common/Button";
import { FileText, CheckCircle, Wallet, TrendingUp } from "lucide-react";

const DashboardPage: React.FC = () => {
  const stats = [
    {
      label: "Active PR Bulan Ini",
      value: "18",
      icon: <FileText className="w-4 h-4" />,
      color: "bg-blue-500",
    },
    {
      label: "Total Spending YTD",
      value: "Rp 185M",
      icon: <TrendingUp className="w-4 h-4" />,
      color: "bg-green-500",
    },
    {
      label: "Pending Approval",
      value: "2",
      icon: <CheckCircle className="w-4 h-4" />,
      color: "bg-orange-500",
    },
    {
      label: "Total PRs Q1",
      value: "45",
      icon: <Wallet className="w-4 h-4" />,
      color: "bg-purple-500",
    },
  ];

  const recentPRs = [
    {
      id: "1",
      prNumber: "PR/2026/02/0032",
      title: "Dell Server & Storage Equipment",
      requester: "Budi Santoso",
      department: "IT Department",
      amount: 52000000,
      date: "2026-02-13",
      status: "approved" as const,
    },
    {
      id: "2",
      prNumber: "PR/2026/02/0031",
      title: "Office Furniture Refresh",
      requester: "Siti Nurhaliza",
      department: "HR Department",
      amount: 18500000,
      date: "2026-02-12",
      status: "pending" as const,
    },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      approved: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      rejected: "bg-red-100 text-red-800",
      draft: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          styles[status as keyof typeof styles]
        }`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Dashboard
        </h1>
        <p className="text-gray-600">
          Selamat datang! Berikut overview procurement Anda
        </p>
      </div>

      <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-lg">
        <h4 className="font-bold text-blue-900 mb-1">
          ℹ️ Sistem E-Procurement
        </h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} hoverable>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">
                  {stat.label}
                </p>
                <p className="text-3xl font-extrabold text-gray-900">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} text-white p-3 rounded-xl`}>
                {stat.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Purchase Requisitions Terbaru">
        <div className="space-y-4">
          {recentPRs.map((pr) => (
            <div
              key={pr.id}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 mb-2">
                    {pr.prNumber} - {pr.title}
                  </h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>👤 {pr.requester}</span>
                    <span>🏢 {pr.department}</span>
                    <span>💰 {formatCurrency(pr.amount)}</span>
                    <span>📅 {pr.date}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(pr.status)}
                  <Link to={`/pr/${pr.id}`}>
                    <Button size="small">View</Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;
