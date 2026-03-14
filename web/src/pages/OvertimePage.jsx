import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

export default function OvertimePage() {
  const [requests, setRequests] = useState([]);
  const { t } = useI18n();
  const [form, setForm] = useState({
    startAt: '',
    endAt: '',
    reason: '',
    delegateUserId: ''
  });
  const [error, setError] = useState('');

  const loadRequests = async () => {
    const data = await apiRequest('/api/overtime-requests');
    setRequests(data.requests || []);
  };

  useEffect(() => {
    loadRequests().catch(() => {});
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await apiRequest('/api/overtime-requests', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          delegateUserId: form.delegateUserId || undefined
        })
      });
      setForm({ startAt: '', endAt: '', reason: '', delegateUserId: '' });
      await loadRequests();
    } catch (err) {
      setError(err.message || 'Submit failed');
    }
  };

  return (
    <div className="stack">
      <div className="card">
        <h2>{t('requestOvertime')}</h2>
        <form onSubmit={handleSubmit} className="form grid">
          <label>
            {t('labelStart')}
            <input type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} required />
          </label>
          <label>
            {t('labelEnd')}
            <input type="datetime-local" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} required />
          </label>
          <label>
            {t('labelDelegate')}
            <input value={form.delegateUserId} onChange={(e) => setForm({ ...form, delegateUserId: e.target.value })} />
          </label>
          <label className="full">
            {t('labelReason')}
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
          </label>
          {error && <div className="error full">{error}</div>}
          <button type="submit">{t('buttonSubmit')}</button>
        </form>
      </div>

      <div className="card">
        <h2>{t('yourOvertimeRequests')}</h2>
        <table className="table">
          <thead>
            <tr>
              <th>{t('labelStart')}</th>
              <th>{t('labelEnd')}</th>
              <th>{t('labelHours')}</th>
              <th>{t('labelStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>{new Date(req.startAt).toLocaleString()}</td>
                <td>{new Date(req.endAt).toLocaleString()}</td>
                <td>{req.hours}</td>
                <td>{req.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
