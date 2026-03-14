import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';
import { useI18n } from '../i18n.jsx';

function toDateString(date) {
  return date.toISOString().slice(0, 10);
}

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  const { t } = useI18n();

  const loadRecords = async () => {
    const start = new Date();
    start.setDate(start.getDate() - 14);
    const data = await apiRequest(`/api/attendance/me?startDate=${toDateString(start)}`);
    setRecords(data.records || []);
  };

  useEffect(() => {
    loadRecords().catch(() => {});
  }, []);

  const handleClockIn = async () => {
    setError('');
    try {
      await apiRequest('/api/attendance/clock-in', { method: 'POST' });
      await loadRecords();
    } catch (err) {
      setError(err.message || 'Clock in failed');
    }
  };

  const handleClockOut = async () => {
    setError('');
    try {
      await apiRequest('/api/attendance/clock-out', { method: 'POST' });
      await loadRecords();
    } catch (err) {
      setError(err.message || 'Clock out failed');
    }
  };

  return (
    <div className="stack">
      <div className="card">
        <h2>{t('todayTitle')}</h2>
        <div className="row">
          <button onClick={handleClockIn}>{t('buttonClockIn')}</button>
          <button className="secondary" onClick={handleClockOut}>{t('buttonClockOut')}</button>
        </div>
        {error && <div className="error">{error}</div>}
      </div>
      <div className="card">
        <h2>{t('recentRecords')}</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>{t('buttonClockIn')}</th>
              <th>{t('buttonClockOut')}</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id}>
                <td>{record.workDate}</td>
                <td>{record.clockInAt ? new Date(record.clockInAt).toLocaleTimeString() : '-'}</td>
                <td>{record.clockOutAt ? new Date(record.clockOutAt).toLocaleTimeString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
