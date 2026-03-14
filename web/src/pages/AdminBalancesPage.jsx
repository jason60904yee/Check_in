import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function AdminBalancesPage() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState('');
  const { t } = useI18n();

  useEffect(() => {
    apiRequest('/api/users')
      .then((data) => setUsers(data.users || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      setBalance(null);
      return;
    }
    apiRequest(`/api/leave-balances/${selectedUserId}`)
      .then((data) => setBalance(data.balance))
      .catch(() => setBalance(null));
  }, [selectedUserId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await apiRequest(`/api/leave-balances/${selectedUserId}`, {
        method: 'PUT',
        body: JSON.stringify({
          annualHours: Number(balance.annualHours),
          compHours: Number(balance.compHours),
          monthlyAnnualAccrualHours: Number(balance.monthlyAnnualAccrualHours || 0),
          monthlyCompAccrualHours: Number(balance.monthlyCompAccrualHours || 0)
        })
      });
    } catch (err) {
      setError(err.message || 'Update failed');
    }
  };

  return (
    <div className="stack">
      <div className="card">
        <h2>{t('adminAdjustBalances')}</h2>
        <label>
          {t('labelSelectUser')}
          <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
            <option value="">{t('labelSelect')}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.name} ({user.email})</option>
            ))}
          </select>
        </label>

        {balance && (
          <form onSubmit={handleSubmit} className="form grid">
            <label>
              {t('labelAnnualHours')}
              <input
                type="number"
                step="0.25"
                value={balance.annualHours}
                onChange={(e) => setBalance({ ...balance, annualHours: e.target.value })}
              />
            </label>
            <label>
              {t('labelCompHours')}
              <input
                type="number"
                step="0.25"
                value={balance.compHours}
                onChange={(e) => setBalance({ ...balance, compHours: e.target.value })}
              />
            </label>
            <label>
              {t('labelMonthlyAnnual')}
              <input
                type="number"
                step="0.25"
                value={balance.monthlyAnnualAccrualHours || 0}
                onChange={(e) => setBalance({ ...balance, monthlyAnnualAccrualHours: e.target.value })}
              />
            </label>
            <label>
              {t('labelMonthlyComp')}
              <input
                type="number"
                step="0.25"
                value={balance.monthlyCompAccrualHours || 0}
                onChange={(e) => setBalance({ ...balance, monthlyCompAccrualHours: e.target.value })}
              />
            </label>
            {error && <div className="error full">{error}</div>}
            <button type="submit">{t('buttonSave')}</button>
          </form>
        )}
      </div>
    </div>
  );
}
