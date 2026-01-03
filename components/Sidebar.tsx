import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { getSession } from '../services/auth';
import {
  LayoutDashboard,
  BookOpen,
  School,
  Users,
  GraduationCap,
  DoorOpen,
  BarChart3,
  UserCircle,
  ClipboardCheck,
  Armchair,
  ShieldCheck,
  FileText
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const session = getSession();
  const location = useLocation();

  const baseAdminPath = '/admin';
  const baseStaffPath = '/staff';

  // Define navigation sections with their items and roles
  const navSections = [
    {
      title: 'Main',
      role: ['SuperAdmin', 'Teacher'],
      items: [
        { path: `${baseAdminPath}/dashboard`, label: 'Dashboard', icon: LayoutDashboard, roles: ['SuperAdmin'] },
        { path: `${baseStaffPath}/dashboard`, label: 'Dashboard', icon: LayoutDashboard, roles: ['Teacher'] },
      ],
    },
    {
      title: 'Examination',
      role: ['SuperAdmin'],
      items: [
        { path: `${baseAdminPath}/exams`, label: 'Exams Manager', icon: FileText, roles: ['SuperAdmin'] },
        { path: `${baseAdminPath}/seating`, label: 'Seating Plan', icon: Armchair, roles: ['SuperAdmin'] },
        { path: `${baseAdminPath}/invigilation`, label: 'Invigilation', icon: ShieldCheck, roles: ['SuperAdmin'] },
      ],
    },
    {
      title: 'Faculty Space',
      role: ['Teacher'],
      items: [
        { path: `${baseStaffPath}/duties`, label: 'My Duties', icon: ClipboardCheck, roles: ['Teacher'] },
      ],
    },
    {
      title: 'Administration',
      role: ['SuperAdmin'],
      items: [
        { path: `${baseAdminPath}/students`, label: 'Students', icon: GraduationCap, roles: ['SuperAdmin'] },
        { path: `${baseAdminPath}/teachers`, label: 'Faculty', icon: Users, roles: ['SuperAdmin'] },
        { path: `${baseAdminPath}/rooms`, label: 'Classrooms', icon: DoorOpen, roles: ['SuperAdmin'] },
      ],
    },
    {
      title: 'Insights',
      role: ['SuperAdmin'],
      items: [
        { path: `${baseAdminPath}/reports`, label: 'Analytics', icon: BarChart3, roles: ['SuperAdmin'] },
      ],
    },
    {
      title: 'Account',
      role: ['SuperAdmin', 'Teacher'],
      items: [
        { path: `${baseAdminPath}/profile`, label: 'Profile', icon: UserCircle, roles: ['SuperAdmin'] },
        { path: `${baseStaffPath}/profile`, label: 'Profile', icon: UserCircle, roles: ['Teacher'] },
      ],
    },
  ];

  const userRole = session?.role;

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-sky-950 border-r border-sky-900 flex flex-col shadow-2xl z-50 font-sans">
      {/* Brand Header */}
      <div className="h-24 flex items-center px-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-xl relative overflow-hidden">
        {/* Subtle glow effect behind logo */}
        <div className="absolute -left-4 top-0 w-24 h-24 bg-violet-600/20 blur-3xl pointer-events-none"></div>

        <div className="flex items-center gap-4 relative z-10 transition-transform hover:scale-105 duration-300">
          <div className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.1)] ring-1 ring-white/20">
            <img src="/logo.jpg" alt="VIVA Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-base font-black text-white tracking-tight leading-none">VIVA Institute</h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-1.5 group-hover:text-violet-300 transition-colors">of Technology</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-8 custom-scrollbar">
        {navSections.map((section, index) => (
          (section.role.includes(userRole as any)) && (
            <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
              <div className="flex items-center gap-3 px-3 mb-3">
                <span className="h-px w-4 bg-slate-700/50"></span>
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                  {section.title}
                </h3>
              </div>

              <div className="space-y-[2px]">
                {section.items.map((item) => (
                  (item.roles.includes(userRole as any)) && (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 relative overflow-hidden ${isActive
                          ? 'bg-violet-600/10 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active Border Accent */}
                          {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]"></div>}

                          <item.icon
                            strokeWidth={isActive ? 2.5 : 2}
                            className={`w-[18px] h-[18px] transition-transform duration-300 ${isActive ? 'text-violet-400 scale-110' : 'text-slate-500 group-hover:text-slate-300'
                              }`}
                          />
                          <span className={`text-[13px] font-medium tracking-wide ${isActive ? 'font-bold' : ''}`}>
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  )
                ))}
              </div>
            </div>
          )
        ))}
      </nav>

      {/* Footer / User Info */}
      <div className="p-4 bg-slate-950/30 backdrop-blur-sm border-t border-white/5">
        <div className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 rounded-xl p-3.5 border border-white/5 flex items-center gap-3 group hover:border-violet-500/30 hover:bg-slate-800/60 transition-all duration-300 cursor-pointer shadow-lg">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 p-[2px] shadow-lg shadow-violet-500/20">
            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
              {session?.name ? session.name.charAt(0) : 'U'}
            </div>
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-white truncate group-hover:text-violet-200 transition-colors">{session?.name || 'User'}</p>
            <p className="text-[10px] font-medium text-slate-500 truncate uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {session?.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;