import { getSession, logout } from './auth';

const API_BASE = '';

const handleResponse = async (res: Response) => {
  if (res.status === 401) {
    logout();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const text = await res.text();
    try {
      const err = JSON.parse(text);
      if (err && err.error) {
        throw new Error(err.error);
      }
    } catch (e) {
      // Ignore parsing errors
    }
    throw new Error(text || res.statusText);
  }
  return res.json();
};

export const registerApi = async (data: any, role: 'Admin' | 'Staff') => {
  // Note: /api/auth/register is currently open/public for setup
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, role }),
  });
  return handleResponse(res);
};
