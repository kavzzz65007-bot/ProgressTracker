import type { DataStatus, UserId, UserProfile } from '../../types';
import { loadActiveSessionUser, saveActiveSessionUser } from '../storage';

export interface AuthSession {
  userId: UserId;
  authenticatedAt: string;
  mode: 'LOCAL_AUTH';
}

export interface IAuthAdapter {
  getProviderStatus(): DataStatus;
  getUsers(): UserProfile[];
  getDemoUsers(): UserProfile[];
  getCurrentUserId(): UserId | null;
  loginWithCredentials(usernameOrId: string, password: string): Promise<AuthSession>;
  loginDemoUser(userId: UserId, passcode: string): Promise<AuthSession>;
  logout(): Promise<void>;
}

export const USER_PROFILES: Record<UserId, UserProfile> = {
  person1: {
    id: 'person1',
    displayName: 'Dev Darshan',
    roleTitle: 'Personal 2027 Productivity Tracker',
    email: 'devdarshan@productivityhub.local',
    avatarInitials: 'DD',
    accentGradient: 'from-indigo-500 via-violet-500 to-purple-600',
    demoPasscode: 'Dev@2007',
    bio: 'Tracking 2027 daily productivity, LeetCode, GitHub, LinkedIn, and career milestones.',
  },
  person2: {
    id: 'person2',
    displayName: 'kaviyashree',
    roleTitle: 'Personal 2027 Productivity Tracker',
    email: 'kaviyashree@productivityhub.local',
    avatarInitials: 'KS',
    accentGradient: 'from-emerald-500 via-teal-500 to-cyan-600',
    demoPasscode: 'Kaviya@2007',
    bio: 'Tracking 2027 daily productivity, LeetCode, GitHub, LinkedIn, and career milestones.',
  },
};

export const DEMO_USER_PROFILES = USER_PROFILES;

function resolveUserId(usernameOrId: string): UserId | null {
  const normalized = usernameOrId.trim().toLowerCase();
  if (normalized === 'person1' || normalized === 'dev darshan') return 'person1';
  if (normalized === 'person2' || normalized === 'kaviyashree') return 'person2';
  return null;
}

export const phase1AuthAdapter: IAuthAdapter = {
  getProviderStatus(): DataStatus {
    return 'MANUALLY ENTERED';
  },

  getUsers(): UserProfile[] {
    return [USER_PROFILES.person1, USER_PROFILES.person2];
  },

  getDemoUsers(): UserProfile[] {
    return [USER_PROFILES.person1, USER_PROFILES.person2];
  },

  getCurrentUserId(): UserId | null {
    return loadActiveSessionUser();
  },

  async loginWithCredentials(usernameOrId: string, password: string): Promise<AuthSession> {
    const resolvedId = resolveUserId(usernameOrId);
    if (!resolvedId) {
      throw new Error('Account not found. Enter "Dev Darshan" or "kaviyashree".');
    }
    const profile = USER_PROFILES[resolvedId];
    if (password !== profile.demoPasscode) {
      throw new Error(`Invalid password for ${profile.displayName}.`);
    }
    saveActiveSessionUser(resolvedId);
    return {
      userId: resolvedId,
      authenticatedAt: new Date().toISOString(),
      mode: 'LOCAL_AUTH',
    };
  },

  async loginDemoUser(userId: UserId, passcode: string): Promise<AuthSession> {
    return this.loginWithCredentials(userId, passcode);
  },

  async logout(): Promise<void> {
    saveActiveSessionUser(null);
  },
};
