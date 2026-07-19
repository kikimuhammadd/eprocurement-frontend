import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import MainLayout from "./components/layout/MainLayout";

// Auth Pages
import LoginPage from "./features/auth/pages/LoginPage";

// App Pages
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import CreatePRPage from "./features/pr/pages/CreatePRPage";
import PRListPage from "./features/pr/pages/PRListPage";
import ApprovalsPage from "./features/approval/pages/ApprovalsPage";
import UserListPage from "./features/users/pages/UserListPage";
import ReportsPage from "./features/reports/pages/ReportsPage";

const SettingsPage = () => (
  <div className="text-center py-12">
    <h2 className="text-2xl font-bold text-gray-900 mb-2">Settings</h2>
    <p className="text-gray-600">Manage system settings and preferences</p>
  </div>
);

// Root redirect component
const RootRedirect: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root - Redirect based on auth status */}
        <Route path="/" element={<RootRedirect />} />

        {/* Login Page - Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes - All authenticated users */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* PR Routes - Requester and Admin */}
        <Route
          path="/pr/create"
          element={
            <ProtectedRoute allowedRoles={["requester", "admin"]}>
              <MainLayout>
                <CreatePRPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/pr/list"
          element={
            <ProtectedRoute allowedRoles={["requester", "admin"]}>
              <MainLayout>
                <PRListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Approvals - Manager and Admin only */}
        <Route
          path="/approvals"
          element={
            <ProtectedRoute allowedRoles={["manager", "admin"]}>
              <MainLayout>
                <ApprovalsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* User Management - Admin only */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <MainLayout>
                <UserListPage />
              </MainLayout>
            </ProtectedRoute>
          }
          />

        {/* Reports - All authenticated users */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={["manager", "admin"]}>
              <MainLayout>
                <ReportsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Settings - All authenticated users */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={["manager", "admin"]}>
              <MainLayout>
                <SettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* 404 Not Found */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
                <p className="text-xl text-gray-600 mb-8">Page not found</p>
                <a
                  href="/dashboard"
                  className="text-primary-600 hover:text-primary-700 font-semibold underline"
                >
                  Go to Dashboard
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
