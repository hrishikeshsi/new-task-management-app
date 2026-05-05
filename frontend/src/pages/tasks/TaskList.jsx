import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CheckSquare, Filter, Search, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { isOverdue } from '../../utils/format.js';

const TaskList = () => {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [query, setQuery] = useState('');

  const fetchTasks = () => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    setLoading(true);
    api
      .get(`/v1/tasks?${params}`)
      .then(({ data }) => setTasks(data.data.tasks))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTasks(); }, [filters]);

  const filteredTasks = tasks.filter((task) => {
    const haystack = `${task.title} ${task.project?.name || ''} ${task.assignee?.name || ''}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <AppLayout>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Tasks</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Task board</h1>
          <p className="mt-2 text-sm text-slate-400">{tasks.length} task{tasks.length !== 1 ? 's' : ''} in this view.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="relative min-w-[240px] flex-1 lg:flex-none">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-10" placeholder="Search tasks" />
          </label>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 px-3">
            <Filter size={14} className="text-slate-500" />
            <select className="bg-transparent py-3 text-sm text-slate-300 outline-none" value={filters.status} onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}>
              <option value="">All status</option>
              <option value="TODO">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 px-3">
            <select className="bg-transparent py-3 text-sm text-slate-300 outline-none" value={filters.priority} onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}>
              <option value="">All priority</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          {user?.role === 'ADMIN' && (
            <Link to="/tasks/create" className="btn-primary">
              <Sparkles size={16} />
              Create task
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size={32} /></div>
      ) : filteredTasks.length === 0 ? (
        <div className="card border-dashed border-slate-800 py-16 text-center text-slate-500">
          <CheckSquare size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No tasks found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <Link
                key={task.id}
                to={`/tasks/${task.id}`}
                className="card flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-700 hover:bg-slate-900"
              >
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{task.title}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{task.project.name}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-xs text-slate-500">
                  {task.assignee && <span className="hidden sm:inline">{task.assignee.name}</span>}
                  {task.dueDate && <span className={overdue ? 'text-rose-300' : ''}>{format(new Date(task.dueDate), 'MMM d')}</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
};

export default TaskList;
