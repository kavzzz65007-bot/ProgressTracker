import type { ChatMessage, DataStatus, UserWorkspaceState } from '../../types';
import {
  computeGoalsProgress,
  computeLeetCodeTotals,
  computeOverall2027Progress,
  computeStreaksFromActivity,
  getTasksProgressForDate,
} from '../../utils/progress';
import { getDefault2027AnchorDate } from '../../utils/date2027';

export interface IChatbotAdapter {
  getAiConnectionStatus(): DataStatus;
  sendMessage(prompt: string, userState: UserWorkspaceState): Promise<ChatMessage>;
}

export const SUGGESTED_CHAT_QUESTIONS = [
  'How is my daily productivity and task completion today?',
  'What are my pending tasks?',
  'Summarize my LeetCode progress and streaks',
  'How is my GitHub and LinkedIn tracking looking?',
  'What are my 2027 goals and upcoming events?',
  'How can I improve my uploaded resume?',
] as const;

/**
 * Phase 1 Demo Assistant.
 * Strictly reads ONLY the passed `userState` (never accesses the other user's namespace).
 * Future Phase 2+ replacement: POST `/api/ai/chat` with authenticated user context on backend.
 */
export const phase1ChatbotAdapter: IChatbotAdapter = {
  getAiConnectionStatus(): DataStatus {
    return 'NOT CONNECTED';
  },

  async sendMessage(prompt: string, userState: UserWorkspaceState): Promise<ChatMessage> {
    const q = prompt.toLowerCase();
    const anchorDate = getDefault2027AnchorDate();
    const todayTasks = getTasksProgressForDate(userState.tasks, anchorDate);
    const pendingTasks = userState.tasks.filter((t) => !t.completed);
    const completedTasks = userState.tasks.filter((t) => t.completed);
    const lcTotals = computeLeetCodeTotals(userState.leetcode);
    const lcStreaks = computeStreaksFromActivity(userState.leetcode.dailyActivity, anchorDate);
    const ghStats = computeStreaksFromActivity(userState.github.dailyActivity, anchorDate);
    const goalsSummary = computeGoalsProgress(userState.goals);
    const overall2027 = computeOverall2027Progress(userState);

    let reply = '';

    if (q.includes('pending') || q.includes('todo') || q.includes('left')) {
      const topPending = pendingTasks.slice(0, 5);
      reply =
        pendingTasks.length === 0
          ? `[DEMO ASSISTANT] Great news, ${userState.profile.displayName}! You have 0 pending tasks right now.`
          : `[DEMO ASSISTANT] You currently have ${pendingTasks.length} pending task(s) across your 2027 workspace (${completedTasks.length} completed):\n\n` +
            topPending
              .map((t, i) => `${i + 1}. **${t.title}** (${t.category} • ${t.priority.toUpperCase()} • ${t.date})`)
              .join('\n') +
            (pendingTasks.length > 5 ? `\n\n...and ${pendingTasks.length - 5} more in your Daily Checklist.` : '');
    } else if (q.includes('completed') || q.includes('daily') || q.includes('productivity') || q.includes('today')) {
      reply =
        `[DEMO ASSISTANT] Productivity summary for **${userState.profile.displayName}**:\n` +
        `• Active focus date (${anchorDate}): **${todayTasks.completed}/${todayTasks.total}** tasks done (**${todayTasks.percentage}%**)\n` +
        `• Total tasks completed in 2027: **${completedTasks.length}/${userState.tasks.length}**\n` +
        `• Overall 2027 Progress Index: **${overall2027}%**\n\n` +
        `Note: This summary uses your Phase 1 local workspace data only.`;
    } else if (q.includes('leetcode') || q.includes('dsa') || q.includes('problem') || q.includes('streak')) {
      const lcHandle = userState.leetcode.username || 'Not set yet';
      reply =
        `[DEMO ASSISTANT] **LeetCode Tracker (${lcHandle})** — Status: ${userState.leetcode.status} (API: ${userState.leetcode.apiConnectionStatus}):\n` +
        `• Total Solved: **${lcTotals.total}** / ${userState.leetcode.target2027} goal\n` +
        `• Breakdown: Easy **${lcTotals.easy}** | Medium **${lcTotals.medium}** | Hard **${lcTotals.hard}**\n` +
        `• Current Streak: **${lcStreaks.currentStreak} days** | Longest Streak: **${lcStreaks.longestStreak} days**\n\n` +
        `Reminder: Real-time LeetCode syncing is NOT connected in Phase 1; figures reflect manually entered records.`;
    } else if (q.includes('github') || q.includes('linkedin') || q.includes('commit') || q.includes('repo')) {
      const ghHandle = userState.github.username ? `@${userState.github.username}` : 'Not set yet';
      const liHeadline = userState.linkedin.headline || 'Headline not set';
      reply =
        `[DEMO ASSISTANT] Career Platforms for **${userState.profile.displayName}**:\n` +
        `• **GitHub** (\`${ghHandle}\`, API: ${userState.github.apiConnectionStatus}): **${ghStats.totalCount}** logged contributions across **${userState.github.totalRepositories}** tracked repositories.\n` +
        `• **LinkedIn** (${liHeadline}, API: ${userState.linkedin.apiConnectionStatus}): **${userState.linkedin.connectionsCount}** connections, **${userState.linkedin.updates.length}** manually logged updates, **${userState.linkedin.certifications.length}** certifications.\n\n` +
        `Both platforms use manually entered records in Phase 1.`;
    } else if (q.includes('goal') || q.includes('event') || q.includes('calendar') || q.includes('2027')) {
      const nextEvents = userState.events.slice(0, 3);
      reply =
        `[DEMO ASSISTANT] **2027 Goals & Calendar** for ${userState.profile.displayName}:\n` +
        `• Goals completed: **${goalsSummary.completedCount}/${goalsSummary.totalCount}** (Avg progress: **${goalsSummary.averagePercentage}%**)\n` +
        `• Upcoming calendar events (${userState.events.length} total):\n` +
        (nextEvents.length > 0
          ? nextEvents.map((e) => `  - ${e.date}${e.time ? ` ${e.time}` : ''}: **${e.title}**`).join('\n')
          : '  - No events scheduled yet.');
    } else if (q.includes('resume') || q.includes('cv')) {
      const missingSections = userState.resume.sectionsChecklist.filter((s) => !s.present);
      const pendingImprovements = userState.resume.improvementChecklist.filter((i) => !i.completed);
      reply =
        `[DEMO ASSISTANT] **Resume Status** (${userState.resume.targetRole || 'Target role not set'}):\n` +
        `• Uploaded file: ${userState.resume.fileName ? `**${userState.resume.fileName}** (${userState.resume.fileType})` : 'None uploaded yet'}\n` +
        `• Missing sections flagged: **${missingSections.length}** (${missingSections.map((s) => s.sectionName).join(', ') || 'None'})\n` +
        `• Remaining checklist improvements: **${pendingImprovements.length}**\n\n` +
        `Note: AI-powered resume scoring is NOT connected in Phase 1. Use the Resume Analyzer checklist to refine your structure.`;
    } else {
      reply =
        `[DEMO ASSISTANT] Hello **${userState.profile.displayName}**! I am the Phase 1 demo assistant (no external LLM API is connected yet).\n\n` +
        `I can summarize your personal workspace right now:\n` +
        `• Tasks: **${completedTasks.length}** completed, **${pendingTasks.length}** pending\n` +
        `• LeetCode: **${lcTotals.total}** logged problems\n` +
        `• GitHub: **${ghStats.totalCount}** logged contributions\n` +
        `• Goals: **${goalsSummary.averagePercentage}%** average progress\n\n` +
        `Try one of the suggested questions below to inspect a specific area!`;
    }

    return {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      role: 'assistant',
      content: reply,
      timestamp: new Date().toISOString(),
      isDemoResponse: true,
    };
  },
};
