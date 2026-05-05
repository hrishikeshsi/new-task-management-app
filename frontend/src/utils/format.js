import { format } from 'date-fns';

export const statusMeta = {
  TODO: { label: 'To do', className: 'bg-slate-800 text-slate-300 border-slate-700' },
  IN_PROGRESS: { label: 'In progress', className: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  DONE: { label: 'Done', className: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
};

export const priorityMeta = {
  HIGH: { label: 'High', className: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  MEDIUM: { label: 'Medium', className: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  LOW: { label: 'Low', className: 'bg-slate-800 text-slate-400 border-slate-700' },
};

export const getStatusMeta = (status) => statusMeta[status] || statusMeta.TODO;
export const getPriorityMeta = (priority) => priorityMeta[priority] || priorityMeta.MEDIUM;

export const formatDate = (value, pattern = 'PPP') => {
  if (!value) return '—';
  return format(new Date(value), pattern);
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return format(new Date(value), 'PPP p');
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'DONE') return false;
  return new Date(dueDate).getTime() < Date.now();
};
