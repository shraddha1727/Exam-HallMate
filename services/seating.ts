import { SeatingResult } from '../types';
import { getAuthHeaders } from './auth';

const API_BASE = '';

const handleResponse = async (res: Response) => {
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

export const fetchSeatingApi = async (examId: string): Promise<SeatingResult> => {
  const res = await fetch(`${API_BASE}/api/seating/${examId}`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const saveSeatingApi = async (seating: SeatingResult) => {
  const res = await fetch(`${API_BASE}/api/seating`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(seating),
  });
  return handleResponse(res);
};
