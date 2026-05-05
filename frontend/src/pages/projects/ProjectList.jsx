import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Users, CheckSquare, Search, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import AppLayout from '../../components/layout/AppLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import CreateProjectModal from './CreateProjectModal.jsx';
import { formatDate } from '../../utils/format.js';

const ProjectList = () => {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [query, setQuery] = useState('');

  const fetchProjects = () => {
    setLoading(true);
    api.get('/projects')
      .then(({ data }) => setProjects(data.data.projects))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProjects(); }, []);

  const filteredProjects = projects.filter((project) => {
    const haystack = `${project.name} ${project.description || ''}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <AppLayout>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Projects</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Workspace projects</h1>
          <p className="mt-2 text-sm text-slate-400">
            {projects.length} project{projects.length !== 1 ? 's' : ''} visible in this workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="relative min-w-[240px] flex-1 lg:flex-none">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-10"
              placeholder="Search projects"
            />
          </label>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Sparkles size={16} />
            New project
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner size={32} />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="card border-dashed border-slate-800/90 py-16 text-center text-slate-500">
          <FolderKanban size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No projects match your filter.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
              className="card group hover:-translate-y-1 hover:border-slate-700 hover:bg-slate-900 transition-all duration-200"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/20">
                  <FolderKanban size={18} className="text-brand-300" />
                </div>
                <span className="text-xs text-slate-500">Created {formatDate(p.createdAt, 'MMM d, yyyy')}</span>
              </div>
              <h3 className="mb-2 text-lg font-semibold tracking-tight text-white transition-colors group-hover:text-brand-200">{p.name}</h3>
              {p.description && <p className="mb-5 line-clamp-2 text-sm leading-6 text-slate-400">{p.description}</p>}
              <div className="flex items-center gap-4 border-t border-slate-800 pt-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckSquare size={13} /> {p._count.tasks} tasks
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={13} /> {p.members.length} members
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <CreateProjectModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); fetchProjects(); }}
        />
      )}
    </AppLayout>
  );
};

export default ProjectList;
