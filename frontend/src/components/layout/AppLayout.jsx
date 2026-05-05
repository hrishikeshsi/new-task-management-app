import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Bell, ChevronRight } from 'lucide-react';
import Sidebar from './Sidebar.jsx';
import useAuthStore from '../../store/authStore.js';

const getTitle = (pathname) => {
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname === '/projects') return 'Projects';
  if (pathname.startsWith('/projects/')) return 'Project details';
  if (pathname === '/tasks') return 'Tasks';
  if (pathname === '/tasks/create') return 'Create task';
  if (pathname.startsWith('/tasks/')) return 'Task details';
  if (pathname === '/profile') return 'Profile';
  if (pathname === '/users') return 'Team';
  return 'Workspace';
};

const AppLayout = ({ children }) => {
  const location = useLocation();
  const { user } = useAuthStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  const title = useMemo(() => getTitle(location.pathname), [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-36 -left-24 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <Sidebar open={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="btn-ghost h-11 w-11 rounded-2xl lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500">Team Task Manager</p>
                <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                  <Link to="/dashboard" className="hover:text-slate-200">
                    Workspace
                  </Link>
                  <ChevronRight size={12} />
                  <span className="text-slate-200">{title}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-400 sm:flex">
                <Bell size={13} className="text-brand-300" />
                <span>Live workspace</span>
              </div>
              <Link
                to="/profile"
                className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-3 py-2 hover:border-slate-700 hover:bg-slate-800/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/15 text-sm font-semibold text-brand-200 ring-1 ring-brand-500/25">
                  {user?.name?.slice(0, 1)?.toUpperCase() || 'U'}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium text-slate-100">{user?.name || 'Account'}</p>
                  <p className="text-xs text-slate-500">{user?.role || 'Member'}</p>
                </div>
              </Link>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;
