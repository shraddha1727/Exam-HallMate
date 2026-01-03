import { Report } from '../types';
import { getSession, logout } from './auth'; // Import logout

const API_BASE = '';

const getHeaders = () => {
  const session = getSession();
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  
  if (session) {
    headers['x-user-id'] = session.id;
    headers['x-user-role'] = session.role;
  }
  
  return headers;
};

const handleResponse = async (res: Response) => {
  if (res.status === 401) {
    logout(); // Clear session
    window.location.href = '/login'; // Redirect to login page
    throw new Error('Unauthorized'); // Stop further processing
  }
  
  if (!res.ok) {
    try {
      const err = await res.json();
      if (err && err.error) {
        throw new Error(err.error);
      }
    } catch (e) {
      // Ignore parsing errors, throw the status text
    }
    throw new Error(res.statusText);
  }
  return res.json();
};

export const fetchReportsApi = async (): Promise<Report[]> => {
  const res = await fetch(`${API_BASE}/api/reports`, {
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const resolveReportApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/reports/${id}/resolve`, {
    method: 'POST',
    headers: getHeaders(),
  });
  return handleResponse(res);
};
