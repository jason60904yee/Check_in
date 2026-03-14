import React from 'react';
import { useI18n } from '../i18n.jsx';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <select value={locale} onChange={(e) => setLocale(e.target.value)}>
      <option value="zh-TW">繁體中文</option>
      <option value="en">English</option>
    </select>
  );
}

