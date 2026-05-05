import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckSquare, Eye, EyeOff, ShieldCheck, Layers3, Clock3 } from 'lucide-react';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import Spinner from '../../components/ui/Spinner.jsx';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // POST /api/auth/login
      const { data } = await api.post('/auth/login', form);
      setAuth(data.data.user, data.data.token);
      toast.success(`Welcome back, ${data.data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950/70 shadow-[0_30px_120px_-50px_rgba(2,6,23,0.95)] lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden border-r border-slate-800 bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.20),transparent_32%),linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,0.96))] p-10 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/25">
                <CheckSquare size={20} className="text-brand-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Team Task Manager</p>
                <p className="text-xs text-slate-500">A clean workspace for small teams</p>
              </div>
            </div>

            <div className="mt-16 max-w-md">
              <p className="text-[11px] uppercase tracking-[0.45em] text-brand-300/70">Simple SaaS flow</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                Keep projects, tasks, and people in one calm workspace.
              </h1>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                Track deadlines, ship work faster, and keep admin visibility without turning the UI into a spreadsheet.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'Secure auth', text: 'JWT session persistence' },
              { icon: Layers3, title: 'Role aware', text: 'Admin and member views' },
              { icon: Clock3, title: 'Fast status', text: 'Quick task tracking' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-4 backdrop-blur">
                <Icon size={17} className="text-brand-300" />
                <p className="mt-3 text-sm font-medium text-white">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/25">
                <CheckSquare size={18} className="text-brand-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Team Task Manager</p>
                <p className="text-xs text-slate-500">Workspace sign in</p>
              </div>
            </div>

            <div className="card border-slate-800/80 bg-slate-900/80 p-6 sm:p-8">
              <div className="mb-6">
                <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Welcome back</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Sign in</h2>
                <p className="mt-2 text-sm text-slate-400">Use the credentials from your workspace account.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label" htmlFor="email">Email address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    className="input"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label className="label" htmlFor="password">Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPass ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={form.password}
                      onChange={handleChange}
                      className="input pr-12"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
                      tabIndex={-1}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  {loading ? <Spinner size={16} /> : 'Sign in'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                New here?{' '}
                <Link to="/signup" className="font-medium text-brand-300 hover:text-brand-200">
                  Create an account
                </Link>
              </p>

              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
                Demo note: after the local seed flow, try the team accounts already created in SQLite.
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
