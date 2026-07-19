// src/features/users/pages/UserListPage.tsx
import React, { useState } from "react";
import { useUsers } from "../hooks/useUsers";
import UserFormModal from "../components/UserFormModal";

import Button from "../../../components/common/Button";
import Input from "../../../components/common/Input";
import Select from "../../../components/common/Select";
import Card from "../../../components/common/Card";

import { Search, Filter, Users as UsersIcon, AlertCircle } from "lucide-react";
import type { User, UserRole } from "../../../api/endpoints/user";
import { toast } from "react-hot-toast"; // ✨ Import toast ditambahkan di sini

type ModalState =
  | { open: false }
  | { open: true; action: "create" }
  | { open: true; action: "edit"; user: User };

export const UserListPage: React.FC = () => {
  const [filters, setFilters] = useState({
    role: "",
    search: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>({ open: false });

  const { users, loading, error, refresh, createUser, updateUser, deleteUser } =
    useUsers({
      role: filters.role,
      search: filters.search,
      autoFetch: true,
    });

  // "Memilih action" -> "Menampilkan form sesuai action"
  const openCreateModal = () => setModal({ open: true, action: "create" });
  const openEditModal = (user: User) =>
    setModal({ open: true, action: "edit", user });
  const closeModal = () => setModal({ open: false });

  const handleDeleteUser = async (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-3 p-1 min-w-[280px]">
        <div className="flex flex-col gap-1">
          <span className="text-base font-bold text-gray-950 block">Konfirmasi Hapus User</span>
          <p className="text-sm text-gray-600 leading-relaxed">
            Apakah Anda yakin ingin menghapus user <strong>"{name}"</strong>? 
          </p>
        </div>
        
        <div className="flex justify-end gap-2 mt-2">
          {/* Tombol Batal */}
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-4 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all"
          >
            Batal
          </button>
          
          {/* Tombol Konfirmasi Hapus */}
          <button
            onClick={async () => {
              toast.dismiss(t.id); // Tutup toast konfirmasi terlebih dahulu
              
              setActionLoading(id);
              try {
                const result = await deleteUser(id);
                if (result.success) {
                  toast.success(`User "${name}" berhasil dihapus.`, { position: "top-center" });
                } else {
                  toast.error(result.message || "Gagal menghapus user", { position: "top-center" });
                }
              } catch (err) {
                console.error(err);
                toast.error("Terjadi kesalahan saat menghapus user", { position: "top-center" });
              } finally {
                setActionLoading(null);
              }
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-all shadow-red-100"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    ), {
      duration: 8000, 
      position: "top-center", // ✨ Menaruh dialog tepat di posisi tengah atas layar
      id: `confirm-delete-user-${id}`, 
      style: {
        maxWidth: "400px",
        padding: "16px",
        border: "1px solid #fee2e2",
        boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
      }
    });
  };

  const getRoleColor = (role: UserRole) => {
    const colors: Record<UserRole, string> = {
      admin: "bg-purple-100 text-purple-800",
      manager: "bg-blue-100 text-blue-800",
      requester: "bg-gray-100 text-gray-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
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
            <p className="text-gray-600">Memuat data user...</p>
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
              Gagal Memuat Data
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={refresh}>Coba Lagi</Button>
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
          <h1 className="text-2xl font-bold text-gray-900">Data User</h1>
          <p className="text-gray-600 mt-1">
            Total: {users.length} user{users.length !== 1 ? "s" : ""}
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
          <Button onClick={openCreateModal}>Tambah User</Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Nama atau email..."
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
                Role
              </label>
              <Select
                value={filters.role}
                onChange={(e) =>
                  setFilters({ ...filters, role: e.target.value })
                }
                options={[
                  { value: "", label: "Semua Role" },
                  { value: "REQUESTER", label: "Requester" },
                  { value: "MANAGER", label: "Manager" },
                  { value: "ADMIN", label: "Admin" },
                ]}
              />
            </div>
          </div>
        </Card>
      )}

      {/* User List */}
      {users.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <UsersIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Belum Ada Data User
            </h3>
            <p className="text-gray-600 mb-4">
              {filters.role || filters.search
                ? "Tidak ada user yang sesuai dengan filter. Coba ubah filter."
                : "Belum ada user yang terdaftar di sistem."}
            </p>
            <Button onClick={openCreateModal}>Tambah User Pertama</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <Card
              key={user.id}
              className="p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {user.name}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(
                        user.role
                      )}`}
                    >
                      {user.role}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600">{user.email}</p>

                  <p className="text-xs text-gray-500 mt-3">
                    Dibuat: {formatDate(user.createdAt)} | Diperbarui:{" "}
                    {formatDate(user.updatedAt)}
                  </p>
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => openEditModal(user)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    variant="outline"
                    onClick={() => handleDeleteUser(user.id, user.name)}
                    disabled={actionLoading === user.id}
                    className="text-red-600 hover:bg-red-50"
                  >
                    {actionLoading === user.id ? "Menghapus..." : "Delete"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Form Modal: Create / Edit (sesuai activity diagram) */}
      {modal.open && (
        <UserFormModal
          action={modal.action}
          initialData={modal.action === "edit" ? modal.user : null}
          onClose={closeModal}
          onSave={(formData) =>
            modal.action === "create"
              ? createUser({
                  name: formData.name,
                  email: formData.email,
                  password: formData.password as string,
                  role: formData.role,
                })
              : updateUser(modal.user.id, formData)
          }
        />
      )}
    </div>
  );
};

export default UserListPage;