import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Kanban,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';

export function AuthPage() {
  const { isAuthenticated, login, register, loginDemo } = useAuth();
  const { notify } = useToast();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    if (mode === 'login') {
      if (!password) {
        setError('Password is required.');
        return;
      }
    } else {
      if (password.length < 8 || password.trim().length === 0) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
        setError('Password must include at least one letter and one number.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password });
        notify('Welcome back to HireTrack!', 'success');
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          ...(targetRole.trim() ? { targetRole: targetRole.trim() } : {}),
        });
        notify('Account created! Start adding your applications.', 'success');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await loginDemo();
      notify('Signed into the preloaded demo workspace.', 'success');
    } catch (err) {
      setError(err.message || 'Could not start demo workspace.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Hero Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-8 py-12 text-white sm:px-12 lg:col-span-6 lg:px-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">HireTrack</span>
              <p className="text-xs text-indigo-200/80">Career Pipeline Hub</p>
            </div>
          </div>

          <h1 className="mt-10 text-3xl font-bold tracking-tight sm:text-4xl lg:leading-tight">
            Manage every job application, interview round, and deadline in one place.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300">
            Replace scattered spreadsheets and missed calendar reminders with a crisp,
            structured recruitment pipeline designed for active job seekers.
          </p>

          <div className="mt-8 space-y-4">
            {[
              {
                icon: Kanban,
                title: 'Visual Pipeline & Searchable Ledger',
                desc: 'Move roles from Saved to Offer across an interactive Kanban board or filterable table.',
              },
              {
                icon: CalendarClock,
                title: 'Interview Rounds & Deadline Alerts',
                desc: 'Track scheduled rounds, meeting links, prep checklists, and urgency badges.',
              },
              {
                icon: CheckCircle2,
                title: 'Automatic Stage History & Analytics',
                desc: 'Monitor response rates, active pipeline volume, and full transition logs.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">{title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span>MERN Stack • MongoDB • Express • React • Node.js</span>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300 ring-1 ring-emerald-400/25">
            Ready to Evaluate
          </span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex items-center justify-center bg-slate-50 px-6 py-12 sm:px-12 lg:col-span-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
          <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1.5 ring-1 ring-inset ring-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 ${
                mode === 'login'
                  ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 ${
                mode === 'register'
                  ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/70'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
            {mode === 'login' ? 'Sign in to your pipeline' : 'Create your HireTrack account'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {mode === 'login'
              ? 'Enter your credentials or launch the 1-click demo workspace below.'
              : 'Start organizing your applications, interviews, and deadlines today.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800"
            >
              {error}
            </div>
          )}

          <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Kosuru David Vignish"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Target Role (optional)
                  </label>
                  <div className="relative">
                    <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="Software Developer Intern"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'register'
                      ? 'At least 8 characters (letter + number)'
                      : 'Enter your password'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              or evaluate instantly
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={demoLoading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 px-4 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition-all duration-150 hover:border-indigo-300 hover:from-indigo-100 hover:to-violet-100 active:scale-[0.98] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            {demoLoading ? 'Launching Demo Workspace...' : '1-Click Demo Workspace'}
          </button>
          <p className="mt-2.5 text-center text-xs text-slate-500">
            Seeds realistic applications, interviews & deadlines automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
