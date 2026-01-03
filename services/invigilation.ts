import { Invigilation } from '../types';
import { getAuthHeaders, logout } from './auth';

const API_BASE = '';

const handleResponse = async (res: Response) => {
  if (res.status === 401 || res.status === 403) {
    logout();
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    try {
      const err = await res.json();
      if (err && err.error) {
        throw new Error(err.error);
      }
    } catch (e) {
      // Ignore parsing errors
    }
    throw new Error(res.statusText);
  }
  return res.json();
};

export const fetchInvigilationsApi = async (): Promise<Invigilation[]> => {
  const res = await fetch(`${API_BASE}/api/invigilations`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const assignInvigilatorApi = async (invigilation: Invigilation) => {
  const res = await fetch(`${API_BASE}/api/invigilations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(invigilation),
  });
  return handleResponse(res);
};

export const bulkSaveInvigilationsApi = async (assignments: Invigilation[]) => {
  const res = await fetch(`${API_BASE}/api/invigilations/bulk`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ assignments }),
  });
  return handleResponse(res);
};

export const clearInvigilationsApi = async () => {
  const res = await fetch(`${API_BASE}/api/invigilations`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};