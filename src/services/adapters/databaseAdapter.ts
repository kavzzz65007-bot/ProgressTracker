import type { DataStatus, UserId, UserWorkspaceState } from '../../types';
import {
  loadUserWorkspace,
  resetUserWorkspace,
  saveUserWorkspace,
} from '../storage';

export interface IDatabaseAdapter {
  getStatus(): DataStatus;
  getWorkspace(userId: UserId, seedBuilder: (id: UserId) => UserWorkspaceState): Promise<UserWorkspaceState>;
  saveWorkspace(userId: UserId, state: UserWorkspaceState): Promise<void>;
  resetWorkspace(userId: UserId, seedBuilder: (id: UserId) => UserWorkspaceState): Promise<UserWorkspaceState>;
}

/**
 * Phase 1 local namespaced storage implementation.
 * Future Phase 2+ replacement: Supabase / PostgreSQL / REST API client
 * authenticating via JWT and enforcing per-user RLS on `user_id`.
 */
export const phase1DatabaseAdapter: IDatabaseAdapter = {
  getStatus(): DataStatus {
    return 'DEMO DATA';
  },

  async getWorkspace(
    userId: UserId,
    seedBuilder: (id: UserId) => UserWorkspaceState
  ): Promise<UserWorkspaceState> {
    return loadUserWorkspace(userId, seedBuilder);
  },

  async saveWorkspace(userId: UserId, state: UserWorkspaceState): Promise<void> {
    saveUserWorkspace(userId, state);
  },

  async resetWorkspace(
    userId: UserId,
    seedBuilder: (id: UserId) => UserWorkspaceState
  ): Promise<UserWorkspaceState> {
    return resetUserWorkspace(userId, seedBuilder);
  },
};
