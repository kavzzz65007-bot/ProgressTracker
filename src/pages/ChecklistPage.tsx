import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Edit2,
  Filter,
  History,
  Plus,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { ProgressRing } from '../components/common/ProgressRing';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS, TASK_CATEGORIES } from '../data/seedData';
import type { TaskCategory, TaskItem, TaskPriority } from '../types';
import { calculateCompletionPercentage, getTasksProgressForDate } from '../utils/progress';

export const ChecklistPage: React.FC = () => {
  const { workspace, selectedDate, setSelectedDate, addTask, updateTask, deleteTask, toggleTask } =
    useApp();

  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [dateScope, setDateScope] = useState<'selected' | 'all'>('selected');

  // New task form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Coding Practice');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [taskDate, setTaskDate] = useState(selectedDate);
  const [deadline, setDeadline] = useState('20:00');
  const [notes, setNotes] = useState('');

  // Edit modal
  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('Coding Practice');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editDate, setEditDate] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const filteredTasks = useMemo(() => {
    if (!workspace) return [];
    return workspace.tasks.filter((t) => {
      if (tab === 'history') {
        if (!t.completed) return false;
      } else if (dateScope === 'selected' && t.date !== selectedDate) {
        return false;
      }
      if (categoryFilter !== 'ALL' && t.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [workspace, tab, dateScope, selectedDate, categoryFilter]);

  if (!workspace) return null;

  const selectedDayStats = getTasksProgressForDate(workspace.tasks, selectedDate);
  const allCompletedCount = workspace.tasks.filter((t) => t.completed).length;
  const overallPct = calculateCompletionPercentage(allCompletedCount, workspace.tasks.length);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      category,
      priority,
      date: taskDate || selectedDate,
      deadline: deadline || undefined,
      notes: notes.trim() || undefined,
      completed: false,
    });
    setTitle('');
    setNotes('');
  };

  const openEdit = (t: TaskItem) => {
    setEditing(t);
    setEditTitle(t.title);
    setEditCategory(t.category);
    setEditPriority(t.priority);
    setEditDate(t.date);
    setEditDeadline(t.deadline ?? '');
    setEditNotes(t.notes ?? '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editTitle.trim()) return;
    updateTask(editing.id, {
      title: editTitle.trim(),
      category: editCategory,
      priority: editPriority,
      date: editDate,
      deadline: editDeadline || undefined,
      notes: editNotes.trim() || undefined,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Progress Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Daily Checklist &amp; Task Manager
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed tasks automatically sync with your Dashboard and 2027 Calendar.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTab('active')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  tab === 'active'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Active &amp; Daily Tasks
              </button>
              <button
                type="button"
                onClick={() => setTab('history')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  tab === 'history'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                Previous Completed ({allCompletedCount})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProgressRing
              percentage={dateScope === 'selected' ? selectedDayStats.percentage : overallPct}
              colorClass="text-indigo-500"
              label={dateScope === 'selected' ? 'Day %' : 'All %'}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Selected Date (2027)
          </label>
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setTaskDate(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {selectedDayStats.completed}/{selectedDayStats.total} done on {selectedDate}
          </p>
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleAddTask}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4"
      >
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-500" />
          Add New Task
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title (e.g., Practice 2 LinkedIn outreach notes)"
            data-testid="checklist-title-input"
            className="md:col-span-4 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            className="md:col-span-3 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            {TASK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="md:col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
            className="md:col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
          />
          <input
            type="time"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="md:col-span-1 px-2 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes or sub-steps..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <button
            type="submit"
            data-testid="checklist-add-submit"
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold hover:opacity-95 shadow-md shadow-indigo-500/20"
          >
            Add Task
          </button>
        </div>
      </form>

      {/* Filters + Task List */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            {tab === 'active' && (
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setDateScope('selected')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    dateScope === 'selected'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  {selectedDate}
                </button>
                <button
                  type="button"
                  onClick={() => setDateScope('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    dateScope === 'all'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  All 2027 Dates
                </button>
              </div>
            )}

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="ALL">All Categories</option>
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-semibold text-slate-500">
            Showing {filteredTasks.length} task(s)
          </span>
        </div>

        <div className="space-y-2.5">
          {filteredTasks.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No tasks match the current filter.
            </p>
          ) : (
            filteredTasks.map((t) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(t.id)}
                  className="flex items-start gap-3 text-left flex-1 min-w-0"
                >
                  {t.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 space-y-1">
                    <p
                      className={`text-sm font-bold ${
                        t.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {t.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          CATEGORY_COLORS[t.category].badge
                        }`}
                      >
                        {t.category}
                      </span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {t.priority}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {t.date} {t.deadline ? `• ${t.deadline}` : ''}
                      </span>
                    </div>
                    {t.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 pt-0.5">
                        <StickyNote className="w-3 h-3 shrink-0" />
                        <span>{t.notes}</span>
                      </p>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    aria-label="Edit task"
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTask(t.id)}
                    aria-label="Delete task"
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Task">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Title</label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as TaskCategory)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {TASK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Priority</label>
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Date</label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Deadline</label>
              <input
                type="time"
                value={editDeadline}
                onChange={(e) => setEditDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Notes</label>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
            >
              Save Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
