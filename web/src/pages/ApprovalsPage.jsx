import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function ApprovalsPage() {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [overtimeRequests, setOvertimeRequests] = useState([]);
  const [error, setError] = useState('');
  const { t } = useI18n();

  const loadData = async () => {
    const [leaveData, overtimeData] = await Promise.all([
      apiRequest('/api/leave-requests?scope=managed'),
      apiRequest('/api/overtime-requests?scope=managed')
    ]);
    setLeaveRequests(leaveData.requests || []);
    setOvertimeRequests(overtimeData.requests || []);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const handleAction = async (type, id, action) => {
    setError('');
    try {
      await apiRequest(`/api/${type}-requests/${id}/${action}`, { method: 'POST' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Action failed');
    }
  };

  return (
    <div className="stack">
      {error && <div className="error">{error}</div>}
      <div className="card">
        <h2>{t('leaveApprovals')}</h2>
        <table className="table">
          <thead>
            <tr>
              <th>{t('labelUser')}</th>
              <th>{t('labelType')}</th>
              <th>{t('labelStart')}</th>
              <th>{t('labelEnd')}</th>
              <th>{t('labelHours')}</th>
              <th>{t('labelAction')}</th>
            </tr>
          </thead>
          <tbody>
            {leaveRequests.map((req) => (
              <tr key={req.id}>
                <td>{req.userId}</td>
                <td>{req.type}</td>
                <td>{new Date(req.startAt).toLocaleString()}</td>
                <td>{new Date(req.endAt).toLocaleString()}</td>
                <td>{req.hours}</td>
                <td className="row">
                  <button onClick={() => handleAction('leave', req.id, 'approve')}>{t('buttonApprove')}</button>
                  <button className="secondary" onClick={() => handleAction('leave', req.id, 'reject')}>{t('buttonReject')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>{t('overtimeApprovals')}</h2>
        <table className="table">
          <thead>
            <tr>
              <th>{t('labelUser')}</th>
              <th>{t('labelStart')}</th>
              <th>{t('labelEnd')}</th>
              <th>{t('labelHours')}</th>
              <th>{t('labelAction')}</th>
            </tr>
          </thead>
          <tbody>
            {overtimeRequests.map((req) => (
              <tr key={req.id}>
                <td>{req.userId}</td>
                <td>{new Date(req.startAt).toLocaleString()}</td>
                <td>{new Date(req.endAt).toLocaleString()}</td>
                <td>{req.hours}</td>
                <td className="row">
                  <button onClick={() => handleAction('overtime', req.id, 'approve')}>{t('buttonApprove')}</button>
                  <button className="secondary" onClick={() => handleAction('overtime', req.id, 'reject')}>{t('buttonReject')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
