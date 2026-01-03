import React, { useState, useEffect, useCallback } from 'react';
import { Teacher } from '../types';
import Alert from '../components/Alert';
import { Plus, Trash2, Mail, Phone, Edit, User, UserCheck } from 'lucide-react';
import { fetchTeachersApi, saveTeacherApi, deleteTeacherApi } from '../services/teachers';
import SkeletonLoader from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

// The Teacher type from the backend will have _id
interface TeacherFromDB extends Teacher {
  _id: string;
}

const Teachers: React.FC = () => {
  const [teachers, setTeachers] = useState<TeacherFromDB[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherFromDB | null>(null);
  const [loading, setLoading] = useState(true);

  // Use a more specific type for the form, matching the backend model
  const [form, setForm] = useState({
    id: '',
    name: '',
    email: '',
    department: '',
    phone: '',
    password: '',
  });
  const [msg, setMsg] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const fetchTeachers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchTeachersApi();
      setTeachers(data as TeacherFromDB[]);
    } catch (error) {
      setMsg({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name && form.email) {
      try {
        // Create a mutable copy of the form data to send to the API
        const teacherData: any = { ...form };

        if (!editingTeacher) {
          // If we are not editing, remove the id from the object
          // So that the backend can generate a new one
          delete teacherData.id;
        }

        await saveTeacherApi(teacherData);
        await fetchTeachers(); // Refetch to update list
        setShowForm(false);
        setEditingTeacher(null);
        setForm({ id: '', name: '', email: '', department: '', phone: '', password: '' });
        setMsg({ type: 'success', message: 'Teacher saved successfully' });
      } catch (error) {
        setMsg({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
      }
    } else {
      setMsg({ type: 'error', message: 'Name and Email are required fields.' });
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this teacher?')) {
      try {
        await deleteTeacherApi(id);
        await fetchTeachers(); // Refetch to update list
        setMsg({ type: 'success', message: 'Teacher deleted successfully' });
      } catch (error) {
        setMsg({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
      }
    }
  };

  const handleEdit = (teacher: TeacherFromDB) => {
    setEditingTeacher(teacher);
    setForm({
      id: teacher.id,
      name: teacher.name,
      email: teacher.email,
      department: teacher.department,
      phone: teacher.phone || '',
      password: ''
    });
    setShowForm(true);
  }

  const handleAdd = () => {
    setEditingTeacher(null);
    setForm({
      id: '',
      name: '',
      email: '',
      department: '',
      phone: '',
      password: ''
    });
    setShowForm(true);
  }

  return (
    <div className="page-container space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Faculty Management</h1>
          <p className="text-slate-400 font-medium mt-1">Manage faculty profiles and access permissions.</p>
        </div>
        <div>
          <button
            onClick={handleAdd}
            className="btn-primary shadow-lg shadow-violet-500/20 h-10 px-4"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Faculty Member
          </button>
        </div>
      </div>

      <Alert alert={msg} onClose={() => setMsg(null)} />

      {showForm && (
        <div className="card-base p-8 border-violet-100 bg-white/80 backdrop-blur-xl animate-fade-in-down shadow-xl relative overflow-hidden ring-1 ring-violet-200 mb-8">
          {/* Background Decoration */}
          <div className="absolute -top-10 -right-10 opacity-5">
            <User className="w-48 h-48" />
          </div>

          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center relative z-10">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 mr-2">
              {editingTeacher ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            {editingTeacher ? 'Edit Faculty Profile' : 'Add New Faculty Member'}
          </h2>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
              <input required type="text" className="input-field font-semibold" placeholder="Dr. Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Email Identifier</label>
              <input required type="email" className="input-field font-semibold" placeholder="email@viva.edu" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Secure Password</label>
              <input type="password" className="input-field font-semibold" placeholder="Enter only to update" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Department</label>
              <input required type="text" className="input-field font-semibold" placeholder="CO" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Phone Number</label>
              <input type="text" className="input-field font-semibold" placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="md:col-span-2 flex items-end gap-3">
              <button type="submit" className="btn-primary w-full h-[45px]">
                {loading ? <FontAwesomeIcon icon={faSpinner} spin className="mr-2" /> : null}
                Save Profile
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary w-full h-[45px]">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading && !teachers.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="card-base p-6 h-48">
              <SkeletonLoader count={1} height="h-12" width="w-12" rounded="rounded-xl mb-4" />
              <SkeletonLoader count={1} height="h-6" width="w-3/4" className="mb-2" />
              <SkeletonLoader count={1} height="h-3" width="w-1/2" className="mb-4" />
              <SkeletonLoader count={2} height="h-3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="No Faculty Members"
                description="Start by adding faculty members to the system. They can then be assigned to departments and exam duties."
                icon={UserCheck}
                action={
                  <button
                    onClick={handleAdd}
                    className="btn-primary mt-4"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add Faculty Member
                  </button>
                }
              />
            </div>
          ) : (
            teachers.map(t => (
              <div key={t._id} className="card-base p-6 relative group overflow-hidden border hover:border-violet-200 transition-all duration-300">
                <div className="absolute top-0 right-0 p-16 bg-gradient-to-bl from-slate-100 to-transparent opacity-50 rounded-bl-full -mr-8 -mt-8 transition-all group-hover:scale-110"></div>

                <div className="absolute top-4 right-4 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 translate-x-2 group-hover:translate-x-0 duration-300">
                  <button onClick={() => handleEdit(t)} className="text-slate-400 hover:text-white hover:bg-violet-500 p-2 rounded-lg transition-all shadow-sm border border-transparent hover:border-violet-600" title="Edit"><Edit className="w-3 h-3" /></button>
                  <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-white hover:bg-rose-500 p-2 rounded-lg transition-all shadow-sm border border-transparent hover:border-rose-600" title="Delete"><Trash2 className="w-3 h-3" /></button>
                </div>

                <div className="flex items-center mb-6 relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-black text-lg mr-4 shadow-lg shadow-indigo-500/30">
                    {t.department ? t.department.substring(0, 2).toUpperCase() : 'FA'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-indigo-700 transition-colors">{t.name}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-1 border border-slate-200">{t.id}</p>
                  </div>
                </div>

                <div className="space-y-3 relative z-10">
                  <div className="flex items-center p-2 bg-slate-50/50 rounded-lg border border-slate-100/50 group-hover:bg-white group-hover:shadow-sm transition-all">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 mr-3 shadow-sm border border-slate-100">
                      <Mail className="w-3 h-3" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Email</p>
                      <p className="text-xs font-semibold text-slate-700 truncate">{t.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center p-2 bg-slate-50/50 rounded-lg border border-slate-100/50 group-hover:bg-white group-hover:shadow-sm transition-all">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-400 mr-3 shadow-sm border border-slate-100">
                      <Phone className="w-3 h-3" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Contact</p>
                      <p className="text-xs font-semibold text-slate-700">{t.phone || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Teachers;