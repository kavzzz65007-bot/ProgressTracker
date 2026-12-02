import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  Code2,
  Flame,
  GitBranch,
  Linkedin,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { DataStatusBadge } from '../components/common/DataStatusBadge';
import { ProgressRing } from '../components/common/ProgressRing';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS } from '../data/seedData';
import { MONTH_NAMES, getDefault2027AnchorDate, parseYMD } from '../utils/date2027';
import {
  calculateCompletionPercentage,
  computeGoalsProgress,
  computeLeetCodeTotals,
  computeOverall2027Progress,
  computeStreaksFromActivity,
  getMonthlyTasksProgress,
  getTasksProgressForDate,
} from '../utils/progress';

export const DashboardPage: React.FC = () => {
  const { workspace, setActivePage, selectedDate, toggleTask, openConnectionWarning } = useApp();
  const [liveTime, setLiveTime] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setLiveTime(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!workspace) return null;

  const anchorDate = selectedDate || getDefault2027AnchorDate();
  const anchorMonthPrefix = anchorDate.slice(0, 7);
  const anchorMonthName = MONTH_NAMES[parseYMD(anchorDate).monthIndex];

  const todayStats = getTasksProgressForDate(workspace.tasks, anchorDate);
  const monthlyStats = getMonthlyTasksProgress(workspace.tasks, anchorMonthPrefix);
  const overall2027Pct = computeOverall2027Progress(workspace);

  const lcTotals = computeLeetCodeTotals(workspace.leetcode);
  const lcStreaks = computeStreaksFromActivity(workspace.leetcode.dailyActivity, anchorDate);
  const ghStreaks = computeStreaksFromActivity(workspace.github.dailyActivity, anchorDate);
  const goalsStats = computeGoalsProgress(workspace.goals);

  const todayTasksList = workspace.tasks.filter((t) => t.date === anchorDate);
  const weeklyGoals = workspace.goals.filter(
    (g) => g.timeframe === 'weekly' || g.timeframe === 'monthly'
  );
  const displayGoals = weeklyGoals.length > 0 ? weeklyGoals : workspace.goals.slice(0, 3);
  const upcomingEvents = [...workspace.events]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Welcome message + 2. Current date & time + 12. Overall 2027 Progress */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 sm:p-7 text-white shadow-xl shadow-indigo-500/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>2027 Personal Productivity Workspace</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {workspace.profile.displayName}!
            </h2>
            <p className="text-sm text-indigo-100 max-w-2xl">{workspace.profile.bio}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-indigo-100">
              <span className="px-3 py-1.5 rounded-xl bg-black/20 font-medium">
                Live Clock:{' '}
                <strong className="font-mono text-white">
                  {liveTime.toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  • {liveTime.toLocaleTimeString()}
                </strong>
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-black/20 font-medium">
                Active 2027 Focus Date: <strong className="text-white">{anchorDate}</strong>
              </span>
            </div>
          </div>

          {/* 12. Overall 2027 Progress */}
          <div className="flex items-center gap-5 rounded-2xl bg-white/15 backdrop-blur-md p-4 sm:p-5 border border-white/20 shrink-0">
            <ProgressRing
              percentage={overall2027Pct}
              size={88}
              strokeWidth={8}
              label="2027 Index"
              colorClass="text-emerald-300"
            />
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                Overall 2027 Progress
              </p>
              <p className="text-lg font-extrabold text-white">{overall2027Pct}% Complete</p>
              <button
                type="button"
                onClick={() => setActivePage('goals')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-200 hover:text-white transition-colors"
              >
                <span>Inspect 2027 Goals</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Daily overview, 4. Today's task %, 5. Monthly productivity progress */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Today&apos;s Task Completion
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {todayStats.completed}/{todayStats.total} Tasks
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Focus date: {anchorDate} • {todayStats.pending} pending
            </p>
            <button
              type="button"
              onClick={() => setActivePage('checklist')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
            >
              Open Daily Checklist <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ProgressRing percentage={todayStats.percentage} colorClass="text-indigo-500" />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {anchorMonthName} 2027 Progress
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {monthlyStats.completed}/{monthlyStats.total} Done
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly productivity completion rate
            </p>
            <button
              type="button"
              onClick={() => setActivePage('calendar')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline pt-1"
            >
              Open 2027 Calendar <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ProgressRing percentage={monthlyStats.percentage} colorClass="text-violet-500" />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Daily Productivity Overview
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {workspace.habits.filter((h) => h.completedDates[anchorDate]).length}/
              {workspace.habits.length} Habits
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {goalsStats.completedCount}/{goalsStats.totalCount} goals reached
            </p>
            <button
              type="button"
              onClick={() => setActivePage('habits')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline pt-1"
            >
              Track Daily Habits <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ProgressRing
            percentage={calculateCompletionPercentage(
              workspace.habits.filter((h) => h.completedDates[anchorDate]).length,
              workspace.habits.length
            )}
            colorClass="text-emerald-500"
          />
        </div>
      </section>

      {/* 6. LeetCode streak overview, 7. GitHub activity overview, 8. LinkedIn activity overview */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LeetCode */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">LeetCode Streak</h3>
                <p className="text-[11px] font-mono text-slate-500">
                  {workspace.leetcode.username ? `@${workspace.leetcode.username}` : 'Handle not set'}
                </p>
              </div>
            </div>
            <DataStatusBadge status={workspace.leetcode.status} compact />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{lcTotals.total}</p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Solved</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4" />
                {lcStreaks.currentStreak}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Streak</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {lcStreaks.longestStreak}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Best</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => openConnectionWarning('LeetCode API', 'Phase 1 uses local demo/manual records only.')}
              className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              API: {workspace.leetcode.apiConnectionStatus}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('leetcode')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View 2027 Graph <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* GitHub */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <GitBranch className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">GitHub Activity</h3>
                <p className="text-[11px] font-mono text-slate-500">
                  {workspace.github.username ? `@${workspace.github.username}` : 'Handle not set'}
                </p>
              </div>
            </div>
            <DataStatusBadge status={workspace.github.status} compact />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{ghStreaks.totalCount}</p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Contributions</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {workspace.github.totalRepositories}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Repos</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {ghStreaks.activeDays}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Active Days</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => openConnectionWarning('GitHub OAuth', 'Connect GitHub via backend OAuth in Phase 2+.')}
              className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              API: {workspace.github.apiConnectionStatus}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('github')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open GitHub Tracker <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* LinkedIn */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Linkedin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">LinkedIn Activity</h3>
                <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                  {workspace.linkedin.fullName}
                </p>
              </div>
            </div>
            <DataStatusBadge status={workspace.linkedin.status} compact />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {workspace.linkedin.connectionsCount}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Connections</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-sky-600 dark:text-sky-400">
                {workspace.linkedin.updates.length}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Logged Logs</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {workspace.linkedin.certifications.length}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 uppercase">Certs</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => openConnectionWarning('LinkedIn API', 'Live LinkedIn posts & metrics require restricted OAuth partner scopes.')}
              className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              API: {workspace.linkedin.apiConnectionStatus}
            </button>
            <button
              type="button"
              onClick={() => setActivePage('linkedin')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open LinkedIn Tracker <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Today's Focus Tasks + 9. Weekly Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Today's Tasks Quick Check */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-500" />
              Focus Date Tasks ({anchorDate})
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('checklist')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Manage All
            </button>
          </div>

          {todayTasksList.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No tasks scheduled for {anchorDate}. Add one in Daily Checklist or Calendar.
            </p>
          ) : (
            <div className="space-y-2">
              {todayTasksList.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {task.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span
                      className={`text-sm font-medium truncate ${
                        task.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      CATEGORY_COLORS[task.category].badge
                    }`}
                  >
                    {task.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 9. Weekly Goals */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-violet-500" />
              Weekly &amp; Active Goals
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('goals')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View All Goals
            </button>
          </div>

          {displayGoals.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No goals created yet. Add your first 2027 goal in My Goals.
            </p>
          ) : (
            <div className="space-y-3">
              {displayGoals.map((goal) => {
                const pct = Math.min(
                  100,
                  calculateCompletionPercentage(goal.currentValue, goal.targetValue)
                );
                return (
                  <div
                    key={goal.id}
                    className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{goal.title}</p>
                      <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {goal.currentValue}/{goal.targetValue} {goal.unit} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 10. Upcoming Events + 11. Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-sky-500" />
              Upcoming 2027 Events
            </h3>
            <button
              type="button"
              onClick={() => setActivePage('calendar')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open Calendar
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No upcoming events scheduled.</p>
          ) : (
            <div className="space-y-2">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ev.date} {ev.time ? `• ${ev.time}` : ''} • {ev.type}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      CATEGORY_COLORS[ev.category].badge
                    }`}
                  >
                    {ev.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Recent Activity Feed
            </h3>
            <span className="text-[11px] text-slate-400">{workspace.profile.displayName} only</span>
          </div>
          {workspace.recentActivity.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No activity recorded yet. Start by adding a task, habit, or platform log.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {workspace.recentActivity.slice(0, 6).map((act) => (
                <div
                  key={act.id}
                  className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {act.module}
                    </span>
                    <p className="text-xs text-slate-800 dark:text-slate-200">{act.description}</p>
                  </div>
                  <DataStatusBadge
                    status={act.source === 'demo' ? 'DEMO DATA' : 'MANUALLY ENTERED'}
                    compact
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
