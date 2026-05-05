import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Plus, Trash2, ShieldCheck, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatDate, isOverdue } from '../../utils/format.js';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [memberUserId, setMemberUserId] = useState('');
  const [memberLoading, setMemberLoading] = useState(false);
  const canManageMembers = user?.role === 'ADMIN';

  const fetchProject = () => {
    api
      .get(`/projects/${id}`)
      .then(({ data }) => setProject(data.data.project))
      .catch(() => toast.error('Failed to load project'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  useEffect(() => {
    if (!canManageMembers) return;
    api
      .get('/v1/users')
      .then(({ data }) => setUsers(data.data.users))
      .catch(() => setUsers([]));
  }, [canManageMembers]);

  const refreshProject = async () => {
    const { data } = await api.get(`/projects/${id}`);
    setProject(data.data.project);
  };

  const handleRemoveMember = async (userId) => {
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      toast.success('Member removed');
      refreshProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberUserId) return;
    setMemberLoading(true);
    try {
      await api.post(`/projects/${id}/members`, { userId: memberUserId });
      toast.success('Member added');
      setMemberUserId('');
      await refreshProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setMemberLoading(false);
    }
  };

  if (loading) return <AppLayout><div className="flex justify-center py-20"><Spinner size={32} /></div></AppLayout>;
  if (!project) return <AppLayout><p className="text-slate-400">Project not found.</p></AppLayout>;

  const isOwner = user?.id === project.ownerId;
  const canEditProject = user?.role === 'ADMIN' || isOwner;

  return (
    <AppLayout>
      <Link to="/projects" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100">
        <ArrowLeft size={15} /> Back to projects
      </Link>

      <div className="mb-6 rounded-[2rem] border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-todo">Project</span>
              <span className="badge-low">{project.members.length} members</span>
              <span className="badge-medium">{project.tasks?.length || 0} tasks</span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">{project.name}</h1>
            {project.description && <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">{project.description}</p>}
            <p className="mt-4 text-xs text-slate-500">
              Created {formatDate(project.createdAt)} by {project.owner.name}
            </p>
          </div>

          {canEditProject && (
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 lg:w-[340px]">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <UserPlus size={16} className="text-brand-300" /> Add member
              </div>
              <p className="mt-1 text-xs text-slate-500">Add a workspace user to this project.</p>
              <form onSubmit={handleAddMember} className="mt-4 space-y-3">
                <select className="input" value={memberUserId} onChange={(e) => setMemberUserId(e.target.value)} required>
                  <option value="">Choose a user</option>
                  {users.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.name} · {candidate.email}
                    </option>
                  ))}
                </select>
                <button type="submit" disabled={memberLoading} className="btn-primary w-full">
                  {memberLoading ? 'Adding…' : 'Add member'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">Tasks</h2>
          </div>
          {project.tasks?.length === 0 ? (
            <div className="card border-dashed border-slate-800 py-16 text-center text-slate-500">No tasks yet.</div>
          ) : (
            <div className="space-y-3">
              {project.tasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/tasks/${task.id}`}
                  className="card flex items-start justify-between gap-4 hover:border-slate-700 hover:bg-slate-900"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <p className="truncate text-sm font-medium text-white">{task.title}</p>
                    {task.assignee && <p className="mt-1 text-xs text-slate-500">Assigned to {task.assignee.name}</p>}
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    {task.dueDate ? (
                      <span className={isOverdue(task.dueDate, task.status) ? 'text-rose-300' : ''}>Due {format(task.dueDate, 'MMM d')}</span>
                    ) : (
                      <span>No due date</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-white">Members</h2>
              <span className="text-xs text-slate-500">{project.members.length}</span>
            </div>
            <div className="mt-4 space-y-3">
              {project.members.map(({ user: member }) => (
                <div key={member.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500/15 text-xs font-semibold text-brand-200 ring-1 ring-brand-500/20">
                      {member.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-white">{member.name}</p>
                      <p className="truncate text-xs text-slate-500">{member.role}</p>
                    </div>
                  </div>
                  {canEditProject && member.id !== user?.id && (
                    <button onClick={() => handleRemoveMember(member.id)} className="btn-danger h-9 w-9 rounded-full p-0" title="Remove member">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <ShieldCheck size={16} className="text-brand-300" /> Access
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Project members can view the project. Owners and admin users can manage membership and project settings.
            </p>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
};

export default ProjectDetail;
