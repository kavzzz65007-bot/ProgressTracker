import type { UserId, UserWorkspaceState } from '../types';

const STORAGE_PREFIX = 'phub_2027_v2';
const SESSION_KEY = `${STORAGE_PREFIX}::session::active_user`;
const THEME_KEY = `${STORAGE_PREFIX}::ui::theme`;

/**
 * Strictly generates an isolated storage key per user.
 * Person 1 and Person 2 never share a key or serialized payload.
 */
export function getUserNamespaceKey(userId: UserId): string {
  if (userId !== 'person1' && userId !== 'person2') {
    throw new Error(`Invalid user namespace requested: ${String(userId)}`);
  }
  return `${STORAGE_PREFIX}::user::${userId}::workspace`;
}

export function loadActiveSessionUser(): UserId | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (raw === 'person1' || raw === 'person2') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveSessionUser(userId: UserId | null): void {
  try {
    if (userId === null) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, userId);
    }
  } catch {
    // Ignore storage quota / private mode failures safely
  }
}

export function loadUserWorkspace(
  userId: UserId,
  createSeedState: (id: UserId) => UserWorkspaceState
): UserWorkspaceState {
  const key = getUserNamespaceKey(userId);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const seeded = createSeedState(userId);
      saveUserWorkspace(userId, seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as UserWorkspaceState;
    // Defensive check: verify payload belongs strictly to the requested userId
    if (!parsed || parsed.profile?.id !== userId) {
      const seeded = createSeedState(userId);
      saveUserWorkspace(userId, seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = createSeedState(userId);
    saveUserWorkspace(userId, seeded);
    return seeded;
  }
}

export function saveUserWorkspace(userId: UserId, state: UserWorkspaceState): void {
  if (state.profile.id !== userId) {
    throw new Error(
      `Security violation prevented: attempted to write ${state.profile.id} state into ${userId} namespace.`
    );
  }
  const key = getUserNamespaceKey(userId);
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Handle storage quota safely
  }
}

export function resetUserWorkspace(
  userId: UserId,
  createSeedState: (id: UserId) => UserWorkspaceState
): UserWorkspaceState {
  const fresh = createSeedState(userId);
  saveUserWorkspace(userId, fresh);
  return fresh;
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}
