import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  ExternalLink,
  Linkedin,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react';
import { DataStatusBadge } from '../components/common/DataStatusBadge';
import { useApp } from '../context/AppContext';
import { CENTRAL_INTEGRATION_REGISTRY, NO_REALTIME_INFO_MESSAGE } from '../services/integrationStatus';
import type { LinkedInUpdate } from '../types';
import { getDefault2027AnchorDate } from '../utils/date2027';
import { calculateCompletionPercentage } from '../utils/progress';

export const LinkedInPage: React.FC = () => {
  const {
    workspace,
    addLinkedInUpdate,
    addLinkedInCertification,
    toggleLinkedInChecklistItem,
    updateLinkedInProfile,
    openConnectionWarning,
  } = useApp();

  const [updateType, setUpdateType] = useState<LinkedInUpdate['type']>('post');
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateDetails, setUpdateDetails] = useState('');
  const [updateDate, setUpdateDate] = useState(getDefault2027AnchorDate());
  const [metricDelta, setMetricDelta] = useState(1);

  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState(getDefault2027AnchorDate());

  const [editName, setEditName] = useState(workspace?.linkedin.fullName ?? '');
  const [editHeadline, setEditHeadline] = useState(workspace?.linkedin.headline ?? '');
  const [editUrl, setEditUrl] = useState(workspace?.linkedin.profileUrl ?? '');
  const [editConns, setEditConns] = useState(workspace?.linkedin.connectionsCount ?? 0);

  if (!workspace) return null;

  const li = workspace.linkedin;
  const postsLogged = li.updates.filter((u) => u.type === 'post').length;
  const networkPct = Math.min(
    100,
    calculateCompletionPercentage(li.connectionsCount, li.networkingGoal2027)
  );

  const handleAddUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateTitle.trim()) return;
    addLinkedInUpdate({
      date: updateDate,
      type: updateType,
      title: updateTitle.trim(),
      details: updateDetails.trim() || 'Manually recorded update.',
      metricDelta: updateType === 'connection' ? Math.max(1, Number(metricDelta)) : undefined,
    });
    setUpdateTitle('');
    setUpdateDetails('');
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim()) return;
    addLinkedInCertification({
      title: certTitle.trim(),
      issuer: certIssuer.trim(),
      date: certDate,
    });
    setCertTitle('');
    setCertIssuer('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateLinkedInProfile({
      fullName: editName.trim() || li.fullName,
      headline: editHeadline.trim() || li.headline,
      profileUrl: editUrl.trim() || li.profileUrl,
      connectionsCount: Math.max(0, Number(editConns)),
      networkingGoal2027: li.networkingGoal2027,
      postsGoal2027: li.postsGoal2027,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Authenticity Notice */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Linkedin className="w-5 h-5 text-sky-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              LinkedIn Tracker — {li.fullName}
            </h2>
            <DataStatusBadge status={li.status} />
            <DataStatusBadge status={li.apiConnectionStatus} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {li.headline || 'Headline not set yet'} • {NO_REALTIME_INFO_MESSAGE} Updates &amp; certifications are manually logged.
          </p>
          {li.profileUrl ? (
            <a
              href={li.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              <span>{li.profileUrl}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <p className="text-xs text-slate-400">Profile URL not set yet — update below.</p>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            openConnectionWarning(
              'LinkedIn OAuth Integration',
              CENTRAL_INTEGRATION_REGISTRY.linkedin.officialApiNotes
            )
          }
          data-testid="sync-linkedin-btn"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold hover:opacity-90 shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Sync Live LinkedIn
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Networking Goal 2027</span>
            <Users className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {li.connectionsCount} / {li.networkingGoal2027}
          </p>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full" style={{ width: `${networkPct}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase text-slate-500">Logged Posts</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {postsLogged} / {li.postsGoal2027}
          </p>
          <p className="text-xs text-slate-500">Manually recorded posts in 2027</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase text-slate-500">Certifications</span>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {li.certifications.length}
          </p>
          <p className="text-xs text-slate-500">Verified manually in workspace</p>
        </div>
      </div>

      {/* Forms + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-5">
          {/* Manual activity log */}
          <form
            onSubmit={handleAddUpdate}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Record LinkedIn Activity (Manual)
              </h3>
              <DataStatusBadge status="MANUALLY ENTERED" compact />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={updateType}
                onChange={(e) => setUpdateType(e.target.value as LinkedInUpdate['type'])}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
              >
                <option value="post">Published Post</option>
                <option value="connection">New Connections</option>
                <option value="achievement">Professional Achievement</option>
                <option value="profile">Profile Improvement</option>
                <option value="learning">Learning Update</option>
              </select>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={updateDate}
                onChange={(e) => setUpdateDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>

            <input
              type="text"
              required
              value={updateTitle}
              onChange={(e) => setUpdateTitle(e.target.value)}
              placeholder="Title (e.g., Published post on System Design basics)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />

            {updateType === 'connection' && (
              <div>
                <label className="block text-[11px] font-bold mb-1">Connections Added</label>
                <input
                  type="number"
                  min={1}
                  value={metricDelta}
                  onChange={(e) => setMetricDelta(Number(e.target.value))}
                  className="w-32 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
            )}

            <textarea
              rows={2}
              value={updateDetails}
              onChange={(e) => setUpdateDetails(e.target.value)}
              placeholder="Notes or summary..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-500"
            >
              <Plus className="w-3.5 h-3.5" /> Record Update
            </button>
          </form>

          {/* Add Certification */}
          <form
            onSubmit={handleAddCert}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Add Certification (Manual)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="Certification Name"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <input
                type="text"
                required
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                placeholder="Issuing Organization"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={certDate}
                onChange={(e) => setCertDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
              >
                Add Certification
              </button>
            </div>
          </form>

          {/* Edit profile metadata */}
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              LinkedIn Profile Details (Local)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Display Name"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <input
                type="number"
                min={0}
                value={editConns}
                onChange={(e) => setEditConns(Number(e.target.value))}
                placeholder="Connections"
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <input
              type="text"
              value={editHeadline}
              onChange={(e) => setEditHeadline(e.target.value)}
              placeholder="Headline"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="url"
              value={editUrl}
              onChange={(e) => setEditUrl(e.target.value)}
              placeholder="https://www.linkedin.com/in/..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Update Profile Info
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 space-y-5">
          {/* Recent LinkedIn Updates */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent LinkedIn Updates &amp; Posts
            </h3>
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {li.updates.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No LinkedIn updates logged yet. Record your first post, connection, or achievement on the left.
                </p>
              ) : (
                li.updates.map((upd) => (
                  <div
                    key={upd.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        {upd.type} • {upd.date}
                      </span>
                      <DataStatusBadge
                        status={upd.source === 'demo' ? 'DEMO DATA' : 'MANUALLY ENTERED'}
                        compact
                      />
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{upd.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{upd.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* LinkedIn Activity Checklist */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              LinkedIn Activity Checklist
            </h3>
            <div className="space-y-2">
              {li.checklist.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  No LinkedIn checklist items yet.
                </p>
              ) : (
                li.checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleLinkedInChecklistItem(item.id)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-2.5">
                      {item.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-semibold ${
                          item.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase font-mono text-slate-500">
                      {item.category}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
