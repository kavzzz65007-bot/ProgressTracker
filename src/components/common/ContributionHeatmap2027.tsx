import React, { useMemo, useState } from 'react';
import { CalendarDays, Info } from 'lucide-react';
import type { DailyPlatformEntry, DataStatus } from '../../types';
import {
  SHORT_MONTH_NAMES,
  YEAR_2027,
  formatReadableDate,
  formatYMD,
  getAllDaysIn2027,
  getFirstWeekdayOfMonth,
  parseYMD,
} from '../../utils/date2027';
import { DataStatusBadge } from './DataStatusBadge';

interface ContributionHeatmap2027Props {
  title: string;
  unitLabel: string; // e.g., "problems" or "contributions"
  dailyActivity: Record<string, DailyPlatformEntry>;
  status: DataStatus;
  selectedDate?: string;
  onSelectDate?: (ymd: string) => void;
}

function getGreenShadeClass(count: number): string {
  if (count <= 0) {
    return 'bg-slate-200/80 dark:bg-slate-800/90 hover:ring-2 hover:ring-slate-400';
  }
  if (count === 1) {
    return 'bg-emerald-200 dark:bg-emerald-900/90 hover:ring-2 hover:ring-emerald-400';
  }
  if (count <= 3) {
    return 'bg-emerald-400 dark:bg-emerald-700 hover:ring-2 hover:ring-emerald-400';
  }
  if (count <= 5) {
    return 'bg-emerald-500 dark:bg-emerald-500 hover:ring-2 hover:ring-emerald-300';
  }
  return 'bg-emerald-700 dark:bg-emerald-400 hover:ring-2 hover:ring-emerald-200';
}

