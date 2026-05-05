import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock3, AlertTriangle, ListTodo, TrendingUp, FolderKanban, ArrowUpRight, Sparkles } from 'lucide-react';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatDateTime, getPriorityMeta, getStatusMeta } from '../../utils/format.js';

const StatCard = ({ label, value, icon: Icon, detail }) => (
  <div className="card flex items-start gap-4">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/20">
      <Icon size={18} className="text-brand-300" />
    </div>
    <div className="min-w-0">
      <p className="text-2xl font-semibold tracking-tight text-white">{value ?? '—'}</p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then(({ data }) => setStats(data.data.dashboard))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        ...(user?.role === 'ADMIN' ? [{ label: 'Total projects', value: stats.totalProjects, icon: FolderKanban }] : []),
        { label: 'Total tasks', value: stats.totalTasks, icon: ListTodo },
        { label: 'Completed', value: stats.completedTasks, icon: CheckCircle2, detail: `${stats.totalTasks ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}% complete` },
        { label: 'In progress', value: stats.inProgressTasks, icon: TrendingUp },
        { label: 'Pending', value: stats.pendingTasks, icon: Clock3 },
        { label: 'Overdue', value: stats.overdueTasks, icon: AlertTriangle },
      ]
    : [];

  return (
    <AppLayout>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            Good {getGreeting()}, {user?.name?.split(' ')[0]}.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            {user?.role === 'ADMIN'
              ? 'This is the workspace view. Keep an eye on projects, task throughput, and any work that is slipping.'
              : 'This view is focused on the tasks assigned to you, with the status and deadlines that matter most.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/projects" className="btn-ghost">
            View projects
          </Link>
          {user?.role === 'ADMIN' && (
            <Link to="/tasks/create" className="btn-primary">
              <Sparkles size={16} />
              Create task
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <Spinner size={32} />
        </div>
      ) : (
        <div className="space-y-6">
          {error ? (
            <div className="card border-rose-500/20 bg-rose-500/10 text-rose-100">{error}</div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {cards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">Recent tasks</p>
                  <p className="text-xs text-slate-500">
                    {user?.role === 'ADMIN' ? 'Across the workspace' : 'Only tasks assigned to you'}
                  </p>
                </div>
                <Link to="/tasks" className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200">
                  Open tasks <ArrowUpRight size={14} />
                </Link>
              </div>

              <div className="space-y-3">
                {stats.recentTasks?.length ? (
                  stats.recentTasks.map((task) => {
                    const status = getStatusMeta(task.status);
                    const priority = getPriorityMeta(task.priority);
                    return (
                      <Link
                        key={task.id}
                        to={`/tasks/${task.id}`}
                        className="flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/50 p-4 hover:border-slate-700 hover:bg-slate-900/80"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={status.className}>{status.label}</span>
                            <span className={priority.className}>{priority.label}</span>
                          </div>
                          <p className="mt-2 truncate text-sm font-medium text-white">{task.title}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {task.project?.name} · {task.assignee?.name || 'Unassigned'}
                          </p>
                        </div>
                        <div className="text-right text-xs text-slate-500">
                          <p>{formatDateTime(task.createdAt)}</p>
                          {task.dueDate && <p className="mt-1">Due {formatDateTime(task.dueDate)}</p>}
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
                    Nothing to show yet.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="card">
                <p className="text-sm font-medium text-white">Workspace summary</p>
                <div className="mt-4 space-y-3 text-sm text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Total tasks</span>
                    <span className="font-medium text-slate-100">{stats.totalTasks}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Completed</span>
                    <span className="font-medium text-emerald-300">{stats.completedTasks}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>In progress</span>
                    <span className="font-medium text-sky-300">{stats.inProgressTasks}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Overdue</span>
                    <span className="font-medium text-rose-300">{stats.overdueTasks}</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <p className="text-sm font-medium text-white">How this view works</p>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Admins see workspace-level totals and recent work across projects. Members see their own assigned-task dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};

export default Dashboard;
