import React, { useState } from 'react';
import { Moon, PlugZap, RotateCcw, Save, Settings, ShieldCheck, Sun } from 'lucide-react';
import { DataStatusBadge } from '../components/common/DataStatusBadge';
import { useApp } from '../context/AppContext';
import { getAllIntegrations } from '../services/integrationStatus';
import { getUserNamespaceKey } from '../services/storage';

export const SettingsPage: React.FC = () => {
  const {
    workspace,
    theme,
    toggleTheme,
    updateUserProfile,
    resetCurrentUserDemoData,
    openConnectionWarning,
  } = useApp();

  const [displayName, setDisplayName] = useState(workspace?.profile.displayName ?? '');
  const [roleTitle, setRoleTitle] = useState(workspace?.profile.roleTitle ?? '');
  const [bio, setBio] = useState(workspace?.profile.bio ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!workspace) return null;

  const integrations = getAllIntegrations();
  const namespaceKey = getUserNamespaceKey(workspace.profile.id);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      displayName: displayName.trim() || workspace.profile.displayName,
      roleTitle: roleTitle.trim() || workspace.profile.roleTitle,
      bio: bio.trim() || workspace.profile.bio,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-500" />
            Settings &amp; Integration Architecture
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active Storage Namespace: <code className="font-mono text-indigo-600 dark:text-indigo-400">{namespaceKey}</code>
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
        </button>
      </div>

      {/* Profile Settings + Namespace Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            User Profile ({workspace.profile.id})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Role / Headline</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">2027 Focus Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
            >
              <Save className="w-3.5 h-3.5" /> Save Profile
            </button>
            {savedNotice && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Saved to {workspace.profile.id} namespace!
              </span>
            )}
          </div>
        </form>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Data Isolation Controls
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Resetting demo data restores only <strong>{workspace.profile.displayName}</strong>&apos;s
              namespace. The other user&apos;s workspace remains completely untouched.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void resetCurrentUserDemoData()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            <RotateCcw className="w-4 h-4" />
            Reset {workspace.profile.displayName} Demo Data
          </button>
        </div>
      </div>

      {/* Central Integration Status System */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Central Platform &amp; API Integration Status
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Phase 1 adapter registry preparing per-user OAuth, server-side secret management, and database persistence.
            </p>
          </div>
          <DataStatusBadge status="LIVE DATA" compact />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {integrations.map((rec) => (
            <div
              key={rec.key}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{rec.label}</p>
                <DataStatusBadge status={rec.status} compact />
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Phase 1:</strong> {rec.phase1Mode}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong>Phase 2+ Target:</strong> {rec.futureRequirement}
              </p>
              {rec.status === 'NOT CONNECTED' && (
                <button
                  type="button"
                  onClick={() => openConnectionWarning(rec.label, rec.officialApiNotes)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline pt-1"
                >
                  <PlugZap className="w-3 h-3" /> Attempt Connection (Check Status)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
