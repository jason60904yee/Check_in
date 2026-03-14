import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useI18n } from '../i18n.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';

export default function Layout({ children }) {
  const { user, setUser, setRequiresPasswordChange } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setRequiresPasswordChange(false);
      navigate('/login');
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">{t('appBrand')}</div>
        <nav className="nav">
          <Link to="/">{t('navDashboard')}</Link>
          <Link to="/attendance">{t('navAttendance')}</Link>
          <Link to="/leave">{t('navLeave')}</Link>
          <Link to="/overtime">{t('navOvertime')}</Link>
          <Link to="/approvals">{t('navApprovals')}</Link>
          {user?.role === 'ADMIN' && (
            <>
              <div className="nav-section">{t('navAdmin')}</div>
              <Link to="/admin/users">{t('navUsers')}</Link>
              <Link to="/admin/departments">{t('navDepartments')}</Link>
              <Link to="/admin/balances">{t('navBalances')}</Link>
            </>
          )}
        </nav>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <div className="title">{user?.name || 'User'}</div>
            <div className="subtitle">{user?.email}</div>
          </div>
          <div className="row">
            <LanguageSwitcher />
            <button className="secondary" onClick={handleLogout}>{t('buttonLogout')}</button>
          </div>
        </header>
        <section className="page">{children}</section>
      </main>
    </div>
  );
}
