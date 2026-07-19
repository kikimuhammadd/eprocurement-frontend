import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  CheckCircle,
  PlusCircle,
  BarChart3,
  Users,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";

interface MenuItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  roles: string[];
}

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();

  const menuItems: MenuItem[] = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="w-5 h-5" />,
      roles: ["requester", "manager", "admin"], // All users
    },
    {
      path: "/pr/create",
      label: "Create PR",
      icon: <PlusCircle className="w-5 h-5" />,
      roles: ["requester", "admin"], // Only requester and admin
    },
    {
      path: "/pr/list",
      label: "My PRs",
      icon: <FileText className="w-5 h-5" />,
      roles: ["requester", "admin"], // Only requester and admin
    },
    {
      path: "/approvals",
      label: "Approvals",
      icon: <CheckCircle className="w-5 h-5" />,
      roles: ["manager", "admin"], // Only manager and admin
    },
    {
      path: "/reports",
      label: "Reports",
      icon: <BarChart3 className="w-5 h-5" />,
      roles: ["manager", "admin"], // Only manager and admin
    },
    {
      path: "/users",
      label: "Data User",
      icon: <Users className="w-5 h-5" />,
      roles: ["admin"], // Only admin
    },
  ];

  // Filter menu items based on user role
  const visibleMenuItems = menuItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen">
      <nav className="py-6">
        {/* User Role Badge */}
        {user && (
          <div className="px-6 mb-4">
            <div className="p-3 bg-gradient-to-r from-primary-50 to-purple-50 rounded-lg border-2 border-primary-200">
              <p className="text-xs text-gray-600 mb-1">Logged in as:</p>
              <p className="font-bold text-primary-900 capitalize">
                {user.role}
              </p>
              <p className="text-xs text-gray-600 mt-1">{user.department}</p>
            </div>
          </div>
        )}

        {/* Menu Items */}
        {visibleMenuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 px-6 py-3 mb-1
                transition-all duration-200 font-semibold text-sm
                ${
                  isActive
                    ? "bg-gradient-to-r from-primary-500/10 to-transparent text-primary-700 border-l-4 border-primary-600"
                    : "text-gray-600 hover:bg-gray-100 hover:text-primary-600"
                }
              `}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
