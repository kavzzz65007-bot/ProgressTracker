import type { IntegrationKey, IntegrationStatusRecord } from '../types';

export const CONNECTION_UNAVAILABLE_MESSAGE =
  'Account not connected. Real-time data is currently unavailable. Please connect your account in the future integration phase.';

export const NO_REALTIME_INFO_MESSAGE = 'No real-time information available.';

export const CENTRAL_INTEGRATION_REGISTRY: Record<IntegrationKey, IntegrationStatusRecord> = {
  leetcode: {
    key: 'leetcode',
    label: 'LeetCode Sync',
    status: 'NOT CONNECTED',
    phase1Mode: 'DEMO DATA + Manual Entry (Local Namespaced Storage)',
    futureRequirement: 'Backend GraphQL proxy / user-scoped session token or verified handle sync',
    officialApiNotes:
      'LeetCode does not offer an official public OAuth2 REST API for third-party apps. Future phase requires a backend service with explicit user consent, rate-limited public profile queries, or manual/extension export.',
  },
  github: {
    key: 'github',
    label: 'GitHub Sync',
    status: 'NOT CONNECTED',
    phase1Mode: 'DEMO DATA + Manual Activity & Repo Checklist',
    futureRequirement: 'GitHub OAuth App / GitHub App + server-side token vault (per user)',
    officialApiNotes:
      'GitHub provides official OAuth2 and REST/GraphQL v4 APIs (`read:user`, `repo` scopes as needed). Access tokens must be exchanged and stored exclusively on the backend.',
  },
  linkedin: {
    key: 'linkedin',
    label: 'LinkedIn Sync',
    status: 'NOT CONNECTED',
    phase1Mode: 'DEMO DATA + Manual Post/Achievement/Networking Log',
    futureRequirement: 'LinkedIn OAuth 2.0 + approved partner/developer scopes on backend',
    officialApiNotes:
      'LinkedIn APIs are heavily restricted. Standard OpenID Connect (`openid`, `profile`, `email`) only returns basic identity; reading user posts, connections, or analytics requires restricted partner permissions.',
  },
  aiChatbot: {
    key: 'aiChatbot',
    label: 'Productivity AI Assistant',
    status: 'NOT CONNECTED',
    phase1Mode: 'DEMO ASSISTANT (Local State-Aware Rule Engine)',
    futureRequirement: 'Backend LLM Gateway (e.g., Gemini API) with per-user context scoping',
    officialApiNotes:
      'LLM API keys must never be exposed in frontend JavaScript. Phase 2+ routes prompts through an authenticated backend endpoint that injects only the authenticated user’s data.',
  },
  resumeAnalyzer: {
    key: 'resumeAnalyzer',
    label: 'AI Resume Analyzer',
    status: 'NOT CONNECTED',
    phase1Mode: 'Frontend File Validation + Section/Formatting Checklist',
    futureRequirement: 'Backend Document Parser (PDF/DOCX) + Server-Side AI Evaluation Service',
    officialApiNotes:
      'Phase 1 validates PDF/DOCX file metadata locally and provides structured checklists. Phase 2+ uploads files over HTTPS to a secure backend parser and AI scoring pipeline.',
  },
  authentication: {
    key: 'authentication',
    label: 'User Authentication',
    status: 'DEMO DATA',
    phase1Mode: 'Two-User Local Demo Login (Person 1 & Person 2)',
    futureRequirement: 'JWT / OAuth2 / Session Cookie Auth (e.g. Supabase Auth, Auth0, or Custom Backend)',
    officialApiNotes:
      'Phase 1 isolates Person 1 and Person 2 in local browser namespaces. Phase 2+ enforces cryptographic user identity verification and server-side RBAC.',
  },
  database: {
    key: 'database',
    label: 'Persistent Database',
    status: 'DEMO DATA',
    phase1Mode: 'Isolated Namespaced localStorage Adapter',
    futureRequirement: 'PostgreSQL / Row-Level Security (RLS) keyed by `user_id`',
    officialApiNotes:
      'Every table (tasks, events, habits, platform_logs, resumes, goals) must enforce `WHERE user_id = auth.uid()` or RLS policies so cross-user leakage is impossible.',
  },
};

export function getAllIntegrations(): IntegrationStatusRecord[] {
  return Object.values(CENTRAL_INTEGRATION_REGISTRY);
}
