import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createSeedWorkspace } from '../data/seedData';
import { phase1AuthAdapter } from '../services/adapters/authAdapter';
import { phase1ChatbotAdapter } from '../services/adapters/chatbotAdapter';
import { phase1DatabaseAdapter } from '../services/adapters/databaseAdapter';
import { phase1ResumeAdapter } from '../services/adapters/resumeAdapter';
import { loadThemePreference, saveThemePreference } from '../services/storage';
import type {
  ActivityFeedItem,
  CalendarEvent,
  ChatMessage,
  GoalItem,
  HabitItem,
  LinkedInUpdate,
  NavPageId,
  TaskItem,
  UserId,
  UserProfile,
  UserWorkspaceState,
} from '../types';
import { getDefault2027AnchorDate } from '../utils/date2027';

interface ConnectionWarningState {
  open: boolean;
  platformLabel: string;
  details?: string;
}

interface AppContextValue {
  activeUserId: UserId | null;
  workspace: UserWorkspaceState | null;
  activePage: NavPageId;
  setActivePage: (page: NavPageId) => void;
  selectedDate: string;
  setSelectedDate: (ymd: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  connectionWarning: ConnectionWarningState;
  openConnectionWarning: (platformLabel: string, details?: string) => void;
  closeConnectionWarning: () => void;
  login: (userId: UserId, passcode: string) => Promise<void>;
  logout: () => Promise<void>;

  // Tasks
  addTask: (input: Omit<TaskItem, 'id' | 'userId' | 'createdAt' | 'source'>) => void;
  updateTask: (taskId: string, patch: Partial<TaskItem>) => void;
  deleteTask: (taskId: string) => void;
  toggleTask: (taskId: string) => void;

  // Events
  addEvent: (input: Omit<CalendarEvent, 'id' | 'userId' | 'source'>) => void;
  updateEvent: (eventId: string, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (eventId: string) => void;
  toggleEvent: (eventId: string) => void;

  // Habits
  addHabit: (input: Omit<HabitItem, 'id' | 'userId' | 'completedDates' | 'createdAt' | 'source'>) => void;
  toggleHabitDate: (habitId: string, date: string) => void;
  deleteHabit: (habitId: string) => void;

  // LeetCode
  logLeetCodeDay: (params: { date: string; easy: number; medium: number; hard: number; note?: string }) => void;
  addLeetCodeManualProblem: (params: {
    date: string;
    problemTitle: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    topic: string;
    notes?: string;
  }) => void;
  updateLeetCodeProfile: (username: string, target2027: number) => void;

  // GitHub
  logGitHubDay: (params: { date: string; count: number; note?: string }) => void;
  addGitHubCommitLog: (params: { date: string; repoName: string; summary: string; commitsCount: number }) => void;
  addRepoChecklistItem: (repoName: string, taskTitle: string) => void;
  toggleRepoChecklistItem: (itemId: string) => void;
  updateGitHubProfile: (username: string, totalRepositories: number, publicRepositories: number) => void;

  // LinkedIn
  addLinkedInUpdate: (params: Omit<LinkedInUpdate, 'id' | 'source'>) => void;
  addLinkedInCertification: (params: { title: string; issuer: string; date: string }) => void;
  toggleLinkedInChecklistItem: (itemId: string) => void;
  updateLinkedInProfile: (patch: {
    fullName: string;
    headline: string;
    profileUrl: string;
    connectionsCount: number;
    networkingGoal2027: number;
    postsGoal2027: number;
  }) => void;

  // Resume
  uploadResumeFile: (file: File) => { valid: boolean; errors: string[]; warnings: string[] };
  updateResumeTargetRole: (role: string) => void;
  addResumeSkill: (skill: string) => void;
  removeResumeSkill: (skill: string) => void;
  toggleResumeSection: (sectionId: string) => void;
  toggleResumeImprovement: (itemId: string) => void;

  // AI Assistant (Demo)
  sendChatMessage: (prompt: string) => Promise<void>;
  clearChatHistory: () => void;

  // Goals
  addGoal: (input: Omit<GoalItem, 'id' | 'userId' | 'completed' | 'source'>) => void;
  updateGoalProgress: (goalId: string, currentValue: number) => void;
  toggleGoalCompleted: (goalId: string) => void;
  deleteGoal: (goalId: string) => void;

  // Notifications & Settings
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateUserProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'roleTitle' | 'bio'>>) => void;
  resetCurrentUserDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function appendActivity(
  state: UserWorkspaceState,
  module: ActivityFeedItem['module'],
  description: string
): ActivityFeedItem[] {
  const item: ActivityFeedItem = {
    id: uid('act'),
    timestamp: new Date().toISOString(),
    module,
    description,
    source: 'manual',
  };
  return [item, ...state.recentActivity].slice(0, 25);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeUserId, setActiveUserId] = useState<UserId | null>(() =>
    phase1AuthAdapter.getCurrentUserId()
  );
  const [workspace, setWorkspace] = useState<UserWorkspaceState | null>(null);
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(() => getDefault2027AnchorDate());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [connectionWarning, setConnectionWarning] = useState<ConnectionWarningState>({
    open: false,
    platformLabel: '',
  });

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  // Load ONLY the active user's isolated workspace whenever activeUserId changes
  useEffect(() => {
    let cancelled = false;
    if (!activeUserId) {
      setWorkspace(null);
      return;
    }
    phase1DatabaseAdapter.getWorkspace(activeUserId, createSeedWorkspace).then((loaded) => {
      if (!cancelled) {
        setWorkspace(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeUserId]);

  const commitWorkspace = useCallback(
    (updater: (prev: UserWorkspaceState) => UserWorkspaceState) => {
      setWorkspace((prev) => {
        if (!prev || !activeUserId) return prev;
        if (prev.profile.id !== activeUserId) {
          // Strict guard against cross-user contamination
          return prev;
        }
        const next = updater(prev);
        void phase1DatabaseAdapter.saveWorkspace(activeUserId, next);
        return next;
      });
    },
    [activeUserId]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const openConnectionWarning = useCallback((platformLabel: string, details?: string) => {
    setConnectionWarning({ open: true, platformLabel, details });
  }, []);

  const closeConnectionWarning = useCallback(() => {
    setConnectionWarning({ open: false, platformLabel: '' });
  }, []);

  const login = useCallback(async (userId: UserId, passcode: string) => {
    await phase1AuthAdapter.loginDemoUser(userId, passcode);
    setWorkspace(null); // Clear previous user state immediately from memory
    setActiveUserId(userId);
    setActivePage('dashboard');
  }, []);

  const logout = useCallback(async () => {
    await phase1AuthAdapter.logout();
    setWorkspace(null);
    setActiveUserId(null);
    setActivePage('dashboard');
  }, []);

  // Tasks
  const addTask = useCallback(
    (input: Omit<TaskItem, 'id' | 'userId' | 'createdAt' | 'source'>) => {
      commitWorkspace((prev) => {
        const newTask: TaskItem = {
          ...input,
          id: uid('task'),
          userId: prev.profile.id,
          createdAt: new Date().toISOString(),
          source: 'manual',
        };
        return {
          ...prev,
          tasks: [newTask, ...prev.tasks],
          recentActivity: appendActivity(prev, 'Tasks', `Added task "${newTask.title}" (${newTask.date})`),
        };
      });
    },
    [commitWorkspace]
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<TaskItem>) => {
      commitWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch, source: 'manual' } : t)),
        recentActivity: appendActivity(prev, 'Tasks', 'Updated task details'),
      }));
    },
    [commitWorkspace]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      commitWorkspace((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== taskId),
          recentActivity: target
            ? appendActivity(prev, 'Tasks', `Deleted task "${target.title}"`)
            : prev.recentActivity,
        };
      });
    },
    [commitWorkspace]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      commitWorkspace((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        const nextCompleted = target ? !target.completed : false;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  completed: !t.completed,
                  completedAt: !t.completed ? new Date().toISOString() : undefined,
                }
              : t
          ),
          recentActivity: target
            ? appendActivity(
                prev,
                'Tasks',
                `${nextCompleted ? 'Completed' : 'Reopened'} "${target.title}"`
              )
            : prev.recentActivity,
        };
      });
    },
    [commitWorkspace]
  );

  // Events
  const addEvent = useCallback(
    (input: Omit<CalendarEvent, 'id' | 'userId' | 'source'>) => {
      commitWorkspace((prev) => {
        const newEvent: CalendarEvent = {
          ...input,
          id: uid('evt'),
          userId: prev.profile.id,
          source: 'manual',
        };
        return {
          ...prev,
          events: [...prev.events, newEvent].sort((a, b) => a.date.localeCompare(b.date)),
          recentActivity: appendActivity(prev, 'Calendar', `Scheduled "${newEvent.title}" on ${newEvent.date}`),
        };
      });
    },
    [commitWorkspace]
  );

  const updateEvent = useCallback(
    (eventId: string, patch: Partial<CalendarEvent>) => {
      commitWorkspace((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, ...patch, source: 'manual' } : e)),
      }));
    },
    [commitWorkspace]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      commitWorkspace((prev) => {
        const target = prev.events.find((e) => e.id === eventId);
        return {
          ...prev,
          events: prev.events.filter((e) => e.id !== eventId),
          recentActivity: target
            ? appendActivity(prev, 'Calendar', `Removed event "${target.title}"`)
            : prev.recentActivity,
        };
      });
    },
    [commitWorkspace]
  );

  const toggleEvent = useCallback(
    (eventId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, completed: !e.completed } : e)),
      }));
    },
    [commitWorkspace]
  );

  // Habits
  const addHabit = useCallback(
    (input: Omit<HabitItem, 'id' | 'userId' | 'completedDates' | 'createdAt' | 'source'>) => {
      commitWorkspace((prev) => {
        const habit: HabitItem = {
          ...input,
          id: uid('hab'),
          userId: prev.profile.id,
          completedDates: {},
          createdAt: new Date().toISOString(),
          source: 'manual',
        };
        return {
          ...prev,
          habits: [...prev.habits, habit],
          recentActivity: appendActivity(prev, 'Habits', `Created habit "${habit.name}"`),
        };
      });
    },
    [commitWorkspace]
  );

  const toggleHabitDate = useCallback(
    (habitId: string, date: string) => {
      commitWorkspace((prev) => {
        const target = prev.habits.find((h) => h.id === habitId);
        const wasDone = Boolean(target?.completedDates[date]);
        return {
          ...prev,
          habits: prev.habits.map((h) => {
            if (h.id !== habitId) return h;
            const nextDates = { ...h.completedDates };
            if (nextDates[date]) {
              delete nextDates[date];
            } else {
              nextDates[date] = true;
            }
            return { ...h, completedDates: nextDates };
          }),
          recentActivity: target
            ? appendActivity(
                prev,
                'Habits',
                `${wasDone ? 'Unchecked' : 'Completed'} habit "${target.name}" for ${date}`
              )
            : prev.recentActivity,
        };
      });
    },
    [commitWorkspace]
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== habitId),
      }));
    },
    [commitWorkspace]
  );

  // LeetCode
  const logLeetCodeDay = useCallback(
    (params: { date: string; easy: number; medium: number; hard: number; note?: string }) => {
      const count = Math.max(0, params.easy) + Math.max(0, params.medium) + Math.max(0, params.hard);
      commitWorkspace((prev) => {
        const nextActivity = { ...prev.leetcode.dailyActivity };
        if (count === 0) {
          delete nextActivity[params.date];
        } else {
          nextActivity[params.date] = {
            date: params.date,
            count,
            easy: params.easy,
            medium: params.medium,
            hard: params.hard,
            note: params.note?.trim() || undefined,
            source: 'manual',
          };
        }
        return {
          ...prev,
          leetcode: {
            ...prev.leetcode,
            status: 'MANUALLY ENTERED',
            dailyActivity: nextActivity,
          },
          recentActivity: appendActivity(
            prev,
            'LeetCode',
            `Manually logged ${count} LeetCode problem(s) on ${params.date}`
          ),
        };
      });
    },
    [commitWorkspace]
  );

  const addLeetCodeManualProblem = useCallback(
    (params: {
      date: string;
      problemTitle: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      topic: string;
      notes?: string;
    }) => {
      commitWorkspace((prev) => {
        const existing = prev.leetcode.dailyActivity[params.date] ?? {
          date: params.date,
          count: 0,
          easy: 0,
          medium: 0,
          hard: 0,
          source: 'manual' as const,
        };
        const updatedDay = {
          ...existing,
          count: existing.count + 1,
          easy: (existing.easy ?? 0) + (params.difficulty === 'Easy' ? 1 : 0),
          medium: (existing.medium ?? 0) + (params.difficulty === 'Medium' ? 1 : 0),
          hard: (existing.hard ?? 0) + (params.difficulty === 'Hard' ? 1 : 0),
          note: params.notes || existing.note,
          source: 'manual' as const,
        };
        return {
          ...prev,
          leetcode: {
            ...prev.leetcode,
            status: 'MANUALLY ENTERED',
            dailyActivity: {
              ...prev.leetcode.dailyActivity,
              [params.date]: updatedDay,
            },
            recentManualLogs: [
              {
                id: uid('lc'),
                ...params,
                source: 'manual',
              },
              ...prev.leetcode.recentManualLogs,
            ],
          },
          recentActivity: appendActivity(
            prev,
            'LeetCode',
            `Logged "${params.problemTitle}" (${params.difficulty}) manually`
          ),
        };
      });
    },
    [commitWorkspace]
  );

  const updateLeetCodeProfile = useCallback(
    (username: string, target2027: number) => {
      commitWorkspace((prev) => ({
        ...prev,
        leetcode: {
          ...prev.leetcode,
          username: username.trim() || prev.leetcode.username,
          target2027: Math.max(1, target2027),
          status: 'MANUALLY ENTERED',
        },
      }));
    },
    [commitWorkspace]
  );

  // GitHub
  const logGitHubDay = useCallback(
    (params: { date: string; count: number; note?: string }) => {
      commitWorkspace((prev) => {
        const nextActivity = { ...prev.github.dailyActivity };
        if (params.count <= 0) {
          delete nextActivity[params.date];
        } else {
          nextActivity[params.date] = {
            date: params.date,
            count: params.count,
            note: params.note?.trim() || undefined,
            source: 'manual',
          };
        }
        return {
          ...prev,
          github: {
            ...prev.github,
            status: 'MANUALLY ENTERED',
            dailyActivity: nextActivity,
          },
          recentActivity: appendActivity(
            prev,
            'GitHub',
            `Manually recorded ${params.count} GitHub contribution(s) on ${params.date}`
          ),
        };
      });
    },
    [commitWorkspace]
  );

  const addGitHubCommitLog = useCallback(
    (params: { date: string; repoName: string; summary: string; commitsCount: number }) => {
      commitWorkspace((prev) => {
        const existing = prev.github.dailyActivity[params.date] ?? {
          date: params.date,
          count: 0,
          source: 'manual' as const,
        };
        return {
          ...prev,
          github: {
            ...prev.github,
            status: 'MANUALLY ENTERED',
            dailyActivity: {
              ...prev.github.dailyActivity,
              [params.date]: {
                ...existing,
                count: existing.count + Math.max(1, params.commitsCount),
                note: params.summary,
                source: 'manual',
              },
            },
            commitLogs: [
              {
                id: uid('gh_log'),
                ...params,
                source: 'manual',
              },
              ...prev.github.commitLogs,
            ],
          },
          recentActivity: appendActivity(
            prev,
            'GitHub',
            `Logged ${params.commitsCount} commit(s) for ${params.repoName}`
          ),
        };
      });
    },
    [commitWorkspace]
  );

  const addRepoChecklistItem = useCallback(
    (repoName: string, taskTitle: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        github: {
          ...prev.github,
          status: 'MANUALLY ENTERED',
          repoChecklist: [
            {
              id: uid('repo_chk'),
              repoName: repoName.trim(),
              taskTitle: taskTitle.trim(),
              completed: false,
              updatedAt: getDefault2027AnchorDate(),
              source: 'manual',
            },
            ...prev.github.repoChecklist,
          ],
        },
      }));
    },
    [commitWorkspace]
  );

  const toggleRepoChecklistItem = useCallback(
    (itemId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        github: {
          ...prev.github,
          repoChecklist: prev.github.repoChecklist.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        },
      }));
    },
    [commitWorkspace]
  );

  const updateGitHubProfile = useCallback(
    (username: string, totalRepositories: number, publicRepositories: number) => {
      commitWorkspace((prev) => ({
        ...prev,
        github: {
          ...prev.github,
          username: username.trim() || prev.github.username,
          totalRepositories: Math.max(0, totalRepositories),
          publicRepositories: Math.max(0, Math.min(totalRepositories, publicRepositories)),
          status: 'MANUALLY ENTERED',
        },
      }));
    },
    [commitWorkspace]
  );

  // LinkedIn
  const addLinkedInUpdate = useCallback(
    (params: Omit<LinkedInUpdate, 'id' | 'source'>) => {
      commitWorkspace((prev) => {
        const delta = params.type === 'connection' ? params.metricDelta ?? 1 : 0;
        return {
          ...prev,
          linkedin: {
            ...prev.linkedin,
            status: 'MANUALLY ENTERED',
            connectionsCount: prev.linkedin.connectionsCount + delta,
            updates: [
              {
                id: uid('li_upd'),
                ...params,
                source: 'manual',
              },
              ...prev.linkedin.updates,
            ],
          },
          recentActivity: appendActivity(prev, 'LinkedIn', `Recorded LinkedIn ${params.type}: "${params.title}"`),
        };
      });
    },
    [commitWorkspace]
  );

  const addLinkedInCertification = useCallback(
    (params: { title: string; issuer: string; date: string }) => {
      commitWorkspace((prev) => ({
        ...prev,
        linkedin: {
          ...prev.linkedin,
          status: 'MANUALLY ENTERED',
          certifications: [
            {
              id: uid('li_cert'),
              ...params,
              source: 'manual',
            },
            ...prev.linkedin.certifications,
          ],
          updates: [
            {
              id: uid('li_upd'),
              date: params.date,
              type: 'certification',
              title: `Earned ${params.title}`,
              details: `Issued by ${params.issuer} (Manual Entry)`,
              source: 'manual',
            },
            ...prev.linkedin.updates,
          ],
        },
        recentActivity: appendActivity(prev, 'LinkedIn', `Added certification "${params.title}"`),
      }));
    },
    [commitWorkspace]
  );

  const toggleLinkedInChecklistItem = useCallback(
    (itemId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        linkedin: {
          ...prev.linkedin,
          checklist: prev.linkedin.checklist.map((c) =>
            c.id === itemId ? { ...c, completed: !c.completed } : c
          ),
        },
      }));
    },
    [commitWorkspace]
  );

  const updateLinkedInProfile = useCallback(
    (patch: {
      fullName: string;
      headline: string;
      profileUrl: string;
      connectionsCount: number;
      networkingGoal2027: number;
      postsGoal2027: number;
    }) => {
      commitWorkspace((prev) => ({
        ...prev,
        linkedin: {
          ...prev.linkedin,
          ...patch,
          status: 'MANUALLY ENTERED',
        },
      }));
    },
    [commitWorkspace]
  );

  // Resume
  const uploadResumeFile = useCallback(
    (file: File) => {
      const result = phase1ResumeAdapter.validateResumeFile(file);
      if (!result.valid || !result.fileType) {
        return {
          valid: false,
          errors: result.errors,
          warnings: result.warnings,
        };
      }
      commitWorkspace((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          fileName: file.name,
          fileType: result.fileType,
          fileSizeBytes: file.size,
          uploadedAt: new Date().toISOString(),
          status: 'MANUALLY ENTERED',
          validationNotes: [
            `Validated ${result.fileType} file (${(file.size / 1024).toFixed(1)} KB) locally in Phase 1.`,
            ...result.warnings,
            'AI-powered semantic resume scoring is NOT CONNECTED in Phase 1. Complete the checklist below or connect an AI service in Phase 2+.',
          ],
        },
        recentActivity: appendActivity(prev, 'Resume', `Uploaded resume "${file.name}" (${result.fileType})`),
      }));
      return {
        valid: true,
        errors: [],
        warnings: result.warnings,
      };
    },
    [commitWorkspace]
  );

  const updateResumeTargetRole = useCallback(
    (role: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        resume: { ...prev.resume, targetRole: role },
      }));
    },
    [commitWorkspace]
  );

  const addResumeSkill = useCallback(
    (skill: string) => {
      const cleaned = skill.trim();
      if (!cleaned) return;
      commitWorkspace((prev) => {
        if (prev.resume.skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          resume: {
            ...prev.resume,
            skills: [...prev.resume.skills, cleaned],
          },
        };
      });
    },
    [commitWorkspace]
  );

  const removeResumeSkill = useCallback(
    (skill: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          skills: prev.resume.skills.filter((s) => s !== skill),
        },
      }));
    },
    [commitWorkspace]
  );

  const toggleResumeSection = useCallback(
    (sectionId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          sectionsChecklist: prev.resume.sectionsChecklist.map((s) =>
            s.id === sectionId ? { ...s, present: !s.present } : s
          ),
        },
      }));
    },
    [commitWorkspace]
  );

  const toggleResumeImprovement = useCallback(
    (itemId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        resume: {
          ...prev.resume,
          improvementChecklist: prev.resume.improvementChecklist.map((i) =>
            i.id === itemId ? { ...i, completed: !i.completed } : i
          ),
        },
      }));
    },
    [commitWorkspace]
  );

  // Chatbot (Demo)
  const sendChatMessage = useCallback(
    async (prompt: string) => {
      const cleaned = prompt.trim();
      if (!cleaned || !workspace) return;
      const userMessage: ChatMessage = {
        id: uid('msg'),
        role: 'user',
        content: cleaned,
        timestamp: new Date().toISOString(),
      };
      const snapshotForAssistant: UserWorkspaceState = {
        ...workspace,
        chatHistory: [...workspace.chatHistory, userMessage],
      };

      commitWorkspace((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, userMessage],
      }));

      const reply = await phase1ChatbotAdapter.sendMessage(cleaned, snapshotForAssistant);
      commitWorkspace((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, reply],
      }));
    },
    [commitWorkspace, workspace]
  );

  const clearChatHistory = useCallback(() => {
    commitWorkspace((prev) => ({
      ...prev,
      chatHistory: [
        {
          id: uid('msg'),
          role: 'assistant',
          content: `Chat cleared. Ready to assist **${prev.profile.displayName}** (Phase 1 DEMO mode).`,
          timestamp: new Date().toISOString(),
          isDemoResponse: true,
        },
      ],
    }));
  }, [commitWorkspace]);

  // Goals
  const addGoal = useCallback(
    (input: Omit<GoalItem, 'id' | 'userId' | 'completed' | 'source'>) => {
      commitWorkspace((prev) => {
        const goal: GoalItem = {
          ...input,
          id: uid('goal'),
          userId: prev.profile.id,
          completed: input.currentValue >= input.targetValue,
          source: 'manual',
        };
        return {
          ...prev,
          goals: [goal, ...prev.goals],
          recentActivity: appendActivity(prev, 'Goals', `Created goal "${goal.title}"`),
        };
      });
    },
    [commitWorkspace]
  );

  const updateGoalProgress = useCallback(
    (goalId: string, currentValue: number) => {
      commitWorkspace((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const clamped = Math.max(0, currentValue);
          return {
            ...g,
            currentValue: clamped,
            completed: clamped >= g.targetValue,
            source: 'manual',
          };
        }),
        recentActivity: appendActivity(prev, 'Goals', 'Updated goal progress'),
      }));
    },
    [commitWorkspace]
  );

  const toggleGoalCompleted = useCallback(
    (goalId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => (g.id === goalId ? { ...g, completed: !g.completed } : g)),
      }));
    },
    [commitWorkspace]
  );

  const deleteGoal = useCallback(
    (goalId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goalId),
      }));
    },
    [commitWorkspace]
  );

  // Notifications & Settings
  const markNotificationRead = useCallback(
    (id: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [commitWorkspace]
  );

  const markAllNotificationsRead = useCallback(() => {
    commitWorkspace((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [commitWorkspace]);

  const updateUserProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'displayName' | 'roleTitle' | 'bio'>>) => {
      commitWorkspace((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [commitWorkspace]
  );

  const resetCurrentUserDemoData = useCallback(async () => {
    if (!activeUserId) return;
    const fresh = await phase1DatabaseAdapter.resetWorkspace(activeUserId, createSeedWorkspace);
    setWorkspace(fresh);
  }, [activeUserId]);

  return (
    <AppContext.Provider
      value={{
        activeUserId,
        workspace,
        activePage,
        setActivePage,
        selectedDate,
        setSelectedDate,
        theme,
        toggleTheme,
        connectionWarning,
        openConnectionWarning,
        closeConnectionWarning,
        login,
        logout,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
        addEvent,
        updateEvent,
        deleteEvent,
        toggleEvent,
        addHabit,
        toggleHabitDate,
        deleteHabit,
        logLeetCodeDay,
        addLeetCodeManualProblem,
        updateLeetCodeProfile,
        logGitHubDay,
        addGitHubCommitLog,
        addRepoChecklistItem,
        toggleRepoChecklistItem,
        updateGitHubProfile,
        addLinkedInUpdate,
        addLinkedInCertification,
        toggleLinkedInChecklistItem,
        updateLinkedInProfile,
        uploadResumeFile,
        updateResumeTargetRole,
        addResumeSkill,
        removeResumeSkill,
        toggleResumeSection,
        toggleResumeImprovement,
        sendChatMessage,
        clearChatHistory,
        addGoal,
        updateGoalProgress,
        toggleGoalCompleted,
        deleteGoal,
        markNotificationRead,
        markAllNotificationsRead,
        updateUserProfile,
        resetCurrentUserDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
