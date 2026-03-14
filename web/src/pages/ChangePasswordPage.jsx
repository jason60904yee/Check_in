import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useI18n } from '../i18n.jsx';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { setUser, setRequiresPasswordChange } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess(false);

    try {
      if (newPassword !== confirmNewPassword) {
        setError(t('errorPasswordMismatch'));
        return;
      }

      const data = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword })
      });
      setUser(data.user);
      setRequiresPasswordChange(false);
      setSuccess(true);
      navigate('/');
    } catch (err) {
      if (err.message === 'PASSWORD_MISMATCH') {
        setError(t('errorPasswordMismatch'));
      } else if (err.message === 'INVALID_PASSWORD') {
        setError(t('errorWrongPassword'));
      } else if (err.message === 'VALIDATION_ERROR') {
        setError(t('errorPasswordPolicy'));
      } else {
        setError(err.message || 'Change password failed');
      }
    }
  };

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
    <div className="login">
      <div className="card">
        <h1>{t('changePasswordTitle')}</h1>
        <p className="muted">{t('changePasswordSubtitle')}</p>
        <form onSubmit={handleSubmit} className="form">
          <label>
            {t('labelCurrentPassword')}
            <input value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} type="password" required />
          </label>
          <label>
            {t('labelNewPassword')}
            <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" required minLength={8} />
          </label>
          <label>
            {t('labelConfirmNewPassword')}
            <input
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              type="password"
              required
              minLength={8}
            />
          </label>
          <div className="muted">{t('passwordPolicy')}</div>
          {error && <div className="error">{error}</div>}
          {success && <div className="success">Password updated</div>}
          <div className="row">
            <button type="submit">{t('buttonUpdatePassword')}</button>
            <button type="button" className="secondary" onClick={handleLogout}>{t('buttonBackToLogin')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
