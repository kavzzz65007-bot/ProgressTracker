import type { DataStatus, LinkedInData, UserId } from '../../types';
import { CONNECTION_UNAVAILABLE_MESSAGE } from '../integrationStatus';

export interface ILinkedInAdapter {
  getConnectionStatus(): DataStatus;
  fetchLiveProfile(userId: UserId): Promise<LinkedInData>;
}

/**
 * Phase 1 stub adapter.
 * Future phase: LinkedIn OAuth 2.0 via backend with approved scopes.
 */
export const phase1LinkedInAdapter: ILinkedInAdapter = {
  getConnectionStatus(): DataStatus {
    return 'NOT CONNECTED';
  },

  async fetchLiveProfile(_userId: UserId): Promise<LinkedInData> {
    throw new Error(CONNECTION_UNAVAILABLE_MESSAGE);
  },
};
