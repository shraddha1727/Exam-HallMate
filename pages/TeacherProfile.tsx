import React, { useEffect, useState } from 'react';
import { fetchTeachersApi } from '../services/teachers';
import { getCurrentUser } from '../services/auth';
import { Teacher } from '../types';
import { User, Mail, Phone, Briefcase, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TeacherProfile: React.FC = () => {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userId = getCurrentUser();
        const teachers = await fetchTeachersApi();
        const t = teachers.find(tech => tech.id === userId);
        setTeacher(t || null);
      } catch (error) {
        console.error("Failed to load profile:", error);
      }
    };
    loadProfile();
  }, []);

  const handleLogout = () => {
    // In a real app, clear tokens. Here just redirect to dashboard/login
    navigate('/');
  };

  if (!teacher) return (
    <div className="flex justify-center items-center h-screen text-slate-500 font-medium animate-pulse">
      Loading profile information...
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8 page-container">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">My Profile</h1>
          <p className="text-slate-400 mt-1">Manage your account and view role details.</p>
        </div>
        <span className="px-3 py-1 bg-violet-100 text-violet-700 rounded-full text-xs font-bold border border-violet-200 uppercase tracking-widest">
          Faculty Access
        </span>
      </div>

      <div className="card-base bg-white/80 backdrop-blur-xl border-slate-200 overflow-hidden shadow-2xl relative">
        {/* Decorative Header Background */}
        <div className="h-48 bg-gradient-to-r from-violet-600 to-indigo-600 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500 opacity-20 rounded-full -ml-10 -mb-10 blur-xl"></div>
        </div>

        <div className="relative px-8 pb-8">
          <div className="relative -mt-20 mb-6 flex flex-col items-center">
            <div className="w-40 h-40 bg-white p-1.5 rounded-full shadow-xl">
              <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-slate-400 overflow-hidden relative group">
                <User className="w-20 h-20 group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            <h2 className="text-3xl font-black text-slate-800 mt-4">{teacher.name}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="font-mono text-sm font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{teacher.id}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center transition-all hover:bg-white hover:shadow-lg hover:-translate-y-1 duration-300">
              <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-600 mb-3">
                <Briefcase className="w-5 h-5" />
              </div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Department</p>
              <p className="text-slate-800 font-bold text-lg">{teacher.department}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center transition-all hover:bg-white hover:shadow-lg hover:-translate-y-1 duration-300">
              <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-600 mb-3">
                <Mail className="w-5 h-5" />
              </div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Email</p>
              <p className="text-slate-800 font-bold text-sm break-all">{teacher.email}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center transition-all hover:bg-white hover:shadow-lg hover:-translate-y-1 duration-300">
              <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 mb-3">
                <Phone className="w-5 h-5" />
              </div>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Phone</p>
              <p className="text-slate-800 font-bold text-lg">{teacher.phone || 'N/A'}</p>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-100 flex justify-center">
            <button
              onClick={handleLogout}
              className="group relative px-8 py-3 rounded-xl bg-rose-50 text-rose-600 font-bold hover:bg-rose-600 hover:text-white transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10 flex items-center">
                <LogOut className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform" />
                Sign Out Securely
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;
