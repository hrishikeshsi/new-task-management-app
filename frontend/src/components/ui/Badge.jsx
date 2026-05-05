const statusMap = {
  TODO: { label: 'To do', cls: 'badge-todo' },
  IN_PROGRESS: { label: 'In progress', cls: 'badge-in-progress' },
  DONE: { label: 'Done', cls: 'badge-done' },
};

const priorityMap = {
  HIGH: { label: 'High', cls: 'badge-high' },
  MEDIUM: { label: 'Medium', cls: 'badge-medium' },
  LOW: { label: 'Low', cls: 'badge-low' },
};

export const StatusBadge = ({ status }) => {
  const { label, cls } = statusMap[status] || statusMap.TODO;
  return <span className={cls}>{label}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const { label, cls } = priorityMap[priority] || priorityMap.MEDIUM;
  return <span className={cls}>{label}</span>;
};
