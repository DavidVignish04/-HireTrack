import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, subtitle: 'Metrics & overview' },
  { to: '/applications', label: 'Applications', icon: Briefcase, end: false, subtitle: 'Pipeline & board' },
  { to: '/schedule', label: 'Interviews & Deadlines', icon: CalendarClock, end: false, subtitle: 'Upcoming agenda' },
];

export function AppShell({ onQuickAdd, onDataChanged }) {
  const { user, logout, resetDemo } = useAuth();
  const { notify } = useToast();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await resetDemo();
      notify('Demo workspace restored to default sample data.', 'success');
      onDataChanged?.();
    } catch (err) {
      notify(err.message || 'Unable to reset demo workspace.', 'error');
    } finally {
      setResetting(false);
    }
  };

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || NAV_ITEMS[0];

  const userInitials = (user?.name || 'HT')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900">HireTrack</span>
              <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 ring-1 ring-indigo-200/70">
                MERN
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500">Career Pipeline Hub</p>
          </div>
        </div>

        <div className="px-4 pb-5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onQuickAdd?.();
            }}
            className="btn-primary w-full"
          >
            <Plus className="h-4 w-4" />
            New Application
          </button>
        </div>

        <div className="px-4 pb-2">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
        </div>

        <nav className="space-y-1 px-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, subtitle }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-50 to-violet-50/70 font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-200/70'
                    : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                        isActive
                          ? 'bg-white text-indigo-600 shadow-sm'
                          : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-700'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="leading-tight">{label}</div>
                      <div className="text-[11px] font-normal text-slate-400">{subtitle}</div>
                    </div>
                  </div>
                  {isActive && <ChevronRight className="h-4 w-4 text-indigo-500" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-200/80 p-3.5">
        {user?.isDemo && (
          <div className="mb-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 to-violet-50/70 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Demo Workspace Active
            </div>
            <p className="mt-1 text-xs leading-relaxed text-indigo-700/90">
              Preloaded with sample applications, rounds, and deadlines.
            </p>
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={resetting}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-200/80 transition hover:bg-indigo-50 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {resetting ? 'Resetting...' : 'Reset Sample Data'}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white">
              {userInitials || 'HT'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-rose-600 hover:shadow-sm"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-[272px] shrink-0 border-r border-slate-200/80 bg-white lg:block">
        <div className="sticky top-0 h-screen w-[272px]">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-72 bg-white shadow-2xl">{navContent}</div>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky top navigation bar with quick tabs */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm lg:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div className="flex items-center gap-2 lg:hidden">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                  <Briefcase className="h-4 w-4" />
                </div>
                <span className="text-base font-bold text-slate-900">HireTrack</span>
              </div>
              <div className="hidden lg:block">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {currentNav.subtitle}
                </span>
              </div>
            </div>

            {/* Top quick-switch pill tabs */}
            <nav
              aria-label="Quick navigation tabs"
              className="hidden sm:inline-flex segmented-tabs"
            >
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `segmented-tab ${
                      isActive ? 'segmented-tab-active' : 'segmented-tab-idle'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => onQuickAdd?.()}
              className="btn-primary px-3.5 py-2 text-xs sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Application</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
