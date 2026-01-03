import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { login } from '../services/auth';
import { registerApi } from '../services/users';
import { ArrowRight, Loader2, ChevronLeft, ShieldCheck } from 'lucide-react';

type ViewState = 'LOGIN' | 'REGISTER';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const VIVA_LOGO_URL = "/logo.jpg";

  const [activeTab, setActiveTab] = useState<'Admin' | 'Staff'>('Admin');
  const [view, setView] = useState<ViewState>('LOGIN');

  useEffect(() => {
    if (location.state && location.state.role) {
      setActiveTab(location.state.role);
    }
  }, [location]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    id: '',
    department: '',
    password: '',
    confirmPassword: '',
    currentPassword: '',
    newPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate network delay
    setTimeout(async () => {
      try {
        const result = await login(formData.email, formData.password);

        if (result.success && result.user) {
          if (activeTab === 'Admin' && result.user.role !== 'SuperAdmin') {
            setError('Access Denied. Account does not have Admin privileges.');
            setLoading(false);
            return;
          }

          if (activeTab === 'Staff' && result.user.role !== 'Teacher') {
            setError('Invalid Portal. Please use the Admin Login.');
            setLoading(false);
            return;
          }

          if (result.user.role === 'SuperAdmin') {
            navigate('/admin/dashboard');
          } else {
            navigate('/staff/dashboard');
          }
        } else {
          setError(result.error || 'Login failed');
          setLoading(false);
        }
      } catch (error) {
        setError('Login failed. Server may be down.');
        setLoading(false);
      }
    }, 800);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);

    try {
      await registerApi(formData, activeTab);
      setSuccessMsg(activeTab === 'Staff' ? "Teacher account created. Please login." : "Admin account created. Please login.");
      setView('LOGIN');
      setFormData({ ...formData, password: '' });
    } catch (error: any) {
      setError(error.message || "Registration failed");
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex bg-slate-50 font-sans text-slate-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/20 blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/20 blur-[100px] animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Left Panel - University Branding */}
      <div className="hidden lg:flex w-5/12 ml-6 my-6 rounded-[2.5rem] bg-sky-950 flex-col justify-between p-20 text-white relative overflow-hidden shadow-2xl z-10 transition-all duration-500 hover:shadow-sky-900/40">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-900 to-slate-900 pointer-events-none"></div>
        {/* Abstract Shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-white/5 blur-[80px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-sky-500/10 blur-[80px]"></div>

        {/* Top Branding */}
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center gap-2 mb-10 px-5 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur-md shadow-inner">
            <ShieldCheck className="w-4 h-4 text-sky-200" />
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-sky-50">Official Faculty Portal</span>
          </div>
          <h1 className="text-5xl font-black mb-6 leading-none tracking-tight drop-shadow-lg text-white">
            VIVA Institute<br />of Technology
          </h1>
          <p className="text-xl text-sky-200/80 font-light tracking-wide">
            Advanced Examination Management
          </p>
        </div>

        {/* Logo Section */}
        <div className="relative z-10 flex justify-center items-center my-10">
          <div className="relative group perspective-1000">
            <div className="absolute inset-0 bg-sky-500/20 blur-[60px] group-hover:bg-sky-500/30 transition-all duration-700"></div>
            <div className="w-56 h-56 bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 p-2 shadow-2xl transform group-hover:rotate-3 transition-transform duration-500 ease-out">
              <div className="w-full h-full bg-white rounded-[2rem] flex items-center justify-center p-6 shadow-inner relative overflow-hidden">
                <img
                  src={VIVA_LOGO_URL}
                  alt="VIVA Institute Logo"
                  className="w-full h-full object-contain relative z-10 drop-shadow-md"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-center space-y-4">
          <div className="h-px w-32 bg-white/20 mx-auto"></div>
          <div className="space-y-1">
            <p className="text-xs text-sky-200/80 font-medium tracking-wide">© 2025 Department of Computer Engineering</p>
            <p className="text-[10px] text-sky-300/40 font-mono">Secure Access v2.5.0 • SSL Encrypted</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-7/12 flex flex-col justify-center items-center p-8 z-10">
        <div className="w-full max-w-md backdrop-blur-xl bg-white/80 p-1 rounded-3xl shadow-2xl shadow-indigo-500/20 border border-white/40">
          <div className="bg-white/60 backdrop-blur-md rounded-[20px] p-8 border border-white/50">
            <button onClick={() => navigate('/')} className="flex items-center text-xs font-bold text-slate-400 hover:text-violet-600 mb-8 transition-colors uppercase tracking-wide group">
              <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" /> Back to Home
            </button>

            <div className="">
              {/* White Background for Logo */}
              <div className="mb-8">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">
                  {view === 'LOGIN' ? (activeTab === 'Admin' ? 'Admin Access' : 'Faculty Access') :
                    'Join the Team'}
                </h2>
                <p className="text-slate-500 mt-2 text-sm font-medium">
                  {view === 'LOGIN' ? 'Enter your authorized credentials.' : 'Create your secure faculty account.'}
                </p>
              </div>

              {view === 'LOGIN' && (
                <div className="flex bg-slate-100/50 p-1.5 rounded-xl mb-8 border border-slate-200/60 relative">
                  <button
                    onClick={() => setActiveTab('Admin')}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 relative z-10 ${activeTab === 'Admin' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Administrator
                  </button>
                  <button
                    onClick={() => setActiveTab('Staff')}
                    className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 relative z-10 ${activeTab === 'Staff' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Faculty Member
                  </button>
                </div>
              )}

              {error && <div className="mb-6 p-4 bg-rose-50/80 backdrop-blur-sm border border-rose-200 text-rose-600 text-xs font-bold rounded-xl flex items-center animate-fade-in"><ShieldCheck className="w-4 h-4 mr-2" /> {error}</div>}
              {successMsg && <div className="mb-6 p-4 bg-emerald-50/80 backdrop-blur-sm border border-emerald-200 text-emerald-600 text-xs font-bold rounded-xl flex items-center animate-fade-in"><ShieldCheck className="w-4 h-4 mr-2" /> {successMsg}</div>}

              <form onSubmit={view === 'LOGIN' ? handleLogin : handleRegister} className="space-y-5">
                {view === 'REGISTER' && (
                  <>
                    <div className="mb-2 p-3 bg-blue-50/50 text-blue-700 text-xs rounded-xl border border-blue-100 font-bold tracking-wide">
                      {activeTab === 'Staff' ? 'FACULTY REGISTRATION' : 'ADMIN REGISTRATION'}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 ml-1">{activeTab === 'Staff' ? 'Staff ID' : 'Admin ID'}</label>
                        <input required type="text" name="id" value={formData.id} onChange={handleInputChange} className="input-field" placeholder={activeTab === 'Staff' ? 'T-001' : 'Admin-01'} />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 ml-1">Department</label>
                        <input required type="text" name="department" value={formData.department} onChange={handleInputChange} className="input-field" placeholder="CO" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 ml-1">Full Name</label>
                      <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="input-field" placeholder="Dr. Firstname Lastname" />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 ml-1">Email Identifier</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="input-field" placeholder="username@viva.edu" />
                </div>

                {view !== 'REGISTER' && (
                  <div>
                    <div className="flex justify-between mb-1.5 ml-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase">Secure Password</label>
                    </div>
                    <input required type="password" name="password" value={formData.password} onChange={handleInputChange} className="input-field" placeholder="••••••••" />
                  </div>
                )}

                {view === 'REGISTER' && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5 ml-1">Confirm Password</label>
                    <input required type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} className="input-field" placeholder="••••••••" />
                  </div>
                )}

                <button type="submit" disabled={loading} className="w-full btn-primary mt-8 shadow-xl shadow-violet-500/20 hover:shadow-violet-500/40 transform hover:-translate-y-0.5 transition-all">
                  {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                    <>
                      {view === 'LOGIN' ? 'Authenticate Access' : 'Create Secure ID'}
                      {view === 'LOGIN' && <ArrowRight className="w-4 h-4 ml-2" />}
                    </>
                  )}
                </button>
              </form>

              {view === 'LOGIN' && (
                <div className="mt-8 text-center pt-6 border-t border-slate-200/50">
                  <p className="text-xs text-slate-500 font-medium">
                    New Faculty Member? <button onClick={() => setView('REGISTER')} className="text-violet-600 font-bold hover:text-violet-800 transition-colors">Activate Account</button>
                  </p>
                </div>
              )}

              {view === 'REGISTER' && (
                <div className="mt-8 text-center pt-6 border-t border-slate-200/50">
                  <button onClick={() => setView('LOGIN')} className="text-xs text-slate-400 font-bold hover:text-slate-600 transition-colors uppercase tracking-wide">Return to Login</button>
                </div>
              )}

            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-slate-400/50 font-mono">Protected by 256-bit SSL Encryption. Unauthorized access is prohibited.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
