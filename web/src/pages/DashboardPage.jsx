import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function DashboardPage() {
  const [balance, setBalance] = useState(null);
  const { t } = useI18n();

  useEffect(() => {
    apiRequest('/api/leave-balances/me')
      .then((data) => setBalance(data.balance))
      .catch(() => setBalance(null));
  }, []);

  return (
    <div className="grid">
      <div className="card">
        <h2>{t('welcomeTitle')}</h2>
        <p className="muted">{t('welcomeSubtitle')}</p>
      </div>
      <div className="card">
        <h2>{t('balanceTitle')}</h2>
        {balance ? (
          <div className="stats">
            <div>
              <div className="stat-label">{t('balanceAnnual')}</div>
              <div className="stat-value">{balance.annualHours.toFixed(2)} hrs</div>
            </div>
            <div>
              <div className="stat-label">{t('balanceComp')}</div>
              <div className="stat-value">{balance.compHours.toFixed(2)} hrs</div>
            </div>
          </div>
        ) : (
          <p className="muted">{t('balanceNotReady')}</p>
        )}
      </div>
    </div>
  );
}
