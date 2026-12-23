const getApiBaseUrl = () => {
  const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
  return rawApiUrl ? rawApiUrl.replace(/\/+$/, '') : 'http://localhost:5000/api';
};

export const getBackendOrigin = () => getApiBaseUrl().replace(/\/api$/i, '');

export const resolveMediaUrl = (url = '') => {
  const input = String(url || '').trim();
  if (!input) return '';
  if (/^(https?:|blob:|data:)/i.test(input)) return input;
  if (input.startsWith('/uploads/')) {
    return `${getBackendOrigin()}${input}`;
  }
  if (input.startsWith('/')) {
    return `${getBackendOrigin()}${input}`;
  }
  return input;
};
