import { Student } from '../types';
import { getAuthHeaders, logout } from './auth';

const API_BASE = '';

const handleResponse = async (res: Response) => {
  if (res.status === 401 || res.status === 403) {
    // Also handle 403 Forbidden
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

export const fetchStudentStatsApi = async (): Promise<any[]> => {
  const res = await fetch(`${API_BASE}/api/students/stats`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const fetchStudentsAllApi = async (): Promise<Student[]> => {
  const res = await fetch(`${API_BASE}/api/students/all`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const fetchPaginatedStudentsApi = async (
  branch: string,
  semester: string,
  page: number,
  searchTerm: string
): Promise<{ students: Student[], totalPages: number, totalRecords: number }> => {
  const params = new URLSearchParams({
    branch,
    semester,
    page: page.toString(),
    limit: '10',
    searchTerm,
  });
  const res = await fetch(`${API_BASE}/api/students?${params.toString()}`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};


export const bulkUpsertStudentsApi = async (students: Student[]) => {
  const res = await fetch(`${API_BASE}/api/students/bulk`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ students }),
  });
  return handleResponse(res);
};

export const clearStudentsApi = async () => {
  const res = await fetch(`${API_BASE}/api/students`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

