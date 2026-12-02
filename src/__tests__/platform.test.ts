import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createSeedWorkspace } from '../data/seedData';
import { phase1AuthAdapter } from '../services/adapters/authAdapter';
import { phase1ChatbotAdapter } from '../services/adapters/chatbotAdapter';
import { phase1GitHubAdapter } from '../services/adapters/githubAdapter';
import { phase1LeetCodeAdapter } from '../services/adapters/leetcodeAdapter';
import { phase1LinkedInAdapter } from '../services/adapters/linkedinAdapter';
import { phase1ResumeAdapter } from '../services/adapters/resumeAdapter';
import { CONNECTION_UNAVAILABLE_MESSAGE } from '../services/integrationStatus';
import {
  getUserNamespaceKey,
  loadUserWorkspace,
  resetUserWorkspace,
  saveUserWorkspace,
} from '../services/storage';
import {
  formatYMD,
  getAllDaysIn2027,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  getWeekDatesFor,
} from '../utils/date2027';
import {
  calculateCompletionPercentage,
  computeLeetCodeTotals,
  computeOverall2027Progress,
  computeStreaksFromActivity,
  getMonthlyTasksProgress,
  getTasksProgressForDate,
} from '../utils/progress';

describe('2027 Productivity Hub — User Credentials, Zero Baseline & Isolation Suite', () => {
  beforeAll(() => {
    if (!window.localStorage || typeof window.localStorage.getItem !== 'function') {
      const store = new Map<string, string>();
      const memoryStorage: Storage = {
        get length() {
          return store.size;
        },
        clear() {
          store.clear();
        },
        getItem(key: string) {
          return store.get(key) ?? null;
        },
        key(index: number) {
          return Array.from(store.keys())[index] ?? null;
        },
        removeItem(key: string) {
          store.delete(key);
        },
        setItem(key: string, value: string) {
          store.set(key, String(value));
        },
      };
      Object.defineProperty(window, 'localStorage', {
        value: memoryStorage,
        configurable: true,
        writable: true,
      });
    }
  });

  beforeEach(() => {
    window.localStorage.clear();
  });

  describe('Two-User Authentication & Zeroed Starting Progress', () => {
    it('logs in Dev Darshan and kaviyashree independently with exact passwords', async () => {
      const s1 = await phase1AuthAdapter.loginWithCredentials('Dev Darshan', 'Dev@2007');
      expect(s1.userId).toBe('person1');
      expect(phase1AuthAdapter.getCurrentUserId()).toBe('person1');

      await phase1AuthAdapter.logout();
      expect(phase1AuthAdapter.getCurrentUserId()).toBeNull();

      const s2 = await phase1AuthAdapter.loginWithCredentials('kaviyashree', 'Kaviya@2007');
      expect(s2.userId).toBe('person2');
      expect(phase1AuthAdapter.getCurrentUserId()).toBe('person2');
    });

    it('rejects invalid passwords and unknown usernames', async () => {
      await expect(phase1AuthAdapter.loginWithCredentials('Dev Darshan', 'wrong-pass')).rejects.toThrow(
        /Invalid password/
      );
      await expect(phase1AuthAdapter.loginWithCredentials('kaviyashree', 'Dev@2007')).rejects.toThrow(
        /Invalid password/
      );
      await expect(phase1AuthAdapter.loginWithCredentials('unknown', 'Dev@2007')).rejects.toThrow(
        /Account not found/
      );
    });

    it('starts both Dev Darshan and kaviyashree with all progress at zero', () => {
      const p1 = createSeedWorkspace('person1');
      const p2 = createSeedWorkspace('person2');

      for (const ws of [p1, p2]) {
        expect(ws.tasks).toHaveLength(0);
        expect(ws.events).toHaveLength(0);
        expect(ws.habits).toHaveLength(0);
        expect(ws.goals).toHaveLength(0);
        expect(ws.recentActivity).toHaveLength(0);
        expect(computeLeetCodeTotals(ws.leetcode).total).toBe(0);
        expect(computeStreaksFromActivity(ws.leetcode.dailyActivity).currentStreak).toBe(0);
        expect(computeStreaksFromActivity(ws.github.dailyActivity).totalCount).toBe(0);
        expect(ws.github.totalRepositories).toBe(0);
        expect(ws.linkedin.connectionsCount).toBe(0);
        expect(ws.linkedin.updates).toHaveLength(0);
        expect(computeOverall2027Progress(ws)).toBe(0);
      }

      expect(p1.profile.displayName).toBe('Dev Darshan');
      expect(p2.profile.displayName).toBe('kaviyashree');
    });

    it('uses separate storage namespaces and prevents cross-user contamination', () => {
      const k1 = getUserNamespaceKey('person1');
      const k2 = getUserNamespaceKey('person2');
      expect(k1).not.toBe(k2);

      const p1 = loadUserWorkspace('person1', createSeedWorkspace);
      const p2 = loadUserWorkspace('person2', createSeedWorkspace);
      expect(p2.profile.displayName).toBe('kaviyashree');

      const updatedP1 = {
        ...p1,
        tasks: [
          {
            id: 'secret_p1_task',
            userId: 'person1' as const,
            title: 'ONLY DEV DARSHAN TASK',
            category: 'Projects' as const,
            priority: 'high' as const,
            date: '2027-05-01',
            completed: false,
            createdAt: '2027-01-15T10:00:00Z',
            source: 'manual' as const,
          },
        ],
      };
      saveUserWorkspace('person1', updatedP1);

      const reloadedP2 = loadUserWorkspace('person2', createSeedWorkspace);
      expect(reloadedP2.tasks).toHaveLength(0);

      expect(() => saveUserWorkspace('person2', updatedP1)).toThrow(/Security violation prevented/);

      const updatedP2 = {
        ...reloadedP2,
        profile: { ...reloadedP2.profile, bio: 'Custom Kaviyashree Bio 2027' },
      };
      saveUserWorkspace('person2', updatedP2);
      resetUserWorkspace('person1', createSeedWorkspace);

      const p2AfterP1Reset = loadUserWorkspace('person2', createSeedWorkspace);
      expect(p2AfterP1Reset.profile.bio).toBe('Custom Kaviyashree Bio 2027');
    });
  });

  describe('2027 Calendar & Progress Calculations', () => {
    it('generates exact 365 days for 2027 with Jan 1 on Friday and 28 days in February', () => {
      const days = getAllDaysIn2027();
      expect(days).toHaveLength(365);
      expect(days[0]).toBe('2027-01-01');
      expect(days[days.length - 1]).toBe('2027-12-31');
      expect(getDaysInMonth(2027, 1)).toBe(28);
      expect(getFirstWeekdayOfMonth(2027, 0)).toBe(5);
      expect(formatYMD(2027, 11, 31)).toBe('2027-12-31');
      expect(getWeekDatesFor('2027-01-15')).toHaveLength(7);
    });

    it('computes accurate task percentages and streaks from zero upward', () => {
      expect(calculateCompletionPercentage(3, 4)).toBe(75);
      expect(calculateCompletionPercentage(0, 0)).toBe(0);

      const p1 = createSeedWorkspace('person1');
      expect(getTasksProgressForDate(p1.tasks, '2027-01-15').percentage).toBe(0);
      expect(getMonthlyTasksProgress(p1.tasks, '2027-01').percentage).toBe(0);

      p1.leetcode.dailyActivity['2027-01-14'] = {
        date: '2027-01-14',
        count: 2,
        easy: 1,
        medium: 1,
        hard: 0,
        source: 'manual',
      };
      p1.leetcode.dailyActivity['2027-01-15'] = {
        date: '2027-01-15',
        count: 1,
        easy: 0,
        medium: 1,
        hard: 0,
        source: 'manual',
      };

      expect(computeLeetCodeTotals(p1.leetcode).total).toBe(3);
      const streaks = computeStreaksFromActivity(p1.leetcode.dailyActivity, '2027-01-15');
      expect(streaks.currentStreak).toBe(2);
      expect(streaks.longestStreak).toBe(2);
    });
  });

  describe('Resume Validation, Demo Chatbot & Data Authenticity', () => {
    it('validates PDF and DOCX files and rejects unsupported extensions', () => {
      const pdfFile = new File(['%PDF-1.4 sample content'], 'Dev_Darshan_Resume.pdf', {
        type: 'application/pdf',
      });
      const validPdf = phase1ResumeAdapter.validateResumeFile(pdfFile);
      expect(validPdf.valid).toBe(true);
      expect(validPdf.fileType).toBe('PDF');

      const txtFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
      const invalidTxt = phase1ResumeAdapter.validateResumeFile(txtFile);
      expect(invalidTxt.valid).toBe(false);
      expect(invalidTxt.errors[0]).toMatch(/Unsupported file format/);
    });

    it('keeps AI Assistant Demo strictly scoped to the active user', async () => {
      const p1 = createSeedWorkspace('person1');
      p1.leetcode.username = 'devdarshan_lc';
      const p2 = createSeedWorkspace('person2');
      p2.leetcode.username = 'kaviyashree_lc';

      const r1 = await phase1ChatbotAdapter.sendMessage('Summarize my LeetCode progress', p1);
      expect(r1.content).toContain('devdarshan_lc');
      expect(r1.content).not.toContain('kaviyashree_lc');

      const r2 = await phase1ChatbotAdapter.sendMessage('Summarize my LeetCode progress', p2);
      expect(r2.content).toContain('kaviyashree_lc');
      expect(r2.content).not.toContain('devdarshan_lc');
    });

    it('explicitly refuses fake live API syncs when external platforms are NOT CONNECTED', async () => {
      expect(phase1LeetCodeAdapter.getConnectionStatus()).toBe('NOT CONNECTED');
      expect(phase1GitHubAdapter.getConnectionStatus()).toBe('NOT CONNECTED');
      expect(phase1LinkedInAdapter.getConnectionStatus()).toBe('NOT CONNECTED');
      expect(phase1ResumeAdapter.getAiConnectionStatus()).toBe('NOT CONNECTED');

      await expect(phase1LeetCodeAdapter.fetchLiveProfile('person1', 'test')).rejects.toThrow(
        CONNECTION_UNAVAILABLE_MESSAGE
      );
      await expect(phase1GitHubAdapter.fetchLiveRepositories('person1', 'test')).rejects.toThrow(
        CONNECTION_UNAVAILABLE_MESSAGE
      );
      await expect(phase1LinkedInAdapter.fetchLiveProfile('person1')).rejects.toThrow(
        CONNECTION_UNAVAILABLE_MESSAGE
      );
    });
  });
});
