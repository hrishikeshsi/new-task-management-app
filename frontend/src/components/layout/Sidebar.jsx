import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, CheckSquare, UserCircle2, LogOut, PlusSquare, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Tasks', to: '/tasks', icon: CheckSquare },
  { label: 'Profile', to: '/profile', icon: UserCircle2 },
];

const adminItems = [
  { label: 'Create task', to: '/tasks/create', icon: PlusSquare },
  { label: 'Team', to: '/users', icon: Users },
];

const Sidebar = ({ open = false, onNavigate }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Backend does not expose logout, so we silently clear local auth.
    }
    logout();
    navigate('/login');
    toast.success('Signed out');
  };

  const linkClass = ({ isActive }) =>
    [
      'group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
      isActive
        ? 'bg-brand-500/15 text-brand-200 ring-1 ring-brand-500/20'
        : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100',
    ].join(' ');

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800/90 bg-slate-950/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
    >
      <div className="border-b border-slate-800/80 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/25">
            <CheckSquare size={18} className="text-brand-300" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">Team Task Manager</p>
            <p className="text-xs text-slate-500">Simple, focused delivery</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
        <div className="space-y-1">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onNavigate} className={linkClass}>
              {({ isActive }) => (
                <>
                  <Icon size={17} className={isActive ? 'text-brand-200' : 'text-slate-500'} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {user?.role === 'ADMIN' && (
          <div>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-slate-600">
              Admin tools
            </p>
            <div className="space-y-1">
              {adminItems.map(({ label, to, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={onNavigate} className={linkClass}>
                  {({ isActive }) => (
                    <>
                      <Icon size={17} className={isActive ? 'text-brand-200' : 'text-slate-500'} />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500/15 text-sm font-semibold text-brand-200 ring-1 ring-brand-500/20">
              {user?.name?.slice(0, 1)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.name || 'User'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-ghost mt-4 w-full justify-start">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
