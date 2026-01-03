import { Exam } from '../types';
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

export const fetchExamsApi = async (): Promise<Exam[]> => {
  const res = await fetch(`${API_BASE}/api/exams`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const saveExamApi = async (exam: Partial<Exam>) => {
  const res = await fetch(`${API_BASE}/api/exams`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(exam),
  });
  return handleResponse(res);
};

export const bulkUpsertExamsApi = async (exams: Exam[]) => {
  const res = await fetch(`${API_BASE}/api/exams/bulk`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ exams }),
  });
  return handleResponse(res);
};


export const deleteExamApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/exams/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};
