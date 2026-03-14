import crypto from 'crypto';

export const PASSWORD_POLICY = {
  minLength: 8,
  maxLength: 64,
  requireLetter: true,
  requireNumber: true,
  message: '密碼需 8-64 字元，且包含至少 1 個英文字母與 1 個數字。'
};

export function generateTemporaryPassword() {
  return crypto.randomBytes(9).toString('base64url');
}

export function isPasswordValid(value) {
  if (typeof value !== 'string') return false;
  if (value.length < PASSWORD_POLICY.minLength || value.length > PASSWORD_POLICY.maxLength) {
    return false;
  }
  if (PASSWORD_POLICY.requireLetter && !/[A-Za-z]/.test(value)) {
    return false;
  }
  if (PASSWORD_POLICY.requireNumber && !/\d/.test(value)) {
    return false;
  }
  return true;
}
