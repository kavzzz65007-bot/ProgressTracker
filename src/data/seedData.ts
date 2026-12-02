import type { TaskCategory, UserId, UserWorkspaceState } from '../types';
import { USER_PROFILES } from '../services/adapters/authAdapter';

export const TASK_CATEGORIES: TaskCategory[] = [
  'Coding Practice',
  'LeetCode',
  'GitHub',
  'LinkedIn',
  'Learning',
  'College',
  'Personal Development',
  'Projects',
  'Other Activities',
];

export const CATEGORY_COLORS: Record<
  TaskCategory,
  { badge: string; dot: string; border: string }
> = {
  'Coding Practice': {
    badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    dot: 'bg-indigo-500',
    border: 'border-indigo-300 dark:border-indigo-800',
  },
  LeetCode: {
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
    dot: 'bg-amber-500',
    border: 'border-amber-300 dark:border-amber-800',
  },
  GitHub: {
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    border: 'border-emerald-300 dark:border-emerald-800',
  },
  LinkedIn: {
    badge: 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    dot: 'bg-sky-500',
    border: 'border-sky-300 dark:border-sky-800',
  },
  Learning: {
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300',
    dot: 'bg-purple-500',
    border: 'border-purple-300 dark:border-purple-800',
  },
  College: {
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
    dot: 'bg-rose-500',
    border: 'border-rose-300 dark:border-rose-800',
  },
  'Personal Development': {
    badge: 'bg-teal-100 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
    dot: 'bg-teal-500',
    border: 'border-teal-300 dark:border-teal-800',
  },
  Projects: {
    badge: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/70 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-500',
    border: 'border-fuchsia-300 dark:border-fuchsia-800',
  },
  'Other Activities': {
    badge: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    dot: 'bg-slate-500',
    border: 'border-slate-300 dark:border-slate-700',
  },
};

export function createSeedWorkspace(userId: UserId): UserWorkspaceState {
  if (userId !== 'person1' && userId !== 'person2') {
    throw new Error(`Unsupported userId: ${String(userId)}`);
  }

  const profile = USER_PROFILES[userId];

  return {
    profile: { ...profile },
    tasks: [],
    events: [],
    habits: [],
    leetcode: {
      username: '',
      target2027: 300,
      status: 'NOT CONNECTED',
      apiConnectionStatus: 'NOT CONNECTED',
      dailyActivity: {},
      recentManualLogs: [],
    },
    github: {
      username: '',
      totalRepositories: 0,
      publicRepositories: 0,
      status: 'NOT CONNECTED',
      apiConnectionStatus: 'NOT CONNECTED',
      dailyActivity: {},
      commitLogs: [],
      repoChecklist: [],
    },
    linkedin: {
      fullName: profile.displayName,
      headline: '',
      profileUrl: '',
      connectionsCount: 0,
      networkingGoal2027: 500,
      postsGoal2027: 24,
      status: 'NOT CONNECTED',
      apiConnectionStatus: 'NOT CONNECTED',
      updates: [],
      certifications: [],
      checklist: [],
    },
    resume: {
      fileName: null,
      fileType: null,
      fileSizeBytes: null,
      uploadedAt: null,
      targetRole: '',
      status: 'NOT CONNECTED',
      aiConnectionStatus: 'NOT CONNECTED',
      skills: [],
      sectionsChecklist: [
        {
          id: 'rs1',
          sectionName: 'Header & Contact Links (GitHub/LinkedIn)',
          present: false,
          recommendation: 'Include clickable HTTPS links without full raw URL clutter.',
        },
        {
          id: 'rs2',
          sectionName: 'Education & Relevant Coursework',
          present: false,
          recommendation: 'List expected graduation year and academic highlights.',
        },
        {
          id: 'rs3',
          sectionName: 'Technical Skills Categorized',
          present: false,
          recommendation: 'Group by Languages, Frameworks, Databases, and Tools.',
        },
        {
          id: 'rs4',
          sectionName: 'Quantified Project Impact',
          present: false,
          recommendation: 'Add latency, throughput, or user impact metrics to each project bullet.',
        },
        {
          id: 'rs5',
          sectionName: 'Experience / Leadership',
          present: false,
          recommendation: 'Include internships, research, or open-source maintainer work.',
        },
      ],
      improvementChecklist: [
        {
          id: 'ri1',
          title: 'Keep resume strictly to 1 page for early-career roles',
          category: 'formatting',
          completed: false,
        },
        {
          id: 'ri2',
          title: 'Start every bullet with a strong action verb',
          category: 'content',
          completed: false,
        },
        {
          id: 'ri3',
          title: 'Export as ATS-readable PDF (avoid multi-column tables)',
          category: 'structure',
          completed: false,
        },
        {
          id: 'ri4',
          title: 'Quantify at least 3 technical outcomes with metrics',
          category: 'impact',
          completed: false,
        },
      ],
      validationNotes: ['Upload a .pdf or .docx resume to run local validation and track improvements.'],
    },
    chatHistory: [
      {
        id: `${userId}_chat_welcome`,
        role: 'assistant',
        content: `Welcome **${profile.displayName}**! Your 2027 workspace starts fresh at **0%**. Add your daily tasks, habits, LeetCode, GitHub, LinkedIn, and goals, and ask me anytime for a workspace summary.`,
        timestamp: new Date().toISOString(),
        isDemoResponse: true,
      },
    ],
    goals: [],
    recentActivity: [],
    notifications: [
      {
        id: `${userId}_welcome_notif`,
        title: `Welcome, ${profile.displayName}!`,
        message:
          'All progress starts at 0. Enter your LeetCode, GitHub, and LinkedIn handles and log daily progress, or connect backend APIs in Phase 2+.',
        timestamp: new Date().toISOString(),
        read: false,
        type: 'info',
      },
    ],
  };
}
