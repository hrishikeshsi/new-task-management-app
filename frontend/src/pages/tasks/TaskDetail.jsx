import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import { StatusBadge, PriorityBadge } from '../../components/ui/Badge.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatDateTime, isOverdue } from '../../utils/format.js';

const STATUS_OPTIONS = ['TODO', 'IN_PROGRESS', 'DONE'];

const TaskDetail = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api
      .get(`/v1/tasks/${id}`)
      .then(({ data }) => setTask(data.data.task))
      .catch(() => toast.error('Failed to load task'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (status) => {
    setUpdating(true);
    try {
      const { data } = await api.patch(`/v1/tasks/${id}/status`, { status });
      setTask(data.data.task);
      toast.success('Status updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const canUpdateStatus = user?.role === 'ADMIN' || task?.assigneeId === user?.id;

  if (loading) return <AppLayout><div className="flex justify-center py-20"><Spinner size={32} /></div></AppLayout>;
  if (!task) return <AppLayout><p className="text-slate-400">Task not found.</p></AppLayout>;

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <AppLayout>
      <Link to="/tasks" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100">
        <ArrowLeft size={15} /> Back to Tasks
      </Link>

      <div className="max-w-3xl">
        <div className="mb-6 flex flex-wrap items-start gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          {overdue && <span className="badge-high">Overdue</span>}
        </div>

        <div className="mb-6 rounded-[2rem] border border-slate-800 bg-slate-900/70 p-6">
          <h1 className="text-3xl font-semibold tracking-tight text-white">{task.title}</h1>
          {task.description && <p className="mt-3 text-sm leading-6 text-slate-400">{task.description}</p>}
        </div>

        <div className="card mb-6 space-y-4">
          <InfoRow label="Project" value={<Link to={`/projects/${task.project.id}`} className="text-brand-300 hover:text-brand-200">{task.project.name}</Link>} />
          <InfoRow label="Assigned to" value={task.assignee ? task.assignee.name : <span className="text-slate-500">Unassigned</span>} />
          <InfoRow label="Created by" value={task.creator.name} />
          <InfoRow
            label="Due date"
            value={task.dueDate
              ? <span className={overdue ? 'text-rose-300' : 'text-slate-300'}><Calendar size={13} className="inline mr-1" />{format(task.dueDate, 'PPP')}</span>
              : <span className="text-slate-500">No due date</span>}
          />
        </div>

        {canUpdateStatus && (
          <div className="card">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Sparkles size={16} className="text-brand-300" /> Update status
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  disabled={updating || task.status === s}
                  onClick={() => handleStatusChange(s)}
                  className={`btn text-xs ${task.status === s ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {updating && task.status !== s ? <Spinner size={12} /> : s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

const InfoRow = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="w-28 flex-shrink-0 text-xs font-medium text-slate-500">{label}</span>
    <span className="text-right text-sm text-slate-300">{value}</span>
  </div>
);

export default TaskDetail;
