import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { phase1AuthAdapter } from '../../services/adapters/authAdapter';
import type { UserId } from '../../types';

export const LoginPage: React.FC = () => {
  const { login, theme, toggleTheme } = useApp();
  const users = phase1AuthAdapter.getUsers();

  const [selectedUserId, setSelectedUserId] = useState<UserId>('person1');
  const [username, setUsername] = useState<string>(users[0].displayName);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSelectUser = (userId: UserId) => {
    setSelectedUserId(userId);
    const prof = users.find((u) => u.id === userId);
    if (prof) {
      setUsername(prof.displayName);
    }
    setPassword('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const normalized = username.trim().toLowerCase();
      const targetUserId: UserId =
        normalized === 'kaviyashree' || normalized === 'person2' ? 'person2' : 'person1';
      if (
        normalized !== 'dev darshan' &&
        normalized !== 'person1' &&
        normalized !== 'kaviyashree' &&
        normalized !== 'person2'
      ) {
        throw new Error('Unknown username. Please select or enter "Dev Darshan" or "kaviyashree".');
      }
      await login(targetUserId, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-slate-50 via-indigo-50/50 to-violet-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30 p-4 sm:p-8">
      {/* Top bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              2027 Productivity Hub
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personal Productivity &amp; Career Tracking Platform
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

      {/* Main Auth Card */}
      <div className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left info panel */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-7 text-white shadow-xl shadow-indigo-500/20 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Isolated Personal Workspaces</span>
            </div>
            <h2 className="text-3xl font-extrabold leading-tight">
              Track Your Entire 2027 Journey.
            </h2>
            <p className="text-sm text-indigo-100 leading-relaxed">
              Manage your 2027 calendar, daily checklists, habits, LeetCode, GitHub, LinkedIn,
              resume readiness, and goals from a clean zero-baseline workspace.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl bg-black/20 backdrop-blur-sm p-4 border border-white/15 text-xs">
            <p className="font-bold uppercase tracking-wider text-indigo-200">
              Account &amp; Data Isolation
            </p>
            <ul className="space-y-2 text-indigo-50">
              <li>• Person 1 (Dev Darshan) and Person 2 (kaviyashree) have completely separate namespaces.</li>
              <li>• All progress starts at 0 so every streak and milestone is genuinely yours.</li>
              <li>• Live API keys are reserved for secure backend integration (never stored in browser JS).</li>
            </ul>
          </div>
        </div>

        {/* Right login form */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl">
          <div className="mb-6">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Sign In to Your 2027 Workspace
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select your profile card or enter your username and password
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {users.map((u, index) => {
                const isSelected = u.id === selectedUserId;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUser(u.id)}
                    data-testid={`select-${u.id}`}
                    className={`text-left rounded-2xl p-4 border-2 transition-all ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-md shadow-indigo-500/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${u.accentGradient} text-white font-bold text-sm flex items-center justify-center shadow`}
                      >
                        {u.avatarInitials}
                      </div>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          <UserCheck className="w-3.5 h-3.5" /> Selected
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Person {index + 1}
                    </p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{u.displayName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{u.roleTitle}</p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUsername(val);
                      if (val.trim().toLowerCase() === 'kaviyashree') setSelectedUserId('person2');
                      else if (val.trim().toLowerCase() === 'dev darshan') setSelectedUserId('person1');
                    }}
                    placeholder="Dev Darshan or kaviyashree"
                    data-testid="login-username"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    data-testid="login-password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div
                data-testid="login-error"
                className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-testid="login-submit"
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              <span>Sign In to Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-5xl w-full mx-auto text-center text-xs text-slate-500 dark:text-slate-400">
        2027 Productivity Hub • Isolated Per-User Tracking
      </div>
    </div>
  );
};
