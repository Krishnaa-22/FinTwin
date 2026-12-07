import type { Goal } from '@/types';
import { getGoalIcon } from './GoalIcons';
import { formatINR } from '@/lib/financialModel';

interface GoalTimelineProps {
  goals: Goal[];
}

interface TimelineEntry {
  goal: Goal;
  year: number;
  quarter: number;
}

const statusDot: Record<Goal['status'], string> = {
  'on-track': 'bg-success-400',
  'at-risk': 'bg-warning-400',
  'delayed': 'bg-danger-400',
  'completed': 'bg-olive-500',
  'not-assessed': 'bg-sand-300',
};

const statusLine: Record<Goal['status'], string> = {
  'on-track': 'bg-success-300',
  'at-risk': 'bg-warning-300',
  'delayed': 'bg-danger-300',
  'completed': 'bg-olive-400',
  'not-assessed': 'bg-sand-300',
};

function parseDate(dateStr: string): { year: number; month: number } | null {
  if (!dateStr) return null;
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function GoalTimeline({ goals }: GoalTimelineProps) {
  const datedGoals = goals.map((goal) => ({ goal, date: parseDate(goal.targetDate) })).filter((item): item is { goal: Goal; date: { year: number; month: number } } => item.date !== null);
  const currentYear = new Date().getFullYear();
  const allYears = datedGoals.map((item) => item.date.year);
  const baseYear = Math.min(currentYear, ...allYears);
  const endYear = Math.max(currentYear + 4, ...allYears);
  const years = Array.from({ length: endYear - baseYear + 1 }, (_, i) => baseYear + i);
  const entries: TimelineEntry[] = datedGoals.map(({ goal, date }) => ({ goal, year: date.year, quarter: Math.floor(date.month / 3) }));

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[760px]">
        {/* Year headers */}
        <div className="grid mb-4" style={{ gridTemplateColumns: `180px repeat(${years.length}, 1fr)` }}>
          <div className="label pr-4">Goals</div>
          {years.map((y) => (
            <div key={y} className="text-center">
              <span className="text-sm font-semibold text-ink-700 display-num">{y}</span>
            </div>
          ))}
        </div>

        {/* Year grid lines */}
        <div className="relative">
          <div className="grid h-full absolute inset-0 pointer-events-none" style={{ gridTemplateColumns: `180px repeat(${years.length}, 1fr)` }}>
            <div />
            {years.map((y) => (
              <div key={y} className="border-l border-sand-200" />
            ))}
          </div>

          {/* Goal rows */}
          <div className="relative space-y-3">
            {entries.length === 0 ? <p className="text-sm text-sand-500 py-5">Add target dates to your goals to see them on the timeline.</p> : entries.map((entry) => {
              const Icon = getGoalIcon(entry.goal.icon);
              const yearIndex = entry.year - baseYear;
              const quarterOffset = entry.quarter / 4;
              const leftPercent = (yearIndex + quarterOffset) / years.length;
              const progress = (entry.goal.currentAmount / entry.goal.targetAmount) * 100;
              const dotLeft = `${leftPercent * 100}%`;

              return (
                <div key={entry.goal.id} className="flex items-center h-14 group">
                  {/* Goal label */}
                  <div className="w-[180px] pr-4 flex items-center gap-2.5 shrink-0">
                    <div className="w-8 h-8 rounded-lg bg-sand-100 flex items-center justify-center text-olive-700 shrink-0">
                      <Icon size={16} strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-ink-700 truncate">{entry.goal.name}</div>
                      <div className="text-2xs text-sand-500 num">
                        {formatINR(entry.goal.currentAmount, true)} / {formatINR(entry.goal.targetAmount, true)}
                      </div>
                    </div>
                  </div>

                  {/* Timeline track */}
                  <div className="flex-1 relative h-14">
                    {/* Track line */}
                    <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-sand-200 rounded-full" />

                    {/* Progress fill */}
                    <div
                      className={`absolute top-1/2 left-0 -translate-y-1/2 h-1 ${statusLine[entry.goal.status]} rounded-full transition-all duration-700`}
                      style={{ width: `${Math.min(progress, 100) * leftPercent}%` }}
                    />

                    {/* Target marker */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center transition-all duration-300 group-hover:scale-110"
                      style={{ left: dotLeft }}
                    >
                      <div className={`w-3 h-3 rounded-full ${statusDot[entry.goal.status]} ring-4 ring-sand-50`} />
                      <div className="absolute top-5 whitespace-nowrap text-2xs font-medium text-sand-600 num bg-sand-50 px-1.5 py-0.5 rounded">
                        {entry.goal.targetDate}
                      </div>
                      {entry.goal.delayMonths ? (
                        <div className="absolute -top-5 whitespace-nowrap text-2xs font-semibold text-danger-500">
                          +{entry.goal.delayMonths}mo
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dependency legend */}
        <div className="mt-6 pt-4 border-t border-sand-200 flex items-center gap-5 text-2xs text-sand-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-success-400" /> On track
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-warning-400" /> At risk
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-danger-400" /> Delayed
          </div>
          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sand-300" /> Needs data</div>
          <div className="ml-auto text-sand-400">Scroll horizontally to explore timeline</div>
        </div>
      </div>
    </div>
  );
}
