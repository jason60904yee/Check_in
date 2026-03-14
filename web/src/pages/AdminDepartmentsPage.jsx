import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const { t } = useI18n();
  const [form, setForm] = useState({ name: '', managerUserId: '' });

  const loadData = async () => {
    const [deptData, userData] = await Promise.all([
      apiRequest('/api/departments'),
      apiRequest('/api/users')
    ]);
    setDepartments(deptData.departments || []);
    setUsers(userData.users || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await apiRequest('/api/departments', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setForm({ name: '', managerUserId: '' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Create failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/api/departments/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Delete failed');
    }
  };

  return (
    <div className="stack">
      <div className="card">
        <h2>{t('adminCreateDepartment')}</h2>
        <form onSubmit={handleSubmit} className="form grid">
          <label>
            {t('labelDepartmentName')}
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            {t('labelManager')}
            <select value={form.managerUserId} onChange={(e) => setForm({ ...form, managerUserId: e.target.value })} required>
              <option value="">{t('labelSelect')}</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
              ))}
            </select>
          </label>
          {error && <div className="error full">{error}</div>}
          <button type="submit">{t('buttonCreate')}</button>
        </form>
      </div>

      <div className="card">
        <h2>{t('adminDepartments')}</h2>
        <table className="table">
          <thead>
            <tr>
              <th>{t('labelDepartmentName')}</th>
              <th>{t('labelManager')}</th>
              <th>{t('labelAction')}</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((dept) => (
              <tr key={dept.id}>
                <td>{dept.name}</td>
                <td>{dept.manager?.name || dept.managerUserId}</td>
                <td>
                  <button className="secondary" onClick={() => handleDelete(dept.id)}>{t('buttonDelete')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
