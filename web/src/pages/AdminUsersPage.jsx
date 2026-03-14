import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const { t } = useI18n();
  const [form, setForm] = useState({
    email: '',
    name: '',
    role: 'USER',
    departmentId: '',
    monthlyAnnualAccrualHours: '0',
    monthlyCompAccrualHours: '0'
  });

  const loadData = async () => {
    const [userData, deptData] = await Promise.all([
      apiRequest('/api/users'),
      apiRequest('/api/departments')
    ]);
    setUsers(userData.users || []);
    setDepartments(deptData.departments || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await apiRequest('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          email: form.email,
          name: form.name,
          role: form.role,
          departments: [
            {
              departmentId: form.departmentId,
              isPrimary: true
            }
          ],
          monthlyAnnualAccrualHours: Number(form.monthlyAnnualAccrualHours),
          monthlyCompAccrualHours: Number(form.monthlyCompAccrualHours)
        })
      });
      setForm({
        email: '',
        name: '',
        role: 'USER',
        departmentId: '',
        monthlyAnnualAccrualHours: '0',
        monthlyCompAccrualHours: '0'
      });
      await loadData();
    } catch (err) {
      setError(err.message || 'Create failed');
    }
  };

  const handleDeactivate = async (userId) => {
    await apiRequest(`/api/users/${userId}`, { method: 'DELETE' });
    await loadData();
  };

  return (
    <div className="stack">
      <div className="card">
        <h2>{t('adminCreateUser')}</h2>
        <form onSubmit={handleSubmit} className="form grid">
          <label>
            {t('labelEmail')}
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" required />
          </label>
          <label>
            {t('labelName')}
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            {t('labelRole')}
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <label>
            {t('labelPrimaryDepartment')}
            <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} required>
              <option value="">{t('labelSelect')}</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </label>
          <label>
            {t('labelMonthlyAnnual')}
            <input type="number" step="0.25" value={form.monthlyAnnualAccrualHours} onChange={(e) => setForm({ ...form, monthlyAnnualAccrualHours: e.target.value })} />
          </label>
          <label>
            {t('labelMonthlyComp')}
            <input type="number" step="0.25" value={form.monthlyCompAccrualHours} onChange={(e) => setForm({ ...form, monthlyCompAccrualHours: e.target.value })} />
          </label>
          {error && <div className="error full">{error}</div>}
          <button type="submit">{t('buttonCreate')}</button>
        </form>
      </div>

      <div className="card">
        <h2>{t('adminUsers')}</h2>
        <table className="table">
          <thead>
            <tr>
              <th>{t('labelName')}</th>
              <th>{t('labelEmail')}</th>
              <th>{t('labelRole')}</th>
              <th>{t('labelStatus')}</th>
              <th>{t('labelAction')}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.isActive ? t('statusActive') : t('statusInactive')}</td>
                <td>
                  {user.isActive && (
                    <button className="secondary" onClick={() => handleDeactivate(user.id)}>{t('buttonDeactivate')}</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
