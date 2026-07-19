import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, User, ChevronDown } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import toast from "react-hot-toast";

const ROLE_LABELS: Record<string, string> = {
  REQUESTER: "Staff / Requester",
  MANAGER: "Manager / Approver",
  ADMIN: "System Administrator",
};

const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notificationCount = 2;

  const handleLogout = () => {
    // Menutup dropdown profil terlebih dahulu agar UI bersih
    setShowUserMenu(false);

    // Memicu kustom toast konfirmasi
    toast(
      (t) => (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-gray-900">
            Apakah kamu yakin ingin logout?
          </p>
          <div className="flex justify-end gap-2 mt-1">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Batal
            </button>
            <button
              onClick={() => {
                toast.dismiss(t.id); // 1. Hapus popup konfirmasi dulu

                // 2. LANGSUNG munculkan toast sukses logout di halaman saat ini
                toast.success("Berhasil logout!");

                // 3. Beri sedikit jeda agar user sempat melihat toast-nya, baru tendang ke login
                setTimeout(() => {
                  logout(); // Panggil fungsi bersihin session/state auth
                  navigate("/login"); // Pindah ke halaman login
                }, 800); // Jeda 800ms (kurang dari 1 detik) supaya toast-nya kelihatan dulu
              }}
              className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      ),
      {
        duration: 5000, // Menutup otomatis dalam 5 detik jika didiamkan
        position: "top-center", // Muncul di tengah atas agar terlihat jelas
      },
    );
  };

  const getRoleBadge = (role?: string) => {
    if (!role) return "bg-gray-100 text-gray-800";

    const styles = {
      REQUESTER: "bg-blue-100 text-blue-800",
      MANAGER: "bg-green-100 text-green-800",
      ADMIN: "bg-purple-100 text-purple-800",
    };

    return (
      styles[role.toUpperCase() as keyof typeof styles] ||
      "bg-gray-100 text-gray-800"
    );
  };

  return (
    <header className="bg-gradient-to-r from-primary-800 to-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold">E-Procurement System</h1>
            <p className="text-sm text-primary-100">
              PT Shibly Teknologi Solusi
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-white/10 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center font-bold text-sm border-2 border-white/30">
                  {user?.name ? user.name.substring(0, 2).toUpperCase() : "U"}
                </div>
                <div className="hidden md:block text-left">
                  <div className="font-semibold text-sm">
                    {user?.name || "User"}
                  </div>
                  <div className="text-xs text-primary-100">
                    {user?.role
                      ? ROLE_LABELS[user.role.toUpperCase()] || user.role
                      : "User"}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowUserMenu(false)}
                  ></div>

                  {/* Menu */}
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border-2 border-gray-100 z-20 overflow-hidden">
                    {/* User Info */}
                    <div className="p-4 bg-gradient-to-r from-primary-50 to-purple-50 border-b border-gray-200">
                      <p className="font-bold text-gray-900">{user?.name}</p>
                      <p className="text-sm text-gray-600">{user?.email}</p>
                      <span
                        className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-bold ${getRoleBadge(
                          user?.role,
                        )}`}
                      >
                        {user?.role
                          ? ROLE_LABELS[user.role.toUpperCase()] || user.role
                          : "User"}
                      </span>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          navigate("/settings");
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-gray-700 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          Profile Settings
                        </span>
                      </button>

                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left hover:bg-red-50 flex items-center gap-3 text-red-600 transition-colors border-t border-gray-100"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
