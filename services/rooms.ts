import { Room } from '../types';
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

export const fetchRoomsApi = async (): Promise<Room[]> => {
  const res = await fetch(`${API_BASE}/api/rooms`, {
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

export const saveRoomApi = async (room: Room) => {
  const res = await fetch(`${API_BASE}/api/rooms`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(room),
  });
  return handleResponse(res);
};

export const deleteRoomApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/api/rooms/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  });
  return handleResponse(res);
};

