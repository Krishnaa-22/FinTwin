import { useState } from 'react';
import { TrendingUp, Target, ShieldCheck, ArrowRight } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { RadialScore } from '@/components/RadialScore';
import { CashFlowChart } from '@/components/CashFlowChart';
import { GoalTimeline } from '@/components/GoalTimeline';
import { GoalCard } from '@/components/GoalCard';
import { CollisionPanel } from '@/components/CollisionPanel';
import { RecommendationPanel } from '@/components/RecommendationPanel';
import { formatINR, formatINRFull } from '@/lib/financialModel';
import { useCountUp } from '@/hooks/useCountUp';
import type { PageId } from '@/components/Sidebar';

interface OverviewProps {
  onNavigate: (page: PageId) => void;
}

export function Overview({ onNavigate }: OverviewProps) {
  const { profile, model, applyOptimizedPlan } = useFinancial();
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);

  const fcfAnim = useCountUp(model.freeCashFlow, { start: true });
  const bufferAnim = useCountUp(model.buffer, { start: true });

  const metrics = [
    {
      label: 'Monthly Free Cash Flow',
      value: formatINRFull(Math.round(fcfAnim)),
      icon: TrendingUp,
      iconColor: 'text-olive-600',
      bg: 'bg-olive-50',
    },
    {
      label: 'Goals On Track',
      value: `${model.goalsOnTrack} / ${model.totalGoals}`,
      icon: Target,
      iconColor: 'text-success-600',
      bg: 'bg-success-50',
    },
    {
      label: 'Financial Buffer',
      value: formatINR(Math.round(bufferAnim), true),
      icon: ShieldCheck,
      iconColor: 'text-ink-600',
      bg: 'bg-sand-100',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">
            {profile.greeting}, {profile.name}.
          </h1>
          <div className="text-sm text-sand-500 mt-1">
            Financial outlook · <span className="text-ink-600 font-medium">{profile.reportMonth}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-sm" onClick={() => onNavigate('whatif')}>
            Run simulation
          </button>
        </div>
      </div>

      {/* Health panel + metrics */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="panel p-6 lg:col-span-1 flex flex-col items-center justify-center text-center">
          <div className="label mb-5">Financial Health</div>
          <RadialScore
            score={model.healthScore}
            sublabel={model.healthLabel}
            size={160}
            strokeWidth={10}
          />
          <p className="text-sm text-sand-600 mt-5 max-w-xs">
            Your current plan can achieve {model.goalsOnTrack} of {model.totalGoals} major goals within their target windows.
          </p>
        </div>

        <div className="lg:col-span-2 grid sm:grid-cols-1 gap-5">
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="panel p-5 flex items-center gap-5 panel-hover">
                <div className={`w-12 h-12 rounded-lg ${m.bg} flex items-center justify-center shrink-0`}>
                  <Icon size={22} className={m.iconColor} strokeWidth={1.8} />
                </div>
                <div className="flex-1">
                  <div className="label mb-1">{m.label}</div>
                  <div className="display-num text-2xl text-ink-800 num">{m.value}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Financial Future Timeline */}
      <div className="panel p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="label mb-1">Financial Future</div>
            <h2 className="text-lg font-semibold text-ink-800">Goal timeline · 2026–2030</h2>
          </div>
          <button onClick={() => onNavigate('goals')} className="btn-ghost text-sm">
            View all goals
            <ArrowRight size={14} />
          </button>
        </div>
        <GoalTimeline goals={model.goals} />
      </div>

      {/* Collision Panel */}
      {model.collisions.length > 0 && (
        <CollisionPanel collision={model.collisions[0]} onApplyOptimized={applyOptimizedPlan} />
      )}

      {/* Cash Flow */}
      <div className="panel p-6">
        <div className="flex items-center justify-between mb-1">
          <div>
            <div className="label mb-1">Cash Flow</div>
            <h2 className="text-lg font-semibold text-ink-800">Income & allocation</h2>
          </div>
        </div>
        <p className="text-sm text-sand-500 mb-5">
          Monthly income of <span className="font-medium text-ink-700 num">{formatINRFull(model.cashFlow.income)}</span> distributed across essentials, spending, and goals.
        </p>
        <CashFlowChart {...model.cashFlow} />
      </div>

      {/* Goals Overview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink-800">Goals overview</h2>
          <button onClick={() => onNavigate('goals')} className="btn-ghost text-sm">
            Manage goals
            <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {model.goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              expanded={expandedGoal === goal.id}
              onClick={() => setExpandedGoal(expandedGoal === goal.id ? null : goal.id)}
            />
          ))}
        </div>
      </div>

      {/* Recommendation */}
      <RecommendationPanel recommendation={model.recommendation} />
    </div>
  );
}
