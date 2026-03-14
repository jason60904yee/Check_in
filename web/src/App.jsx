import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { useI18n } from './i18n.jsx';
import Layout from './components/Layout.jsx';

import LoginPage from './pages/LoginPage.jsx';
import ChangePasswordPage from './pages/ChangePasswordPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AttendancePage from './pages/AttendancePage.jsx';
import LeavePage from './pages/LeavePage.jsx';
import OvertimePage from './pages/OvertimePage.jsx';
import ApprovalsPage from './pages/ApprovalsPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import AdminDepartmentsPage from './pages/AdminDepartmentsPage.jsx';
import AdminBalancesPage from './pages/AdminBalancesPage.jsx';

function RequireAuth({ children }) {
  const { user, loading, requiresPasswordChange } = useAuth();
  const { t } = useI18n();
  const location = useLocation();

  if (loading) {
    return <div className="loader">{t('loading')}</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiresPasswordChange && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  return children;
}

function RequireAdmin({ children }) {
  const { user } = useAuth();
  const { t } = useI18n();
  if (user?.role !== 'ADMIN') {
    return <div className="card">{t('noAccess')}</div>;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/change-password"
        element={
          <RequireAuth>
            <ChangePasswordPage />
          </RequireAuth>
        }
      />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout>
              <DashboardPage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/attendance"
        element={
          <RequireAuth>
            <Layout>
              <AttendancePage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/leave"
        element={
          <RequireAuth>
            <Layout>
              <LeavePage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/overtime"
        element={
          <RequireAuth>
            <Layout>
              <OvertimePage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/approvals"
        element={
          <RequireAuth>
            <Layout>
              <ApprovalsPage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RequireAuth>
            <Layout>
              <RequireAdmin>
                <AdminUsersPage />
              </RequireAdmin>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/departments"
        element={
          <RequireAuth>
            <Layout>
              <RequireAdmin>
                <AdminDepartmentsPage />
              </RequireAdmin>
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/balances"
        element={
          <RequireAuth>
            <Layout>
              <RequireAdmin>
                <AdminBalancesPage />
              </RequireAdmin>
            </Layout>
          </RequireAuth>
        }
      />
    </Routes>
  );
}
