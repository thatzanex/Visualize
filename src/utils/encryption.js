import CryptoJS from 'crypto-js';

/**
 * Basic encryption/decryption for sensitive data like API keys.
 * Note: In a real production app, the salt/secret should be managed securely.
 * For this MVP, we use a static salt but recommend environment variables.
 */
const SECRET_KEY = import.meta.env.VITE_APP_SECRET || 'visualize-default-secret';

export const encryptData = (data) => {
  return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
};

export const decryptData = (ciphertext) => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

export const storeKeySecurely = (keyName, keyValue) => {
  const encrypted = encryptData(keyValue);
  localStorage.setItem(keyName, encrypted);
};

export const getSecureKey = (keyName) => {
  const encrypted = localStorage.getItem(keyName);
  if (!encrypted) return null;
  return decryptData(encrypted);
};
