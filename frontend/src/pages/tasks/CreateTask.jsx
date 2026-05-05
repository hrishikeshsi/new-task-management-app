import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, ArrowLeft, CalendarDays, Layers3, Users, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';

const CreateTask = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [projectLoading, setProjectLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: '',
    projectId: '',
    assigneeId: '',
  });

  useEffect(() => {
    api
      .get('/projects')
      .then(({ data }) => setProjects(data.data.projects))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!form.projectId) {
      setMembers([]);
      return;
    }

    setProjectLoading(true);
    api
      .get(`/projects/${form.projectId}/members`)
      .then(({ data }) => setMembers(data.data.members))
      .catch(() => setMembers([]))
      .finally(() => setProjectLoading(false));
  }, [form.projectId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/v1/tasks', {
        title: form.title,
        description: form.description || undefined,
        priority: form.priority,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        projectId: form.projectId,
        assigneeId: form.assigneeId || undefined,
      });
      toast.success('Task created');
      navigate('/tasks');
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors?.length) {
        errors.forEach((item) => toast.error(item.message));
      } else {
        toast.error(error.response?.data?.message || 'Failed to create task');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center gap-3">
        <button type="button" onClick={() => navigate('/tasks')} className="btn-ghost h-11 w-11 rounded-2xl">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Create task</h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="card">
          <div className="mb-5 flex items-center gap-2 text-sm font-medium text-white">
            <Sparkles size={16} className="text-brand-300" /> Task details
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Spinner size={32} /></div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label" htmlFor="title">Title</label>
                <input id="title" name="title" value={form.title} onChange={handleChange} className="input" placeholder="Write the task title" required />
              </div>

              <div>
                <label className="label" htmlFor="description">Description</label>
                <textarea id="description" name="description" value={form.description} onChange={handleChange} className="input min-h-32 resize-y" placeholder="Add context, acceptance notes, or links" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label" htmlFor="priority">Priority</label>
                  <select id="priority" name="priority" value={form.priority} onChange={handleChange} className="input">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="dueDate">Due date</label>
                  <input id="dueDate" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} className="input" />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="projectId">Project</label>
                <select id="projectId" name="projectId" value={form.projectId} onChange={handleChange} className="input" required>
                  <option value="">Select a project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="assigneeId">Assignee</label>
                <select id="assigneeId" name="assigneeId" value={form.assigneeId} onChange={handleChange} className="input" disabled={!form.projectId}>
                  <option value="">Unassigned</option>
                  {members.map(({ user }) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button type="button" onClick={() => navigate('/tasks')} className="btn-ghost flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? 'Creating…' : 'Create task'}
                </button>
              </div>
            </form>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Layers3 size={16} className="text-brand-300" /> Workflow
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              The task is attached to an existing project and can be assigned to a project member.
            </p>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Users size={16} className="text-brand-300" /> Members
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Choose a project first. Member options load from the project membership list.
            </p>
            {projectLoading && <p className="mt-3 text-xs text-brand-300">Loading members…</p>}
          </div>

          <div className="card">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <CalendarDays size={16} className="text-brand-300" /> Notes
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Only admins can create tasks. Members can still update the status of tasks assigned to them from the task detail screen.
            </p>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
};

export default CreateTask;
