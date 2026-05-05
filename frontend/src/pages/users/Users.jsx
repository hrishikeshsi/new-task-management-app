import { useEffect, useState } from 'react';
import { Copy, ShieldCheck, User, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';

const Users = () => {
  const { user: me } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const fetchUsers = () => {
    api
      .get('/v1/users')
      .then(({ data }) => setUsers(data.data.users))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleToggle = async (u) => {
    const newRole = u.role === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    try {
      await api.patch(`/users/${u.id}/role`, { role: newRole });
      toast.success(`${u.name} is now ${newRole}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDelete = async (u) => {
    if (!confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/v1/users/${u.id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const copyId = async (id) => {
    await navigator.clipboard.writeText(id);
    toast.success('User ID copied');
  };

  const filteredUsers = users.filter((candidate) => {
    const haystack = `${candidate.name} ${candidate.email} ${candidate.role} ${candidate.id}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <AppLayout>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Team members</h1>
          <p className="mt-2 text-sm text-slate-400">{users.length} users in this workspace.</p>
        </div>
        <label className="relative min-w-[260px]">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Search by name, email, id" />
        </label>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((u) => (
            <div key={u.id} className="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/15 text-sm font-semibold text-brand-200 ring-1 ring-brand-500/20">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white">{u.name}</p>
                    {u.id === me?.id && <span className="badge-todo">You</span>}
                  </div>
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                  <p className="mt-1 truncate text-[11px] text-slate-600">{u.id}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`badge ${u.role === 'ADMIN' ? 'badge-in-progress' : 'badge-low'}`}>
                  {u.role === 'ADMIN' ? <ShieldCheck size={11} /> : <User size={11} />}
                  {u.role}
                </span>
                <button onClick={() => copyId(u.id)} className="btn-ghost text-xs">
                  <Copy size={13} /> Copy ID
                </button>
                {u.id !== me?.id && (
                  <>
                    <button onClick={() => handleRoleToggle(u)} className="btn-ghost text-xs">
                      Make {u.role === 'ADMIN' ? 'member' : 'admin'}
                    </button>
                    <button onClick={() => handleDelete(u)} className="btn-danger text-xs">
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default Users;
