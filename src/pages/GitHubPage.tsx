import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  GitBranch,
  GitCommit,
  Plus,
  RefreshCw,
  Save,
} from 'lucide-react';
import { ContributionHeatmap2027 } from '../components/common/ContributionHeatmap2027';
import { DataStatusBadge } from '../components/common/DataStatusBadge';
import { useApp } from '../context/AppContext';
import { CENTRAL_INTEGRATION_REGISTRY, NO_REALTIME_INFO_MESSAGE } from '../services/integrationStatus';
import { computeStreaksFromActivity } from '../utils/progress';

export const GitHubPage: React.FC = () => {
  const {
    workspace,
    selectedDate,
    setSelectedDate,
    logGitHubDay,
    addGitHubCommitLog,
    addRepoChecklistItem,
    toggleRepoChecklistItem,
    updateGitHubProfile,
    openConnectionWarning,
  } = useApp();

  const [username, setUsername] = useState(workspace?.github.username ?? '');
  const [totalRepos, setTotalRepos] = useState(workspace?.github.totalRepositories ?? 0);
  const [publicRepos, setPublicRepos] = useState(workspace?.github.publicRepositories ?? 0);

  const [logDate, setLogDate] = useState(selectedDate);
  const [contribCount, setContribCount] = useState(3);
  const [contribNote, setContribNote] = useState('');

  const [commitRepo, setCommitRepo] = useState('');
  const [commitSummary, setCommitSummary] = useState('');
  const [commitsNum, setCommitsNum] = useState(2);

  const [checkRepo, setCheckRepo] = useState('');
  const [checkTask, setCheckTask] = useState('');

  if (!workspace) return null;

  const gh = workspace.github;
  const stats = computeStreaksFromActivity(gh.dailyActivity, selectedDate);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateGitHubProfile(username, Number(totalRepos), Number(publicRepos));
  };

  const handleLogDay = (e: React.FormEvent) => {
    e.preventDefault();
    logGitHubDay({ date: logDate, count: Number(contribCount), note: contribNote });
    setContribNote('');
  };

  const handleAddCommitLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitRepo.trim() || !commitSummary.trim()) return;
    addGitHubCommitLog({
      date: logDate,
      repoName: commitRepo.trim(),
      summary: commitSummary.trim(),
      commitsCount: Math.max(1, Number(commitsNum)),
    });
    setCommitRepo('');
    setCommitSummary('');
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkRepo.trim() || !checkTask.trim()) return;
    addRepoChecklistItem(checkRepo, checkTask);
    setCheckTask('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <GitBranch className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              GitHub Tracker — {workspace.profile.displayName}
            </h2>
            <DataStatusBadge status={gh.status} />
            <DataStatusBadge status={gh.apiConnectionStatus} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Account:{' '}
            <strong className="font-mono text-slate-800 dark:text-slate-200">
              {gh.username ? `@${gh.username}` : 'Not set yet'}
            </strong>{' '}
            • {NO_REALTIME_INFO_MESSAGE} Only manually entered records are shown.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openConnectionWarning(
              'GitHub Account Sync',
              CENTRAL_INTEGRATION_REGISTRY.github.officialApiNotes
            )
          }
          data-testid="sync-github-btn"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold hover:opacity-90 shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Connect Live GitHub
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">Total Repositories</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {gh.totalRepositories}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">Public Repositories</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            {gh.publicRepositories}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">2027 Contributions</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {stats.totalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">Current / Best Streak</p>
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {stats.currentStreak}d / {stats.longestStreak}d
          </p>
        </div>
      </div>

      {/* 2027 Contribution Graph */}
      <ContributionHeatmap2027
        title="2027 GitHub Contribution Graph"
        unitLabel="contributions"
        dailyActivity={gh.dailyActivity}
        status={gh.status}
        selectedDate={selectedDate}
        onSelectDate={(ymd) => {
          setSelectedDate(ymd);
          setLogDate(ymd);
        }}
      />

      {/* Manual Entry + Commit History + Repo Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-5">
          {/* Manual daily count */}
          <form
            onSubmit={handleLogDay}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Manual Contribution Entry
              </h3>
              <DataStatusBadge status="MANUALLY ENTERED" compact />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">2027 Date</label>
                <input
                  type="date"
                  min="2027-01-01"
                  max="2027-12-31"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Contributions</label>
                <input
                  type="number"
                  min={0}
                  value={contribCount}
                  onChange={(e) => setContribCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={contribNote}
                onChange={(e) => setContribNote(e.target.value)}
                placeholder="Contribution note..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          </form>

          {/* Manual commit log */}
          <form
            onSubmit={handleAddCommitLog}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-emerald-500" />
              Log Repository Update (Manual)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={commitRepo}
                onChange={(e) => setCommitRepo(e.target.value)}
                placeholder="Repo name"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <input
                type="number"
                min={1}
                value={commitsNum}
                onChange={(e) => setCommitsNum(Number(e.target.value))}
                placeholder="Commits"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <input
              type="text"
              required
              value={commitSummary}
              onChange={(e) => setCommitSummary(e.target.value)}
              placeholder="Summary of changes..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
            >
              Record Manual Commit Log
            </button>
          </form>

          {/* Profile metadata */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              GitHub Metadata (Local)
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
              <input
                type="number"
                min={0}
                value={totalRepos}
                onChange={(e) => setTotalRepos(Number(e.target.value))}
                placeholder="Total repos"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
              <input
                type="number"
                min={0}
                value={publicRepos}
                onChange={(e) => setPublicRepos(Number(e.target.value))}
                placeholder="Public repos"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Save Metadata
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 space-y-5">
          {/* Commit history */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Commit &amp; Repository Update Log
              </h3>
              <span className="text-[11px] text-slate-400">No live API commits</span>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {gh.commitLogs.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No commit logs recorded yet. Log repository updates on the left.
                </p>
              ) : (
                gh.commitLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {log.repoName} ({log.commitsCount} commit{log.commitsCount > 1 ? 's' : ''})
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{log.summary}</p>
                      <p className="text-[10px] font-mono text-slate-400 mt-0.5">{log.date}</p>
                    </div>
                    <DataStatusBadge
                      status={log.source === 'demo' ? 'DEMO DATA' : 'MANUALLY ENTERED'}
                      compact
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Repository Activity Checklist */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Repository Activity Checklist
            </h3>
            <form onSubmit={handleAddChecklist} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                required
                value={checkRepo}
                onChange={(e) => setCheckRepo(e.target.value)}
                placeholder="Repo name"
                className="sm:w-36 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <input
                type="text"
                required
                value={checkTask}
                onChange={(e) => setCheckTask(e.target.value)}
                placeholder="Checklist item (e.g., Add CI workflow)"
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>

            <div className="space-y-2">
              {gh.repoChecklist.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  No repository checklist tasks yet. Add one above.
                </p>
              ) : (
                gh.repoChecklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleRepoChecklistItem(item.id)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold truncate ${
                            item.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {item.taskTitle}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500">{item.repoName}</p>
                      </div>
                    </div>
                    <DataStatusBadge
                      status={item.source === 'demo' ? 'DEMO DATA' : 'MANUALLY ENTERED'}
                      compact
                    />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
