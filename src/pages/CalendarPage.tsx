import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Edit2,
  Plus,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS, TASK_CATEGORIES } from '../data/seedData';
import type { EventType, TaskCategory, TaskItem, TaskPriority } from '../types';
import {
  MONTH_NAMES,
  SHORT_MONTH_NAMES,
  WEEKDAY_NAMES,
  YEAR_2027,
  formatReadableDate,
  formatYMD,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getRealTodayYMD,
  getWeekDatesFor,
  parseYMD,
  shiftYMD,
} from '../utils/date2027';
import { getTasksProgressForDate } from '../utils/progress';

type CalendarViewMode = 'month' | 'week' | 'day';

export const CalendarPage: React.FC = () => {
  const {
    workspace,
    selectedDate,
    setSelectedDate,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addEvent,
    deleteEvent,
    toggleEvent,
  } = useApp();

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const parsed = parseYMD(selectedDate.startsWith('2027-') ? selectedDate : '2027-01-15');
  const [activeMonthIndex, setActiveMonthIndex] = useState<number>(parsed.monthIndex);

  // Add/Edit Task modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('Coding Practice');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskDeadline, setTaskDeadline] = useState('18:00');

  // Add Event modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('10:00');
  const [eventType, setEventType] = useState<EventType>('personal');
  const [eventCategory, setEventCategory] = useState<TaskCategory>('Personal Development');
  const [eventDesc, setEventDesc] = useState('');

  const realToday = getRealTodayYMD();

  const monthCells = useMemo(() => {
    const firstDay = getFirstWeekdayOfMonth(YEAR_2027, activeMonthIndex);
    const daysCount = getDaysInMonth(YEAR_2027, activeMonthIndex);
    const cells: Array<string | null> = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysCount; d++) cells.push(formatYMD(YEAR_2027, activeMonthIndex, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [activeMonthIndex]);

  const weekDates = useMemo(() => getWeekDatesFor(selectedDate), [selectedDate]);

  if (!workspace) return null;

  const dayTasks = workspace.tasks.filter((t) => t.date === selectedDate);
  const dayEvents = workspace.events.filter((e) => e.date === selectedDate);
  const dayProgress = getTasksProgressForDate(workspace.tasks, selectedDate);

  const handleSelectDate = (ymd: string) => {
    setSelectedDate(ymd);
    if (ymd.startsWith('2027-')) {
      setActiveMonthIndex(parseYMD(ymd).monthIndex);
    }
  };

  const handleMonthChange = (newMonth: number) => {
    const clamped = Math.max(0, Math.min(11, newMonth));
    setActiveMonthIndex(clamped);
    setSelectedDate(formatYMD(YEAR_2027, clamped, 1));
  };

  const openAddTask = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskCategory('Coding Practice');
    setTaskPriority('medium');
    setTaskDeadline('18:00');
    setTaskModalOpen(true);
  };

  const openEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description ?? '');
    setTaskCategory(task.category);
    setTaskPriority(task.priority);
    setTaskDeadline(task.deadline ?? '');
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    if (editingTask) {
      updateTask(editingTask.id, {
        title: taskTitle.trim(),
        description: taskDesc.trim() || undefined,
        category: taskCategory,
        priority: taskPriority,
        deadline: taskDeadline || undefined,
      });
    } else {
      addTask({
        title: taskTitle.trim(),
        description: taskDesc.trim() || undefined,
        category: taskCategory,
        priority: taskPriority,
        date: selectedDate,
        deadline: taskDeadline || undefined,
        completed: false,
      });
    }
    setTaskModalOpen(false);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    addEvent({
      title: eventTitle.trim(),
      date: selectedDate,
      time: eventTime || undefined,
      type: eventType,
      category: eventCategory,
      description: eventDesc.trim() || undefined,
    });
    setEventTitle('');
    setEventDesc('');
    setEventModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header & Controls */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Complete 2027 Calendar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real Today: <span className="font-mono">{realToday}</span> • Selected 2027 Date:{' '}
                <strong className="text-indigo-600 dark:text-indigo-400">{selectedDate}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode switcher */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {(['month', 'week', 'day'] as CalendarViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                    viewMode === mode
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {realToday.startsWith('2027-') && (
              <button
                type="button"
                onClick={() => handleSelectDate(realToday)}
                className="px-3 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
              >
                Today
              </button>
            )}
          </div>
        </div>

        {/* 12-Month Navigation Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleMonthChange(activeMonthIndex - 1)}
            disabled={activeMonthIndex === 0}
            aria-label="Previous month"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {SHORT_MONTH_NAMES.map((mName, idx) => (
              <button
                key={mName}
                type="button"
                onClick={() => handleMonthChange(idx)}
                data-testid={`month-btn-${idx}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                  activeMonthIndex === idx
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {mName}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleMonthChange(activeMonthIndex + 1)}
            disabled={activeMonthIndex === 11}
            aria-label="Next month"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar Left (7 cols) + Detailed Daily Checklist Right (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
          {viewMode === 'month' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {MONTH_NAMES[activeMonthIndex]} 2027
                </h3>
                <span className="text-xs text-slate-500">Click any date to inspect checklist</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                {WEEKDAY_NAMES.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map((ymd, idx) => {
                  if (!ymd) {
                    return <div key={`empty_${idx}`} className="h-20 sm:h-24 rounded-xl bg-slate-50/40 dark:bg-slate-950/30" />;
                  }
                  const dayNum = parseYMD(ymd).day;
                  const tasksForCell = workspace.tasks.filter((t) => t.date === ymd);
                  const eventsForCell = workspace.events.filter((e) => e.date === ymd);
                  const doneCount = tasksForCell.filter((t) => t.completed).length;
                  const isSelected = selectedDate === ymd;
                  const isRealToday = realToday === ymd;

                  return (
                    <button
                      key={ymd}
                      type="button"
                      onClick={() => handleSelectDate(ymd)}
                      data-testid={`cal-day-${ymd}`}
                      className={`h-20 sm:h-24 rounded-xl border p-1.5 sm:p-2 text-left flex flex-col justify-between transition-all ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-500/40'
                          : isRealToday
                          ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                          : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`text-xs font-bold ${
                            isSelected
                              ? 'text-indigo-700 dark:text-indigo-300'
                              : isRealToday
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {dayNum}
                        </span>
                        {tasksForCell.length > 0 && (
                          <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                            {doneCount}/{tasksForCell.length}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 w-full overflow-hidden">
                        {tasksForCell.slice(0, 2).map((t) => (
                          <div key={t.id} className="flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${CATEGORY_COLORS[t.category].dot}`} />
                            <span
                              className={`text-[10px] truncate ${
                                t.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {t.title}
                            </span>
                          </div>
                        ))}
                        {eventsForCell.length > 0 && (
                          <span className="block text-[9px] font-semibold text-sky-600 dark:text-sky-400 truncate">
                            +{eventsForCell.length} event{eventsForCell.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'week' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Week of {weekDates[0]}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectDate(shiftYMD(selectedDate, -7))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Prev Week
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDate(shiftYMD(selectedDate, 7))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Next Week
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {weekDates.map((ymd) => {
                  const prog = getTasksProgressForDate(workspace.tasks, ymd);
                  const evs = workspace.events.filter((e) => e.date === ymd);
                  const isSelected = ymd === selectedDate;
                  return (
                    <button
                      key={ymd}
                      type="button"
                      onClick={() => handleSelectDate(ymd)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {formatReadableDate(ymd)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {prog.completed}/{prog.total} tasks completed • {evs.length} event(s)
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                        {prog.percentage}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'day' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {formatReadableDate(selectedDate)}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectDate(shiftYMD(selectedDate, -1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Prev Day
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDate(shiftYMD(selectedDate, 1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Next Day
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect and manage all tasks and events for {selectedDate} in the Daily Checklist panel.
              </p>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Daily Progress: {dayProgress.completed}/{dayProgress.total} ({dayProgress.percentage}%)
                </p>
                <div className="h-2.5 mt-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                    style={{ width: `${dayProgress.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Detailed Daily Checklist & Events Panel */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Selected Date Checklist
              </p>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {formatReadableDate(selectedDate)}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openAddTask}
                data-testid="calendar-add-task"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Task
              </button>
              <button
                type="button"
                onClick={() => setEventModalOpen(true)}
                data-testid="calendar-add-event"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" /> Event
              </button>
            </div>
          </div>

          {/* Daily progress bar */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 dark:text-slate-300">
                Completed: {dayProgress.completed} • Pending: {dayProgress.pending}
              </span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {dayProgress.percentage}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                style={{ width: `${dayProgress.percentage}%` }}
              />
            </div>
          </div>

          {/* Tasks list */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Tasks ({dayTasks.length})
            </h4>
            {dayTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No tasks for {selectedDate} yet.</p>
            ) : (
              dayTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            CATEGORY_COLORS[task.category].badge
                          }`}
                        >
                          {task.category}
                        </span>
                        <span className="text-[10px] font-mono uppercase text-slate-500">
                          {task.priority}
                        </span>
                        {task.deadline && (
                          <span className="text-[10px] text-slate-500">Due {task.deadline}</span>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditTask(task)}
                      aria-label="Edit task"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Events list */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Events &amp; Reminders ({dayEvents.length})
            </h4>
            {dayEvents.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No events or reminders on this date.</p>
            ) : (
              dayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl border border-sky-200/70 dark:border-sky-900/50 bg-sky-50/40 dark:bg-sky-950/20 flex items-start justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleEvent(ev.id)}
                    className="text-left flex-1 min-w-0"
                  >
                    <p
                      className={`text-xs font-bold ${
                        ev.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ev.time ? `${ev.time} • ` : ''}
                      {ev.type.toUpperCase()} • {ev.category}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEvent(ev.id)}
                    aria-label="Delete event"
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title={editingTask ? 'Edit Task' : `Add Task for ${selectedDate}`}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Task Title
            </label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g., Solve 2 Dynamic Programming problems"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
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
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Deadline Time (Optional)
            </label>
            <input
              type="time"
              value={taskDeadline}
              onChange={(e) => setTaskDeadline(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Event Modal */}
      <Modal
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={`Add Event / Reminder for ${selectedDate}`}
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Event Title
            </label>
            <input
              type="text"
              required
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="e.g., Mock Technical Interview"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Event Type
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="personal">Personal Event</option>
                <option value="reminder">Reminder</option>
                <option value="deadline">Deadline</option>
                <option value="milestone">Milestone</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Time
              </label>
              <input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={eventCategory}
              onChange={(e) => setEventCategory(e.target.value as TaskCategory)}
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
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              value={eventDesc}
              onChange={(e) => setEventDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
            >
              Save Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
