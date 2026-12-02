export type UserId = 'person1' | 'person2';

export type NavPageId =
  | 'dashboard'
  | 'calendar'
  | 'checklist'
  | 'habits'
  | 'leetcode'
  | 'github'
  | 'linkedin'
  | 'resume'
  | 'assistant'
  | 'goals'
  | 'settings';

export type DataStatus =
  | 'DEMO DATA'
  | 'MANUALLY ENTERED'
  | 'NOT CONNECTED'
  | 'LIVE DATA';

export type TaskCategory =
  | 'Coding Practice'
  | 'LeetCode'
  | 'GitHub'
  | 'LinkedIn'
  | 'Learning'
  | 'College'
  | 'Personal Development'
  | 'Projects'
  | 'Other Activities';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface TaskItem {
  id: string;
  userId: UserId;
  title: string;
  description?: string;
  notes?: string;
  category: TaskCategory;
  priority: TaskPriority;
  date: string; // YYYY-MM-DD (in 2027)
  deadline?: string; // HH:mm or YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  source: 'manual' | 'demo';
}

export type EventType = 'personal' | 'reminder' | 'deadline' | 'milestone';

export interface CalendarEvent {
  id: string;
  userId: UserId;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  type: EventType;
  category: TaskCategory;
  description?: string;
  completed?: boolean;
  source: 'manual' | 'demo';
}

export interface HabitItem {
  id: string;
  userId: UserId;
  name: string;
  category: TaskCategory;
  targetDaysPerWeek: number;
  color: string;
  completedDates: Record<string, boolean>; // YYYY-MM-DD -> true
  createdAt: string;
  source: 'manual' | 'demo';
}

export interface DailyPlatformEntry {
  date: string; // YYYY-MM-DD
  count: number;
  easy?: number;
  medium?: number;
  hard?: number;
  note?: string;
  source: 'manual' | 'demo';
}

export interface LeetCodeData {
  username: string;
  target2027: number;
  status: DataStatus;
  apiConnectionStatus: DataStatus; // Always 'NOT CONNECTED' in Phase 1
  dailyActivity: Record<string, DailyPlatformEntry>;
  recentManualLogs: Array<{
    id: string;
    date: string;
    problemTitle: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    topic: string;
    notes?: string;
    source: 'manual' | 'demo';
  }>;
}

export interface GitHubRepoCheckItem {
  id: string;
  repoName: string;
  taskTitle: string;
  completed: boolean;
  updatedAt: string;
  source: 'manual' | 'demo';
}

export interface GitHubCommitLog {
  id: string;
  date: string;
  repoName: string;
  summary: string;
  commitsCount: number;
  source: 'manual' | 'demo';
}

export interface GitHubData {
  username: string;
  totalRepositories: number;
  publicRepositories: number;
  status: DataStatus;
  apiConnectionStatus: DataStatus; // Always 'NOT CONNECTED' in Phase 1
  dailyActivity: Record<string, DailyPlatformEntry>;
  commitLogs: GitHubCommitLog[];
  repoChecklist: GitHubRepoCheckItem[];
}

export interface LinkedInUpdate {
  id: string;
  date: string;
  type: 'post' | 'connection' | 'certification' | 'profile' | 'achievement' | 'learning';
  title: string;
  details: string;
  metricDelta?: number;
  source: 'manual' | 'demo';
}

export interface LinkedInChecklistItem {
  id: string;
  title: string;
  completed: boolean;
  category: 'profile' | 'networking' | 'content' | 'learning';
}

export interface LinkedInData {
  fullName: string;
  headline: string;
  profileUrl: string;
  connectionsCount: number;
  networkingGoal2027: number;
  postsGoal2027: number;
  status: DataStatus;
  apiConnectionStatus: DataStatus; // Always 'NOT CONNECTED' in Phase 1
  updates: LinkedInUpdate[];
  certifications: Array<{
    id: string;
    title: string;
    issuer: string;
    date: string;
    source: 'manual' | 'demo';
  }>;
  checklist: LinkedInChecklistItem[];
}

export interface ResumeSectionCheck {
  id: string;
  sectionName: string;
  present: boolean;
  recommendation: string;
}

export interface ResumeImprovementItem {
  id: string;
  title: string;
  category: 'formatting' | 'content' | 'structure' | 'impact';
  completed: boolean;
}

export interface ResumeData {
  fileName: string | null;
  fileType: 'PDF' | 'DOCX' | null;
  fileSizeBytes: number | null;
  uploadedAt: string | null;
  targetRole: string;
  status: DataStatus;
  aiConnectionStatus: DataStatus; // Always 'NOT CONNECTED' in Phase 1
  skills: string[];
  sectionsChecklist: ResumeSectionCheck[];
  improvementChecklist: ResumeImprovementItem[];
  validationNotes: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isDemoResponse?: boolean;
}

export interface GoalItem {
  id: string;
  userId: UserId;
  title: string;
  category: TaskCategory;
  timeframe: 'weekly' | 'monthly' | 'quarterly' | 'annual-2027';
  currentValue: number;
  targetValue: number;
  unit: string;
  dueDate: string;
  completed: boolean;
  source: 'manual' | 'demo';
}

export interface ActivityFeedItem {
  id: string;
  timestamp: string;
  module: 'Tasks' | 'Calendar' | 'Habits' | 'LeetCode' | 'GitHub' | 'LinkedIn' | 'Resume' | 'Goals';
  description: string;
  source: 'manual' | 'demo';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'warning' | 'success';
}

export interface UserProfile {
  id: UserId;
  displayName: string;
  roleTitle: string;
  email: string;
  avatarInitials: string;
  accentGradient: string;
  demoPasscode: string;
  bio: string;
}

export interface UserWorkspaceState {
  profile: UserProfile;
  tasks: TaskItem[];
  events: CalendarEvent[];
  habits: HabitItem[];
  leetcode: LeetCodeData;
  github: GitHubData;
  linkedin: LinkedInData;
  resume: ResumeData;
  chatHistory: ChatMessage[];
  goals: GoalItem[];
  recentActivity: ActivityFeedItem[];
  notifications: NotificationItem[];
}

export type IntegrationKey =
  | 'leetcode'
  | 'github'
  | 'linkedin'
  | 'aiChatbot'
  | 'resumeAnalyzer'
  | 'authentication'
  | 'database';

export interface IntegrationStatusRecord {
  key: IntegrationKey;
  label: string;
  status: DataStatus;
  phase1Mode: string;
  futureRequirement: string;
  officialApiNotes: string;
}
