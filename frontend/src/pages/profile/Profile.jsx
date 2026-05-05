import { useEffect, useState } from 'react';
import { Copy, ShieldCheck, UserCircle2, LogOut, CalendarDays, Mail, BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatDateTime } from '../../utils/format.js';

const Profile = () => {
  const { token, logout } = useAuthStore();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.data.user))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const copyToken = async () => {
    if (!token) return;
    await navigator.clipboard.writeText(token);
    toast.success('Token copied');
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Profile</h1>
        <p className="mt-2 text-sm text-slate-400">Your account details and session information.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : user ? (
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <section className="card text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-500/15 text-3xl font-semibold text-brand-200 ring-1 ring-brand-500/20">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-white">{user.name}</h2>
            <p className="mt-1 text-sm text-slate-400">{user.email}</p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <span className={`badge ${user.role === 'ADMIN' ? 'badge-in-progress' : 'badge-low'}`}>
                {user.role === 'ADMIN' ? <ShieldCheck size={11} /> : <UserCircle2 size={11} />}
                {user.role}
              </span>
            </div>
            <button onClick={logout} className="btn-danger mt-6 w-full">
              <LogOut size={16} /> Sign out
            </button>
          </section>

          <section className="space-y-4">
            <div className="card">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <BadgeCheck size={16} className="text-brand-300" /> Account details
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <DetailRow icon={UserCircle2} label="Name" value={user.name} />
                <DetailRow icon={Mail} label="Email" value={user.email} />
                <DetailRow icon={ShieldCheck} label="Role" value={user.role} />
                <DetailRow icon={CalendarDays} label="Member since" value={formatDateTime(user.createdAt)} />
              </div>
            </div>

            <div className="card">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <Copy size={16} className="text-brand-300" /> Session token
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400">Your JWT session is persisted locally so the app stays logged in across refreshes.</p>
              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-xs break-all text-slate-400">
                {token || 'No token found'}
              </div>
              <button onClick={copyToken} disabled={!token} className="btn-ghost mt-4">
                <Copy size={14} /> Copy token
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </AppLayout>
  );
};

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3">
    <div className="flex items-center gap-2 text-slate-500">
      <Icon size={14} />
      <span>{label}</span>
    </div>
    <span className="text-right text-slate-200">{value}</span>
  </div>
);

export default Profile;
