import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { getSession, logout } from '../services/auth';
import { UserCircle, LogOut, Settings, ChevronRight, Activity } from 'lucide-react';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const session = getSession();
  const userName = session?.email || 'Guest';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const generateBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter(x => x);
    let breadcrumbs: { label: string; path: string }[] = [];
    let currentPath = '';

    pathnames.forEach((value, index) => {
      currentPath += `/${value}`;
      let label = value.charAt(0).toUpperCase() + value.slice(1);

      switch (value.toLowerCase()) {
        case 'admin': label = 'Admin Portal'; break;
        case 'staff': label = 'Faculty Portal'; break;
        case 'dashboard': label = 'Dashboard'; break;
        case 'duties': label = 'My Duties'; break;
        case 'rooms': label = 'Resource Management'; break;
        case 'students': label = 'Student Records'; break;
        case 'exams': label = 'Exam Schedule'; break;
        case 'seating': label = 'Seating Plan'; break;
        case 'teachers': label = 'Faculty Directory'; break;
        case 'invigilation': label = 'Duty Allocation'; break;
        case 'profile': label = 'My Profile'; break;
        case 'reports': label = 'System Reports'; break;
      }
      breadcrumbs.push({ label, path: currentPath });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();
  const pageTitle = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].label : 'Dashboard';

  return (
    <header className="h-20 flex items-center justify-between px-8 sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all duration-300">
      {/* Page Title & Breadcrumbs */}
      <div className="flex flex-col justify-center">
        <nav aria-label="breadcrumb" className="mb-1">
          <ol className="flex items-center space-x-2">
            {breadcrumbs.map((crumb, index) => (
              <li key={crumb.path} className="flex items-center">
                {index > 0 && <ChevronRight className="w-3 h-3 text-slate-400 mx-2" />}
                {index === breadcrumbs.length - 1 ? (
                  <span className="text-[10px] font-bold text-sky-700 uppercase tracking-widest" aria-current="page">
                    {crumb.label}
                  </span>
                ) : (
                  <Link to={crumb.path} className="text-[10px] font-bold text-slate-500 hover:text-sky-600 uppercase tracking-widest transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-tight drop-shadow-sm">{pageTitle}</h1>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        {/* Status Indicator */}
        <div className="hidden md:flex items-center px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-100">
          <div className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide">System Active</span>
        </div>

        <div className="h-8 w-px bg-slate-200 mx-2"></div>

        <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="Notifications">
          <Activity className="w-5 h-5" />
        </button>

        <button className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all" title="Settings">
          <Settings className="w-5 h-5" />
        </button>

        <div className="relative group ml-2">
          <button className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all">
            <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              {session?.name?.charAt(0) || 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-slate-700 leading-none">{session?.name || 'User'}</p>
              <p className="text-[10px] font-medium text-slate-500 mt-1">{session?.role}</p>
            </div>
          </button>

          {/* Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-56 bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right scale-95 group-hover:scale-100">
            <div className="px-4 py-3 border-b border-white/5">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Signed in as</p>
              <p className="text-xs font-bold text-white truncate mt-1">{session?.email}</p>
            </div>
            <div className="p-1">
              <Link to={session?.role === 'SuperAdmin' ? '/admin/profile' : '/staff/profile'} className="flex items-center px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white rounded-lg transition-colors group/item">
                <Settings className="mr-3 w-4 h-4 text-slate-500 group-hover/item:text-cyan-400 transition-colors" />
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center w-full text-left px-3 py-2 text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-lg transition-colors group/item mt-1"
              >
                <LogOut className="mr-3 w-4 h-4 text-rose-500/70 group-hover/item:text-rose-400 transition-colors" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;