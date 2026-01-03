import React, { useEffect, useState } from 'react';
import { fetchRoomsApi } from '../services/rooms';
import { fetchExamsApi } from '../services/exams';
import { fetchStudentStatsApi } from '../services/students';
import { Users, Grid, BookOpen, Activity, ArrowRight, TrendingUp, Clock, CalendarDays, Download, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    rooms: 0,
    students: 0,
    exams: 0,
    activeCapacity: 0
  });
  const [recentExams, setRecentExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [rooms, exams, studentStats] = await Promise.all([
          fetchRoomsApi(),
          fetchExamsApi(),
          fetchStudentStatsApi(),
        ]);

        const totalStudents = studentStats.reduce((acc, stat) => acc + stat.count, 0);

        setStats({
          rooms: rooms.length,
          students: totalStudents,
          exams: exams.length,
          activeCapacity: rooms.reduce((sum, r) => (r.isActive ? sum + r.capacity : sum), 0)
        });

        // Get upcoming exams (future dates)
        const today = new Date().toISOString().split('T')[0];
        const sorted = [...exams]
          .filter(e => e.examDate >= today)
          .sort((a, b) => a.examDate.localeCompare(b.examDate))
          .slice(0, 5);

        setRecentExams(sorted);
      } catch (err) {
        setStats({ rooms: 0, students: 0, exams: 0, activeCapacity: 0 });
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="card-base p-6 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 hover:shadow-violet-500/10 hover:border-violet-500/20">
      <div className={`absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity transform scale-150 group-hover:scale-125 duration-500`}>
        <Icon className="w-24 h-24 text-slate-900" />
      </div>

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center space-x-3 mb-4">
          <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-white shadow-inner`}>
            <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} strokeWidth={2.5} />
          </div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</h3>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-black text-slate-800 leading-none tracking-tight">{loading ? '...' : value}</span>
          {trend && (
            <span className="text-[10px] font-bold text-emerald-600 flex items-center bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              <TrendingUp className="w-3 h-3 mr-1" />
              {trend}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-container space-y-8 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-sm mb-1">Executive Dashboard</h1>
          <p className="text-slate-400 font-medium text-lg">Real-time academic management overview.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary text-xs shadow-lg shadow-black/5 h-10">
            <Download className="w-4 h-4" /> Export Report
          </button>
          <Link to="/admin/exams" className="btn-primary text-xs shadow-lg shadow-violet-900/20 h-10">
            <Plus className="w-4 h-4" /> New Exam
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={stats.students} icon={Users} color="bg-sky-500" trend="+12%" />
        <StatCard title="Active Rooms" value={stats.rooms} icon={Grid} color="bg-blue-500" />
        <StatCard title="Upcoming Exams" value={stats.exams} icon={BookOpen} color="bg-amber-500" trend="Next 7 Days" />
        <StatCard title="Seat Capacity" value={stats.activeCapacity} icon={Activity} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
        {/* Recent Schedule Table */}
        <div className="lg:col-span-2 card-base flex flex-col h-[500px] shadow-sm hover:shadow-md border border-slate-200">
          <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-sky-100 rounded-lg text-sky-600">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Upcoming Schedule</h2>
                <p className="text-xs text-slate-500 font-medium">Next scheduled examinations</p>
              </div>
            </div>
            <Link to="/admin/exams" className="btn-secondary !text-xs !py-2 !px-4 hover:border-sky-200 hover:text-sky-700">
              View All Exams <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </div>

          <div className="overflow-auto flex-1 custom-scrollbar p-0 bg-white">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-slate-50 sticky top-0 z-10">
                <tr className="text-slate-500 border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider">Subject Code</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider">Subject Name</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-right">Candidates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={4} className="p-8 text-center text-slate-400">Loading schedule...</td></tr>
                ) : recentExams.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <EmptyState
                        title="No Upcoming Exams"
                        description="There are no exams scheduled for the upcoming days."
                        icon={CalendarDays}
                      />
                    </td>
                  </tr>
                ) : (
                  recentExams.map((exam, idx) => (
                    <tr key={idx} className="group hover:bg-sky-50/50 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-1 rounded border border-sky-100">
                          {exam.subjectCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-700 group-hover:text-sky-700 transition-colors">
                        {exam.subjectName}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700 text-xs flex items-center">
                            <CalendarDays className="w-3 h-3 mr-1.5 text-slate-400" /> {exam.examDate}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500 flex items-center mt-1">
                            <Clock className="w-3 h-3 mr-1.5" /> {exam.startTime} - {exam.endTime}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1 flex-wrap">
                          {exam.branch.slice(0, 3).map((b: string) => (
                            <span key={b} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600 shadow-sm">
                              {b}
                            </span>
                          ))}
                          {exam.branch.length > 3 && (
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[9px] font-bold text-slate-500">+{exam.branch.length - 3}</span>
                          )}
                          <span className="bg-sky-50 border border-sky-100 px-2 py-0.5 rounded text-[10px] font-bold text-sky-700 ml-1">
                            Sem {exam.semester}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Links / Info */}
        <div className="flex flex-col gap-6">
          <div className="card-base p-8 bg-gradient-to-br from-sky-700 to-blue-900 text-white !border-transparent relative overflow-hidden shadow-xl shadow-sky-900/20 group">
            <div className="absolute -top-10 -right-10 p-8 opacity-10 group-hover:opacity-20 transition-opacity duration-700">
              <Activity className="w-64 h-64 text-white rotate-12" />
            </div>

            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Quick Actions</h3>
              <p className="text-sky-100 text-sm mb-8 leading-relaxed font-medium">Streamline your administrative tasks with instant access to core modules.</p>

              <div className="space-y-3">
                <Link to="/admin/students" className="flex items-center p-3 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-md transition-all border border-white/10 hover:border-white/30 group/link">
                  <div className="p-2 bg-sky-400/20 rounded-lg mr-3">
                    <Users className="w-5 h-5 text-sky-200" />
                  </div>
                  <span className="text-sm font-bold tracking-wide">Manage Students</span>
                  <ArrowRight className="w-4 h-4 ml-auto opacity-50 group-hover/link:opacity-100 transition-all -translate-x-2 group-hover/link:translate-x-0" />
                </Link>
                <Link to="/admin/rooms" className="flex items-center p-3 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-md transition-all border border-white/10 hover:border-white/30 group/link">
                  <div className="p-2 bg-emerald-400/20 rounded-lg mr-3">
                    <Grid className="w-5 h-5 text-emerald-200" />
                  </div>
                  <span className="text-sm font-bold tracking-wide">Configure Rooms</span>
                  <ArrowRight className="w-4 h-4 ml-auto opacity-50 group-hover/link:opacity-100 transition-all -translate-x-2 group-hover/link:translate-x-0" />
                </Link>
                <Link to="/admin/invigilation" className="flex items-center p-3 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-md transition-all border border-white/10 hover:border-white/30 group/link">
                  <div className="p-2 bg-amber-400/20 rounded-lg mr-3">
                    <Activity className="w-5 h-5 text-amber-200" />
                  </div>
                  <span className="text-sm font-bold tracking-wide">Assign Duties</span>
                  <ArrowRight className="w-4 h-4 ml-auto opacity-50 group-hover/link:opacity-100 transition-all -translate-x-2 group-hover/link:translate-x-0" />
                </Link>
              </div>
            </div>
          </div>

          <div className="card-base p-6 flex-1 flex flex-col justify-center border border-slate-200/60 shadow-lg">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">System Status</h3>
            <div className="space-y-5">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 transition-transform group-hover:scale-110">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700">Database Cluster</p>
                    <p className="text-[10px] text-slate-400 font-mono">v4.4.1 (Stable)</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                  <span className="text-[10px] font-bold text-emerald-600">99.9% Uptime</span>
                </div>
              </div>

              <div className="w-full bg-slate-50 h-px"></div>

              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 transition-transform group-hover:scale-110">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-700">API Services</p>
                    <p className="text-[10px] text-slate-400 font-mono">REST / GraphQL</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                  <span className="text-[10px] font-bold text-emerald-600">Operational</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;