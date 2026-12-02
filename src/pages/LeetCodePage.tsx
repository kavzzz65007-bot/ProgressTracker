import React, { useState } from 'react';
import { Code2, Flame, Plus, RefreshCw, Save, Trophy } from 'lucide-react';
import { ContributionHeatmap2027 } from '../components/common/ContributionHeatmap2027';
import { DataStatusBadge } from '../components/common/DataStatusBadge';
import { useApp } from '../context/AppContext';
import { CENTRAL_INTEGRATION_REGISTRY, NO_REALTIME_INFO_MESSAGE } from '../services/integrationStatus';
import { MONTH_NAMES, parseYMD } from '../utils/date2027';
import {
  calculateCompletionPercentage,
  computeLeetCodeTotals,
  computeStreaksFromActivity,
} from '../utils/progress';

export const LeetCodePage: React.FC = () => {
  const {
    workspace,
    selectedDate,
    setSelectedDate,
    logLeetCodeDay,
    addLeetCodeManualProblem,
    updateLeetCodeProfile,
    openConnectionWarning,
  } = useApp();

  const [usernameInput, setUsernameInput] = useState(workspace?.leetcode.username ?? '');
  const [targetInput, setTargetInput] = useState(workspace?.leetcode.target2027 ?? 400);

  // Daily count logger
  const [logDate, setLogDate] = useState(selectedDate);
  const [easyCount, setEasyCount] = useState(1);
  const [mediumCount, setMediumCount] = useState(1);
  const [hardCount, setHardCount] = useState(0);
  const [dayNote, setDayNote] = useState('');

  // Individual problem logger
  const [problemTitle, setProblemTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [topic, setTopic] = useState('Arrays & Hashing');

  if (!workspace) return null;

  const lc = workspace.leetcode;
  const totals = computeLeetCodeTotals(lc);
  const streaks = computeStreaksFromActivity(lc.dailyActivity, selectedDate);
  const goalPct = Math.min(100, calculateCompletionPercentage(totals.total, lc.target2027));

  const activeMonthPrefix = selectedDate.slice(0, 7);
  const activeMonthName = MONTH_NAMES[parseYMD(selectedDate).monthIndex];
  const monthlySolved = Object.values(lc.dailyActivity)
    .filter((d) => d.date.startsWith(activeMonthPrefix))
    .reduce((acc, d) => acc + d.count, 0);
  const selectedDaySolved = lc.dailyActivity[selectedDate]?.count ?? 0;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateLeetCodeProfile(usernameInput, Number(targetInput));
  };

  const handleLogDay = (e: React.FormEvent) => {
    e.preventDefault();
    logLeetCodeDay({
      date: logDate,
      easy: Math.max(0, easyCount),
      medium: Math.max(0, mediumCount),
      hard: Math.max(0, hardCount),
      note: dayNote,
    });
    setDayNote('');
  };

  const handleAddProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemTitle.trim()) return;
    addLeetCodeManualProblem({
      date: logDate,
      problemTitle: problemTitle.trim(),
      difficulty,
      topic: topic.trim() || 'General',
    });
    setProblemTitle('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Authenticity Notice */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Code2 className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              LeetCode Tracker — {workspace.profile.displayName}
            </h2>
            <DataStatusBadge status={lc.status} />
            <DataStatusBadge status={lc.apiConnectionStatus} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Username:{' '}
            <strong className="font-mono text-slate-800 dark:text-slate-200">
              {lc.username ? `@${lc.username}` : 'Not set yet'}
            </strong>{' '}
            • {NO_REALTIME_INFO_MESSAGE} Values below reflect local manually entered records only.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openConnectionWarning(
              'LeetCode Account Sync',
              CENTRAL_INTEGRATION_REGISTRY.leetcode.officialApiNotes
            )
          }
          data-testid="sync-leetcode-btn"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold hover:opacity-90 shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Sync Live LeetCode
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">Total Solved</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{totals.total}</p>
          <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">{lc.status}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-emerald-600">Easy</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{totals.easy}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-amber-500">Medium</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{totals.medium}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-rose-500">Hard</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{totals.hard}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">Current Streak</p>
          <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
            <Flame className="w-5 h-5" />
            {streaks.currentStreak}d
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">Longest Streak</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 flex items-center gap-1">
            <Trophy className="w-4 h-4 text-indigo-500" />
            {streaks.longestStreak}d
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase text-slate-500">{activeMonthName}</p>
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {monthlySolved}
          </p>
          <p className="text-[10px] text-slate-500">Today ({selectedDate}): {selectedDaySolved}</p>
        </div>
      </div>

      {/* 2027 Goal Progress */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700 dark:text-slate-200">
            2027 Problem-Solving Goal Progress ({totals.total} / {lc.target2027})
          </span>
          <span className="font-mono text-indigo-600 dark:text-indigo-400">{goalPct}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      {/* Full 2027 Green Heatmap */}
      <ContributionHeatmap2027
        title="2027 LeetCode Submission Calendar"
        unitLabel="problems"
        dailyActivity={lc.dailyActivity}
        status={lc.status}
        selectedDate={selectedDate}
        onSelectDate={(ymd) => {
          setSelectedDate(ymd);
          setLogDate(ymd);
        }}
      />

      {/* Manual Entry Forms + Recent Manual Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Manual daily + problem logging */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleLogDay}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Manual Daily Submission Entry
              </h3>
              <DataStatusBadge status="MANUALLY ENTERED" compact />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">2027 Date</label>
                <input
                  type="date"
                  min="2027-01-01"
                  max="2027-12-31"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-emerald-600">Easy</label>
                <input
                  type="number"
                  min={0}
                  value={easyCount}
                  onChange={(e) => setEasyCount(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-amber-500">Medium</label>
                <input
                  type="number"
                  min={0}
                  value={mediumCount}
                  onChange={(e) => setMediumCount(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 text-rose-500">Hard</label>
                <input
                  type="number"
                  min={0}
                  value={hardCount}
                  onChange={(e) => setHardCount(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={dayNote}
                onChange={(e) => setDayNote(e.target.value)}
                placeholder="Topic or reflection note..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                data-testid="leetcode-save-day"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
              >
                <Save className="w-3.5 h-3.5" /> Save Day Counts
              </button>
            </div>
          </form>

          <form
            onSubmit={handleAddProblem}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              Log Specific Solved Problem (Manual)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                required
                value={problemTitle}
                onChange={(e) => setProblemTitle(e.target.value)}
                placeholder="e.g., 322. Coin Change"
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                className="sm:col-span-3 px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic"
                className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
            >
              Add Problem to {logDate}
            </button>
          </form>
        </div>

        {/* Profile Settings + Manual Logs List */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              LeetCode Profile Settings (Local)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">Username</label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">2027 Goal</label>
                <input
                  type="number"
                  min={1}
                  value={targetInput}
                  onChange={(e) => setTargetInput(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Update Profile Metadata
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent Problem Logs
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {lc.recentManualLogs.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No problems logged yet. Add your first problem on the left to start tracking.
                </p>
              ) : (
                lc.recentManualLogs.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.problemTitle}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.date} • {item.difficulty} • {item.topic}
                      </p>
                    </div>
                    <DataStatusBadge
                      status={item.source === 'demo' ? 'DEMO DATA' : 'MANUALLY ENTERED'}
                      compact
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
