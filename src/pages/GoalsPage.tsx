import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Target, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS, TASK_CATEGORIES } from '../data/seedData';
import type { GoalItem, TaskCategory } from '../types';
import { calculateCompletionPercentage, computeGoalsProgress } from '../utils/progress';

export const GoalsPage: React.FC = () => {
  const { workspace, addGoal, updateGoalProgress, toggleGoalCompleted, deleteGoal } = useApp();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Projects');
  const [timeframe, setTimeframe] = useState<GoalItem['timeframe']>('annual-2027');
  const [targetValue, setTargetValue] = useState(10);
  const [unit, setUnit] = useState('items');
  const [dueDate, setDueDate] = useState('2027-12-31');

  if (!workspace) return null;

  const summary = computeGoalsProgress(workspace.goals);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({
      title: title.trim(),
      category,
      timeframe,
      currentValue: 0,
      targetValue: Math.max(1, Number(targetValue)),
      unit: unit.trim() || 'units',
      dueDate,
    });
    setTitle('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-violet-500" />
            My 2027 Goals — {workspace.profile.displayName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {summary.completedCount}/{summary.totalCount} goals completed • {summary.averagePercentage}% average completion
          </p>
        </div>
      </div>

      {/* Add Goal */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-3">
          <label className="block text-xs font-bold mb-1">Goal Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Build 3 Production SaaS Apps"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          >
            {TASK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Timeframe</label>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as GoalItem['timeframe'])}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="annual-2027">Annual 2027</option>
          </select>
        </div>
        <div className="sm:col-span-1">
          <label className="block text-xs font-bold mb-1">Target</label>
          <input
            type="number"
            min={1}
            value={targetValue}
            onChange={(e) => setTargetValue(Number(e.target.value))}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-xs font-bold mb-1">Unit</label>
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Due Date</label>
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
          />
        </div>
        <div className="sm:col-span-1">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-500"
          >
            <Plus className="w-4 h-4" /> Add Goal
          </button>
        </div>
      </form>

      {/* Goals Grid */}
      {workspace.goals.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500">
          No 2027 goals created yet. Add your first goal above to start tracking progress!
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {workspace.goals.map((g) => {
          const pct = Math.min(100, calculateCompletionPercentage(g.currentValue, g.targetValue));
          return (
            <div
              key={g.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleGoalCompleted(g.id)}
                  className="flex items-start gap-2.5 text-left"
                >
                  {g.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        g.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {g.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          CATEGORY_COLORS[g.category].badge
                        }`}
                      >
                        {g.category}
                      </span>
                      <span className="text-[10px] uppercase font-mono text-slate-500">
                        {g.timeframe} • Due {g.dueDate}
                      </span>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteGoal(g.id)}
                  aria-label="Delete goal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span>
                    {g.currentValue} / {g.targetValue} {g.unit}
                  </span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500">Adjust Progress:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateGoalProgress(g.id, Math.max(0, g.currentValue - 1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => updateGoalProgress(g.id, g.currentValue + 1)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
