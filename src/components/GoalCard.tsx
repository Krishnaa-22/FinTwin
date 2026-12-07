import type { Goal } from '@/types';
import { getGoalIcon } from './GoalIcons';
import { formatINR, formatINRFull } from '@/lib/financialModel';

interface GoalCardProps {
  goal: Goal;
  expanded?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

const statusConfig: Record<Goal['status'], { label: string; color: string; bg: string; bar: string }> = {
  'on-track': { label: 'On Track', color: 'text-success-600', bg: 'bg-success-50', bar: 'bg-success-400' },
  'at-risk': { label: 'At Risk', color: 'text-warning-600', bg: 'bg-warning-50', bar: 'bg-warning-400' },
  'delayed': { label: 'Delayed', color: 'text-danger-500', bg: 'bg-danger-50', bar: 'bg-danger-400' },
  'completed': { label: 'Completed', color: 'text-olive-700', bg: 'bg-olive-50', bar: 'bg-olive-500' },
  'not-assessed': { label: 'Needs data', color: 'text-sand-600', bg: 'bg-sand-100', bar: 'bg-sand-300' },
};

export function GoalCard({ goal, expanded, onClick, compact }: GoalCardProps) {
  const Icon = getGoalIcon(goal.icon);
  const status = statusConfig[goal.status];
  const progress = (goal.currentAmount / goal.targetAmount) * 100;

  return (
    <div
      onClick={onClick}
      className={`panel panel-hover p-5 ${onClick ? 'cursor-pointer' : ''} transition-all duration-200`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sand-100 flex items-center justify-center text-olive-700">
            <Icon size={19} strokeWidth={1.8} />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink-800">{goal.name}</div>
            <div className="text-xs text-sand-500 capitalize">{goal.category}</div>
          </div>
        </div>
        <span className={`text-2xs font-semibold px-2.5 py-1 rounded-full ${status.bg} ${status.color} tracking-wide uppercase`}>
          {status.label}
        </span>
      </div>

      <div className="flex items-baseline justify-between mb-2">
        <span className="display-num text-xl text-ink-800">
          {formatINR(goal.currentAmount, true)}
          <span className="text-sand-400 text-sm font-sans"> / {formatINR(goal.targetAmount, true)}</span>
        </span>
        <span className="text-sm font-semibold text-ink-700 num">{Math.round(progress)}%</span>
      </div>

      <div className="h-1.5 bg-sand-100 rounded-full overflow-hidden mb-4">
        <div
          className={`h-full ${status.bar} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>

      {!compact && (
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <div className="text-sand-500 mb-0.5">Target</div>
            <div className="font-medium text-ink-700">{goal.targetDate}</div>
          </div>
          <div>
            <div className="text-sand-500 mb-0.5">Monthly</div>
            <div className="font-medium text-ink-700 num">{formatINRFull(goal.monthlyAllocation)}</div>
          </div>
        </div>
      )}

      {expanded && (
        <div className="mt-5 pt-5 border-t border-sand-200 space-y-3 animate-fade-in">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-sand-500 mb-0.5">Probability</div>
              <div className="font-semibold text-ink-700 num">{goal.probability > 0 ? `${goal.probability}%` : 'Not modeled'}</div>
            </div>
            <div>
              <div className="text-sand-500 mb-0.5">Priority</div>
              <div className="font-semibold text-ink-700">
                {goal.priority === 1 ? 'High' : goal.priority === 2 ? 'Medium' : 'Low'}
              </div>
            </div>
            {goal.delayMonths ? (
              <div className="col-span-2">
                <div className="text-sand-500 mb-0.5">Projected delay</div>
                <div className="font-semibold text-danger-500">+{goal.delayMonths} months</div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
