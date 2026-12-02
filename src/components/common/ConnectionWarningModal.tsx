import React from 'react';
import { AlertTriangle, PlugZap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CONNECTION_UNAVAILABLE_MESSAGE,
  NO_REALTIME_INFO_MESSAGE,
} from '../../services/integrationStatus';
import { Modal } from './Modal';
import { DataStatusBadge } from './DataStatusBadge';

export const ConnectionWarningModal: React.FC = () => {
  const { connectionWarning, closeConnectionWarning } = useApp();

  return (
    <Modal
      open={connectionWarning.open}
      onClose={closeConnectionWarning}
      title={`${connectionWarning.platformLabel || 'External Service'} — Integration Status`}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <DataStatusBadge status="NOT CONNECTED" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Phase 1 Architecture Notice
          </span>
        </div>

        <div className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
              {CONNECTION_UNAVAILABLE_MESSAGE}
            </p>
            <p className="text-xs text-rose-700 dark:text-rose-300">
              {NO_REALTIME_INFO_MESSAGE}
            </p>
          </div>
        </div>

        {connectionWarning.details && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <PlugZap className="w-3.5 h-3.5 text-indigo-500" />
              <span>Future Phase Integration Plan</span>
            </div>
            <p>{connectionWarning.details}</p>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={closeConnectionWarning}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Understood
          </button>
        </div>
      </div>
    </Modal>
  );
};