export const ContributionHeatmap2027: React.FC<ContributionHeatmap2027Props> = ({
  title,
  unitLabel,
  dailyActivity,
  status,
  selectedDate,
  onSelectDate,
}) => {
  const [inspectedDate, setInspectedDate] = useState<string>(selectedDate || '2027-01-15');
  const [hoveredCell, setHoveredCell] = useState<{ date: string; count: number } | null>(null);

  const activeDate = selectedDate ?? inspectedDate;

  // Build 53 week columns for the full 365 days of 2027
  const { weeks, monthLabels, monthlyTotals, total2027, activeDaysCount } = useMemo(() => {
    const allDays = getAllDaysIn2027(); // 365 days, Jan 1 2027 is Friday (weekday 5)
    const jan1Weekday = getFirstWeekdayOfMonth(YEAR_2027, 0); // 5 (Friday)

    const cells: Array<string | null> = [];
    for (let i = 0; i < jan1Weekday; i++) {
      cells.push(null);
    }
    for (const d of allDays) {
      cells.push(d);
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    const weekColumns: Array<Array<string | null>> = [];
    for (let i = 0; i < cells.length; i += 7) {
      weekColumns.push(cells.slice(i, i + 7));
    }

    // Track first column where each month appears
    const mLabels: Array<{ monthIndex: number; colIndex: number }> = [];
    let lastMonth = -1;
    weekColumns.forEach((col, colIndex) => {
      for (const cell of col) {
        if (cell) {
          const { monthIndex } = parseYMD(cell);
          if (monthIndex !== lastMonth) {
            mLabels.push({ monthIndex, colIndex });
            lastMonth = monthIndex;
          }
          break;
        }
      }
    });

    const mTotals = new Array<number>(12).fill(0);
    let total = 0;
    let activeDays = 0;
    for (const day of allDays) {
      const entry = dailyActivity[day];
      if (entry && entry.count > 0) {
        total += entry.count;
        activeDays += 1;
        const { monthIndex } = parseYMD(day);
        mTotals[monthIndex] += entry.count;
      }
    }

    return {
      weeks: weekColumns,
      monthLabels: mLabels,
      monthlyTotals: mTotals,
      total2027: total,
      activeDaysCount: activeDays,
    };
  }, [dailyActivity]);

  // Weekly total for inspected/active date's week
  const weeklyTotal = useMemo(() => {
    const { monthIndex, day } = parseYMD(activeDate);
    const base = new Date(YEAR_2027, monthIndex, day);
    const start = new Date(YEAR_2027, monthIndex, day - base.getDay());
    let sum = 0;
    for (let i = 0; i < 7; i++) {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      if (cur.getFullYear() === YEAR_2027) {
        const key = formatYMD(cur.getFullYear(), cur.getMonth(), cur.getDate());
        sum += dailyActivity[key]?.count ?? 0;
      }
    }
    return sum;
  }, [activeDate, dailyActivity]);

  const inspectedEntry = dailyActivity[activeDate];
  const inspectedMonthIdx = parseYMD(activeDate).monthIndex;

  const handleCellClick = (ymd: string) => {
    setInspectedDate(ymd);
    onSelectDate?.(ymd);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
            <DataStatusBadge status={status} compact />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Full 2027 Calendar (365 days) • {total2027} {unitLabel} logged across {activeDaysCount} active days
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Less</span>
          <span className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-800" />
          <span className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-900" />
          <span className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-700" />
          <span className="w-3 h-3 rounded-sm bg-emerald-500" />
          <span className="w-3 h-3 rounded-sm bg-emerald-700 dark:bg-emerald-400" />
          <span>More</span>
        </div>
      </div>

      {/* Hover readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3 py-2 border border-slate-200/70 dark:border-slate-800">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <CalendarDays className="w-3.5 h-3.5 text-emerald-500" />
          {hoveredCell ? (
            <span>
              <strong>{hoveredCell.date}</strong>: {hoveredCell.count} {unitLabel}
            </span>
          ) : (
            <span>Click any day square in 2027 to inspect or log activity</span>
          )}
        </div>
        <div className="flex items-center gap-3 font-medium text-slate-600 dark:text-slate-300">
          <span>Week total: {weeklyTotal}</span>
          <span>•</span>
          <span>
            {SHORT_MONTH_NAMES[inspectedMonthIdx]} total: {monthlyTotals[inspectedMonthIdx]}
          </span>
        </div>
      </div>

      {/* 365-day grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px]">
          {/* Month header row */}
          <div className="flex ml-8 mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 relative h-4">
            {monthLabels.map((m) => (
              <span
                key={m.monthIndex}
                className="absolute"
                style={{ left: `${(m.colIndex / weeks.length) * 100}%` }}
              >
                {SHORT_MONTH_NAMES[m.monthIndex]}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5">
            {/* Weekday labels */}
            <div className="grid grid-rows-7 gap-1 text-[10px] font-medium text-slate-400 w-7 shrink-0 py-0.5">
              <span />
              <span>Mon</span>
              <span />
              <span>Wed</span>
              <span />
              <span>Fri</span>
              <span />
            </div>

            {/* 53 columns x 7 rows */}
            <div
              className="grid gap-1 flex-1"
              style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
            >
              {weeks.map((week, colIdx) => (
                <div key={colIdx} className="grid grid-rows-7 gap-1">
                  {week.map((ymd, rowIdx) => {
                    if (!ymd) {
                      return <div key={`empty_${colIdx}_${rowIdx}`} className="w-full aspect-square" />;
                    }
                    const entry = dailyActivity[ymd];
                    const count = entry?.count ?? 0;
                    const isSelected = activeDate === ymd;

                    return (
                      <button
                        key={ymd}
                        type="button"
                        onClick={() => handleCellClick(ymd)}
                        onMouseEnter={() => setHoveredCell({ date: ymd, count })}
                        onMouseLeave={() => setHoveredCell(null)}
                        title={`${ymd}: ${count} ${unitLabel}${entry?.source === 'demo' ? ' (DEMO)' : entry?.source === 'manual' ? ' (Manual)' : ''}`}
                        aria-label={`${ymd}: ${count} ${unitLabel}`}
                        className={`w-full aspect-square rounded-[3px] transition-all ${getGreenShadeClass(count)} ${
                          isSelected ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900' : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Selected date detail panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Selected Date Details
          </p>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {formatReadableDate(activeDate)}
          </p>
          {inspectedEntry && inspectedEntry.count > 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Logged: <strong>{inspectedEntry.count} {unitLabel}</strong>
              {inspectedEntry.easy !== undefined &&
                ` (Easy: ${inspectedEntry.easy}, Medium: ${inspectedEntry.medium ?? 0}, Hard: ${inspectedEntry.hard ?? 0})`}
              {inspectedEntry.note ? ` — "${inspectedEntry.note}"` : ''}
            </p>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No {unitLabel} recorded for {activeDate}.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {inspectedEntry?.source === 'demo' && <DataStatusBadge status="DEMO DATA" compact />}
          {inspectedEntry?.source === 'manual' && <DataStatusBadge status="MANUALLY ENTERED" compact />}
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Info className="w-3.5 h-3.5" />
            Live API: NOT CONNECTED
          </span>
        </div>
      </div>
    </div>
  );
};
