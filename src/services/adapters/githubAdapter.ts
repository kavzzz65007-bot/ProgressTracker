import type { DataStatus, GitHubData, UserId } from '../../types';
import { CONNECTION_UNAVAILABLE_MESSAGE } from '../integrationStatus';

export interface IGitHubAdapter {
  getConnectionStatus(): DataStatus;
  fetchLiveRepositories(userId: UserId, username: string): Promise<GitHubData>;
}

/**
 * Phase 1 stub adapter.
 * Future phase: GitHub OAuth2 flow handled server-side, calling GitHub GraphQL/REST API
 * with user-specific access tokens stored encrypted in the backend.
 */
export const phase1GitHubAdapter: IGitHubAdapter = {
  getConnectionStatus(): DataStatus {
    return 'NOT CONNECTED';
  },

  async fetchLiveRepositories(_userId: UserId, _username: string): Promise<GitHubData> {
    throw new Error(CONNECTION_UNAVAILABLE_MESSAGE);
  },
};
