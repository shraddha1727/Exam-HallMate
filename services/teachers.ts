import { Teacher } from '../types';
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

export const fetchTeachersApi = async (): Promise<Teacher[]> => {
  const res = await fetch(`${API_BASE}/api/teachers`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const saveTeacherApi = async (teacher: Partial<Teacher>) => {
  const res = await fetch(`${API_BASE}/api/teachers`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(teacher),
  });
  return handleResponse(res);
};

export const deleteTeacherApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/teachers/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};
