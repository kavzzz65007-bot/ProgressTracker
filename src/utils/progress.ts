import type {
  DailyPlatformEntry,
  GoalItem,
  HabitItem,
  LeetCodeData,
  TaskItem,
  UserWorkspaceState,
} from '../types';
import { getAllDaysIn2027 } from './date2027';

export function calculateCompletionPercentage(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((completed / total) * 100);
}

export function getTasksProgressForDate(tasks: TaskItem[], date: string) {
  const dayTasks = tasks.filter((t) => t.date === date);
  const completed = dayTasks.filter((t) => t.completed).length;
  return {
    total: dayTasks.length,
    completed,
    pending: dayTasks.length - completed,
    percentage: calculateCompletionPercentage(completed, dayTasks.length),
  };
}

export function getMonthlyTasksProgress(tasks: TaskItem[], yearMonthPrefix: string) {
  const monthTasks = tasks.filter((t) => t.date.startsWith(yearMonthPrefix));
  const completed = monthTasks.filter((t) => t.completed).length;
  return {
    total: monthTasks.length,
    completed,
    pending: monthTasks.length - completed,
    percentage: calculateCompletionPercentage(completed, monthTasks.length),
  };
}

export function getYearly2027TasksProgress(tasks: TaskItem[]) {
  const yearTasks = tasks.filter((t) => t.date.startsWith('2027-'));
  const completed = yearTasks.filter((t) => t.completed).length;
  return {
    total: yearTasks.length,
    completed,
    pending: yearTasks.length - completed,
    percentage: calculateCompletionPercentage(completed, yearTasks.length),
  };
}

export function computeStreaksFromActivity(
  dailyActivity: Record<string, DailyPlatformEntry>,
  referenceDate?: string
): { currentStreak: number; longestStreak: number; activeDays: number; totalCount: number } {
  const allDays = getAllDaysIn2027();
  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;
  let totalCount = 0;

  for (const day of allDays) {
    const entry = dailyActivity[day];
    if (entry && entry.count > 0) {
      running += 1;
      activeDays += 1;
      totalCount += entry.count;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Current streak ending at referenceDate (or the latest active day <= referenceDate)
  let currentStreak = 0;
  const limitDate = referenceDate && referenceDate.startsWith('2027-') ? referenceDate : '2027-12-31';
  const eligibleDays = allDays.filter((d) => d <= limitDate);

  // Check consecutive days ending at limitDate (or if limitDate has 0, check yesterday of limitDate)
  let idx = eligibleDays.length - 1;
  if (idx >= 0 && (!dailyActivity[eligibleDays[idx]] || dailyActivity[eligibleDays[idx]].count === 0)) {
    // If today has 0 yet, check up to yesterday if yesterday had activity
    if (idx - 1 >= 0 && dailyActivity[eligibleDays[idx - 1]]?.count > 0) {
      idx = idx - 1;
    } else {
      idx = -1;
    }
  }
  while (idx >= 0) {
    const entry = dailyActivity[eligibleDays[idx]];
    if (entry && entry.count > 0) {
      currentStreak += 1;
      idx -= 1;
    } else {
      break;
    }
  }

  return { currentStreak, longestStreak, activeDays, totalCount };
}

export function computeLeetCodeTotals(leetcode: LeetCodeData) {
  let total = 0;
  let easy = 0;
  let medium = 0;
  let hard = 0;

  for (const entry of Object.values(leetcode.dailyActivity)) {
    if (entry.count > 0) {
      total += entry.count;
      easy += entry.easy ?? 0;
      medium += entry.medium ?? 0;
      hard += entry.hard ?? 0;
    }
  }

  return { total, easy, medium, hard };
}

export function computeHabitStreak(habit: HabitItem, anchorDate: string): number {
  const allDays = getAllDaysIn2027().filter((d) => d <= anchorDate);
  let streak = 0;
  let idx = allDays.length - 1;

  if (idx >= 0 && !habit.completedDates[allDays[idx]]) {
    if (idx - 1 >= 0 && habit.completedDates[allDays[idx - 1]]) {
      idx -= 1;
    } else {
      return 0;
    }
  }

  while (idx >= 0) {
    if (habit.completedDates[allDays[idx]]) {
      streak += 1;
      idx -= 1;
    } else {
      break;
    }
  }
  return streak;
}

export function computeOverall2027Progress(state: UserWorkspaceState): number {
  const taskStats = getYearly2027TasksProgress(state.tasks);
  const goalsStats = computeGoalsProgress(state.goals);
  const lcTotals = computeLeetCodeTotals(state.leetcode);
  const lcPct = Math.min(100, calculateCompletionPercentage(lcTotals.total, state.leetcode.target2027));

  const weights: number[] = [];
  if (taskStats.total > 0) weights.push(taskStats.percentage);
  if (state.goals.length > 0) weights.push(goalsStats.averagePercentage);
  if (state.leetcode.target2027 > 0) weights.push(lcPct);

  if (weights.length === 0) return 0;
  return Math.round(weights.reduce((acc, v) => acc + v, 0) / weights.length);
}

export function computeGoalsProgress(goals: GoalItem[]) {
  if (goals.length === 0) {
    return { completedCount: 0, totalCount: 0, averagePercentage: 0 };
  }
  const completedCount = goals.filter((g) => g.completed || g.currentValue >= g.targetValue).length;
  const sumPct = goals.reduce((acc, g) => {
    const pct = Math.min(100, calculateCompletionPercentage(g.currentValue, g.targetValue));
    return acc + pct;
  }, 0);
  return {
    completedCount,
    totalCount: goals.length,
    averagePercentage: Math.round(sumPct / goals.length),
  };
}
