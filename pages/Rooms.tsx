import React, { useState, useEffect } from 'react';
import { Room } from '../types';
import { fetchRoomsApi, saveRoomApi, deleteRoomApi } from '../services/rooms';
import Alert from '../components/Alert';
import { Plus, Trash2, Edit2, LayoutGrid, Grid } from 'lucide-react';
import SkeletonLoader from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

const Rooms: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<Partial<Room>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const data = await fetchRoomsApi();
      setRooms(data);
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to load rooms from server.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRoom.roomNumber || !currentRoom.capacity) return;

    const roomToSave: Partial<Room> = {
      ...currentRoom,
      capacity: Number(currentRoom.capacity),
    };

    // If it's a new room, don't send an id.
    if (!roomToSave.id) {
      delete roomToSave.id;
    }

    try {
      setLoading(true);
      await saveRoomApi(roomToSave as Room);
      setMessage({ type: 'success', message: 'Room configuration saved.' });
      setIsEditing(false);
      setCurrentRoom({});
      await loadRooms();
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to save room.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Confirm deletion of this room?')) return;
    try {
      await deleteRoomApi(id);
      await loadRooms();
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to delete room.' });
    }
  };

  const startEdit = (room: Room) => {
    setCurrentRoom(room);
    setIsEditing(true);
  };

  return (
    <div className="page-container space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Room Management</h1>
          <p className="text-slate-400 font-medium mt-1">Configure seating capacity and room availability.</p>
        </div>
        <div>
          <button
            onClick={() => { setIsEditing(true); setCurrentRoom({ isActive: true }); }}
            className="btn-primary shadow-lg shadow-violet-500/20 px-4 h-10"
          >
            <Plus className="w-4 h-4 mr-2" /> Add New Room
          </button>
        </div>
      </div>

      <Alert alert={message} onClose={() => setMessage(null)} />

      {/* Modal Form */}
      {isEditing && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-white/50 shadow-2xl max-w-md w-full transform transition-all scale-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <div className="p-2 bg-violet-100 rounded-lg text-violet-600">
                <Grid className="w-5 h-5" />
              </div>
              {currentRoom.id ? 'Edit Room Configuration' : 'Add New Room'}
            </h3>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Room Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. A-101"
                    className="input-field font-semibold"
                    value={currentRoom.roomNumber || ''}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, roomNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Capacity</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="30"
                    className="input-field font-semibold"
                    value={currentRoom.capacity || ''}
                    onChange={(e) => setCurrentRoom({ ...currentRoom, capacity: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex items-center p-4 bg-white/50 border border-slate-200/60 rounded-xl cursor-pointer hover:bg-white/80 transition-colors">
                <input
                  type="checkbox"
                  id="isActive"
                  className="h-5 w-5 text-violet-600 focus:ring-violet-500 border-gray-300 rounded cursor-pointer"
                  checked={currentRoom.isActive ?? true}
                  onChange={(e) => setCurrentRoom({ ...currentRoom, isActive: e.target.checked })}
                />
                <label htmlFor="isActive" className="ml-3 block text-sm font-medium text-slate-700 cursor-pointer select-none">
                  Active Status <span className="text-xs text-slate-400 font-normal ml-1">(Available for allocation)</span>
                </label>
              </div>

              <div className="flex gap-3 pt-6 border-t border-slate-200/50">
                <button type="submit" className="btn-primary flex-1 h-10" disabled={loading}>
                  {loading ? (
                    <FontAwesomeIcon icon={faSpinner} spin className="w-4 h-4 mr-2" />
                  ) : null}
                  Save Configuration
                </button>
                <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary flex-1 h-10" disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && !rooms.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <SkeletonLoader count={1} height="h-32 rounded-2xl" />
          <SkeletonLoader count={1} height="h-32 rounded-2xl" />
          <SkeletonLoader count={1} height="h-32 rounded-2xl" />
          <SkeletonLoader count={1} height="h-32 rounded-2xl" />
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          title="No Rooms Configured"
          description="Start by adding classrooms or exam halls to the system. You can then assign students and invigilators to these rooms."
          icon={LayoutGrid}
          action={
            <button
              onClick={() => { setIsEditing(true); setCurrentRoom({ isActive: true }); }}
              className="btn-primary mt-4"
            >
              <Plus className="w-4 h-4 mr-2" /> Add New Room
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {rooms.map((room) => (
            <div key={room.id} className="card-base p-6 group hover:-translate-y-1 relative overflow-hidden transition-all duration-300 border border-slate-200/60">
              {/* Background Decoration */}
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                <Grid className="w-24 h-24" />
              </div>

              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 group-hover:bg-violet-600 group-hover:text-white transition-colors duration-300 shadow-sm">
                  <LayoutGrid className="w-5 h-5" />
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border backdrop-blur-sm ${room.isActive
                  ? 'bg-emerald-50/80 text-emerald-700 border-emerald-100'
                  : 'bg-rose-50/80 text-rose-700 border-rose-100'
                  }`}>
                  {room.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mb-6 relative z-10">
                <h3 className="text-xl font-black text-slate-800 mb-1">{room.roomNumber}</h3>
                <p className="text-xs font-semibold text-slate-500">
                  Capacity: <span className="text-slate-800">{room.capacity} Students</span>
                </p>
              </div>

              <div className="flex gap-2 relative z-10 opacity-60 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => startEdit(room)}
                  className="flex-1 py-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200 transition-all shadow-sm"
                >
                  <Edit2 className="w-3 h-3 inline mr-1" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(room.id)}
                  className="px-3 py-1.5 text-xs font-bold text-rose-500 bg-white border border-slate-200 rounded-lg hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all shadow-sm"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Rooms;