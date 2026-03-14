import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useI18n } from '../i18n.jsx';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setUser, setRequiresPasswordChange } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setUser(data.user);
      setRequiresPasswordChange(Boolean(data.requiresPasswordChange));
      navigate(data.requiresPasswordChange ? '/change-password' : '/');
    } catch (err) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div className="login">
      <div className="card">
        <h1>{t('loginTitle')}</h1>
        <p className="muted">{t('loginSubtitle')}</p>
        <form onSubmit={handleSubmit} className="form">
          <label>
            {t('labelEmail')}
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          </label>
          <label>
            {t('labelPassword')}
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit">{t('buttonLogin')}</button>
        </form>
      </div>
    </div>
  );
}
