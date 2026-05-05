import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckSquare, Eye, EyeOff, ShieldCheck, Layers3, Sparkles } from 'lucide-react';
import api from '../../api/axiosClient.js';
import useAuthStore from '../../store/authStore.js';
import Spinner from '../../components/ui/Spinner.jsx';

const Signup = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'MEMBER',
  });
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
      // POST /api/auth/signup  ← updated from /register
      const { data } = await api.post('/auth/signup', form);
      setAuth(data.data.user, data.data.token);
      toast.success('Account created! Welcome 🎉');
      navigate('/dashboard');
    } catch (err) {
      // Show field-level validation errors if present
      const errors = err.response?.data?.errors;
      if (errors?.length) {
        errors.forEach((e) => toast.error(e.message));
      } else {
        toast.error(err.response?.data?.message || 'Signup failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950/70 shadow-[0_30px_120px_-50px_rgba(2,6,23,0.95)] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden overflow-hidden border-r border-slate-800 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.18),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.96),rgba(2,6,23,0.96))] p-10 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/25">
                <CheckSquare size={20} className="text-brand-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Team Task Manager</p>
                <p className="text-xs text-slate-500">Built for practical collaboration</p>
              </div>
            </div>

            <div className="mt-16 max-w-md">
              <p className="text-[11px] uppercase tracking-[0.45em] text-brand-300/70">Get started</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                Create a workspace account and start shipping work.
              </h1>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                The app keeps the UI calm, the routes protected, and the critical actions obvious.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: Sparkles, title: 'Modern', text: 'Tidy, real-world SaaS style' },
              { icon: ShieldCheck, title: 'Secure', text: 'Persisted JWT login flow' },
              { icon: Layers3, title: 'Role aware', text: 'Admin-only controls stay hidden' },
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
                <p className="text-xs text-slate-500">Create account</p>
              </div>
            </div>

            <div className="card border-slate-800/80 bg-slate-900/80 p-6 sm:p-8">
              <div className="mb-6">
                <p className="text-[11px] uppercase tracking-[0.35em] text-slate-500">Get started</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Sign up</h2>
                <p className="mt-2 text-sm text-slate-400">Create a workspace account with your email and password.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label" htmlFor="name">Full name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    className="input"
                    placeholder="Alice Johnson"
                  />
                </div>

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
                    placeholder="alice@example.com"
                  />
                </div>

                <div>
                  <label className="label" htmlFor="password">Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={form.password}
                      onChange={handleChange}
                      className="input pr-12"
                      placeholder="At least 8 chars, one uppercase, one number"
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
                  {loading ? <Spinner size={16} /> : 'Create account'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="font-medium text-brand-300 hover:text-brand-200">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Signup;
