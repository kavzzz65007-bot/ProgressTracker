import React from 'react';
import { AlertTriangle, CheckCircle2, Edit3, FlaskConical, PlugZap } from 'lucide-react';
import type { DataStatus } from '../../types';

interface DataStatusBadgeProps {
  status: DataStatus;
  compact?: boolean;
}

const STATUS_CONFIG: Record<
  DataStatus,
  {
    classes: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  'DEMO DATA': {
    classes:
      'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    icon: FlaskConical,
  },
  'MANUALLY ENTERED': {
    classes:
      'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    icon: Edit3,
  },
  'NOT CONNECTED': {
    classes:
      'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    icon: PlugZap,
  },
  'LIVE DATA': {
    classes:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    icon: CheckCircle2,
  },
};

export const DataStatusBadge: React.FC<DataStatusBadgeProps> = ({ status, compact = false }) => {
  const cfg = STATUS_CONFIG[status] ?? {
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
    icon: AlertTriangle,
  };
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide uppercase ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } ${cfg.classes}`}
    >
      <Icon className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{status}</span>
    </span>
  );
};
