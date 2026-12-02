import React, { useState } from 'react';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS, TASK_CATEGORIES } from '../data/seedData';
import type { TaskCategory } from '../types';
import { getWeekDatesFor, parseYMD, WEEKDAY_NAMES } from '../utils/date2027';
import { computeHabitStreak } from '../utils/progress';

export const HabitTrackerPage: React.FC = () => {
  const { workspace, selectedDate, setSelectedDate, addHabit, toggleHabitDate, deleteHabit } =
    useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Coding Practice');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState(5);

  if (!workspace) return null;

  const weekDates = getWeekDatesFor(selectedDate);

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit({
      name: name.trim(),
      category,
      targetDaysPerWeek,
      color: 'indigo',
    });
    setName('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            2027 Habit Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track daily consistency indicators and streaks for {workspace.profile.displayName}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-500">Focus Week:</label>
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
          />
        </div>
      </div>

      {/* Add Habit */}
      <form
        onSubmit={handleAddHabit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs font-bold mb-1">Habit Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., 45 mins System Design study"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs font-bold mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            {TASK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Days / Week</label>
          <input
            type="number"
            min={1}
            max={7}
            value={targetDaysPerWeek}
            onChange={(e) => setTargetDaysPerWeek(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-500"
          >
            <Plus className="w-4 h-4" /> Add Habit
          </button>
        </div>
      </form>

      {/* Weekly Habit Grid */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm overflow-x-auto">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
              <th className="py-3 pr-4">Habit</th>
              {weekDates.map((d, i) => (
                <th key={d} className="py-3 px-2 text-center">
                  <div>{WEEKDAY_NAMES[i]}</div>
                  <div className="text-[10px] font-mono font-normal">
                    {parseYMD(d).monthIndex + 1}/{parseYMD(d).day}
                  </div>
                </th>
              ))}
              <th className="py-3 px-3 text-center">Streak</th>
              <th className="py-3 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {workspace.habits.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-8 text-center text-xs text-slate-500">
                  No habits added yet. Create your first daily habit above to start tracking streaks!
                </td>
              </tr>
            ) : (
              workspace.habits.map((h) => {
              const streak = computeHabitStreak(h, selectedDate);
              const weekDone = weekDates.filter((d) => h.completedDates[d]).length;
              return (
                <tr key={h.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="py-3.5 pr-4">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{h.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          CATEGORY_COLORS[h.category].badge
                        }`}
                      >
                        {h.category}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {weekDone}/{h.targetDaysPerWeek} this week
                      </span>
                    </div>
                  </td>

                  {weekDates.map((d) => {
                    const checked = Boolean(h.completedDates[d]);
                    return (
                      <td key={d} className="py-3.5 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleHabitDate(h.id, d)}
                          aria-label={`Toggle ${h.name} for ${d}`}
                          className={`w-9 h-9 rounded-xl inline-flex items-center justify-center transition-all ${
                            checked
                              ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                              : 'border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-transparent hover:border-emerald-400'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </td>
                    );
                  })}

                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold">
                      <Flame className="w-3.5 h-3.5" />
                      {streak}d
                    </span>
                  </td>

                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteHabit(h.id)}
                      aria-label={`Delete ${h.name}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
