import type { DataStatus, LeetCodeData, UserId } from '../../types';
import { CONNECTION_UNAVAILABLE_MESSAGE } from '../integrationStatus';

export interface ILeetCodeAdapter {
  getConnectionStatus(): DataStatus;
  fetchLiveProfile(userId: UserId, username: string): Promise<LeetCodeData>;
}

/**
 * Phase 1 stub adapter.
 * Never fabricates live API responses or pretends LeetCode is connected.
 * Future phase: route through backend `/api/integrations/leetcode/sync` using user-scoped credentials.
 */
export const phase1LeetCodeAdapter: ILeetCodeAdapter = {
  getConnectionStatus(): DataStatus {
    return 'NOT CONNECTED';
  },

  async fetchLiveProfile(_userId: UserId, _username: string): Promise<LeetCodeData> {
    throw new Error(CONNECTION_UNAVAILABLE_MESSAGE);
  },
};
