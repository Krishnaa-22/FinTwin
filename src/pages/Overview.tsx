import { useState } from 'react';
import { TrendingUp, Target, ShieldCheck, ArrowRight, Clock3 } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { CashFlowChart } from '@/components/CashFlowChart';
import { GoalTimeline } from '@/components/GoalTimeline';
import { GoalCard } from '@/components/GoalCard';
import { CollisionPanel } from '@/components/CollisionPanel';
import { formatINR, formatINRFull } from '@/lib/financialModel';
import type { PageId } from '@/components/Sidebar';

interface OverviewProps {
  onNavigate: (page: PageId) => void;
}

export function Overview({ onNavigate }: OverviewProps) {
  const { profile, model, financialMetrics, activity, assetBreakdown, liabilityBreakdown, loading, apiError } = useFinancial();
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);


  const metrics = [
    {
      label: 'Monthly Free Cash Flow',
      value: financialMetrics.monthly_cash_flow === null ? '—' : formatINRFull(Math.round(financialMetrics.monthly_cash_flow)),
      icon: TrendingUp,
      iconColor: 'text-olive-600',
      bg: 'bg-olive-50',
    },
    {
      label: 'Goals On Track',
      value: model.goals.some((goal) => goal.status === 'not-assessed') ? 'Not assessed' : `${model.goalsOnTrack} / ${model.totalGoals}`,
      icon: Target,
      iconColor: 'text-success-600',
      bg: 'bg-success-50',
    },
    {
      label: 'Net Worth',
      value: financialMetrics.net_worth === null ? '—' : formatINR(financialMetrics.net_worth, true),
      icon: TrendingUp,
      iconColor: 'text-olive-600',
      bg: 'bg-olive-50',
    },
    {
      label: 'Emergency cash runway',
      value: financialMetrics.emergency_fund_months === null ? '—' : `${financialMetrics.emergency_fund_months.toFixed(1)} months`,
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

      {apiError && <div role="alert" className="panel p-4 border border-red-200 text-sm text-red-700">Backend connection issue: {apiError}. Start the FastAPI server and refresh.</div>}
      {loading && <div className="panel p-4 text-sm text-sand-500">Loading your saved financial profile…</div>}
      {/* Metrics are calculated by the backend from saved records. */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return <div key={m.label} className="panel p-5 flex items-center gap-4 panel-hover"><div className={`w-11 h-11 rounded-lg ${m.bg} flex items-center justify-center shrink-0`}><Icon size={21} className={m.iconColor} strokeWidth={1.8}/></div><div className="min-w-0"><div className="label mb-1">{m.label}</div><div className="display-num text-xl text-ink-800 num">{m.value}</div></div></div>;
        })}
      </div>
      <div className="panel p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><div className="label mb-1">Financial snapshot</div><h2 className="text-lg font-semibold text-ink-800">Your recorded position</h2></div><span className="text-xs text-sand-500">Calculated from saved records · INR</span></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4"><div><div className="text-xs text-sand-500">Total assets</div><div className="text-lg font-semibold num">{financialMetrics.total_assets === null ? '—' : formatINRFull(financialMetrics.total_assets)}</div></div><div><div className="text-xs text-sand-500">Total liabilities</div><div className="text-lg font-semibold num">{financialMetrics.total_liabilities === null ? '—' : formatINRFull(financialMetrics.total_liabilities)}</div></div><div><div className="text-xs text-sand-500">Monthly income</div><div className="text-lg font-semibold num">{financialMetrics.monthly_income === null ? '—' : formatINRFull(financialMetrics.monthly_income)}</div></div><div><div className="text-xs text-sand-500">Monthly expenses</div><div className="text-lg font-semibold num">{financialMetrics.monthly_expenses === null ? '—' : formatINRFull(financialMetrics.monthly_expenses)}</div></div><div><div className="text-xs text-sand-500">Monthly debt payments</div><div className="text-lg font-semibold num">{financialMetrics.monthly_debt_payments === null ? '—' : formatINRFull(financialMetrics.monthly_debt_payments)}</div></div><div><div className="text-xs text-sand-500">Savings rate</div><div className="text-lg font-semibold num">{financialMetrics.savings_rate === null ? 'Not available' : `${financialMetrics.savings_rate.toFixed(1)}%`}</div></div><div><div className="text-xs text-sand-500">Debt payment / income</div><div className="text-lg font-semibold num">{financialMetrics.debt_to_income === null ? 'Not available' : `${financialMetrics.debt_to_income.toFixed(1)}%`}</div></div></div></div>

      <div className="grid lg:grid-cols-2 gap-4"><div className="panel p-5"><h2 className="font-semibold text-ink-800">Asset allocation</h2>{assetBreakdown.length===0?<p className="text-sm text-sand-500 mt-3">Add accounts and assets to see the recorded allocation.</p>:<div className="mt-3 space-y-3">{assetBreakdown.map((item,index)=><div key={`${item.category}-${index}`}><div className="flex justify-between gap-3 text-xs"><span className="text-sand-600">{item.category}</span><b className="num">{formatINRFull(Number(item.amount))}</b></div></div>)}</div>}</div><div className="panel p-5"><h2 className="font-semibold text-ink-800">Liability breakdown</h2>{liabilityBreakdown.length===0?<p className="text-sm text-sand-500 mt-3">Add liabilities to see recorded balances by category.</p>:<div className="mt-3 space-y-3">{liabilityBreakdown.map((item,index)=><div key={`${item.category}-${index}`}><div className="flex justify-between gap-3 text-xs"><span className="text-sand-600">{item.name} · {item.category}</span><b className="num">{formatINRFull(Number(item.amount))}</b></div></div>)}</div>}</div></div>

      {/* Financial Future Timeline */}
      <div className="panel p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="label mb-1">Financial Future</div>
            <h2 className="text-lg font-semibold text-ink-800">Goal timeline · based on your target dates</h2>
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
        <CollisionPanel collision={model.collisions[0]} />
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
        {financialMetrics.monthly_income !== null && financialMetrics.monthly_expenses !== null && financialMetrics.monthly_debt_payments !== null
          ? <CashFlowChart {...model.cashFlow} />
          : <p className="text-sm text-sand-500 rounded-lg bg-sand-50 p-4">Confirm that your income, expense and liability records are complete in Settings to calculate your cash-flow breakdown.</p>}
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

      <div className="panel p-5"><div className="flex items-center gap-2 mb-4"><Clock3 size={16} className="text-sand-500"/><h2 className="font-semibold text-ink-800">Recent activity</h2></div>{activity.length===0?<p className="text-sm text-sand-500">Your recorded transactions and financial record additions will appear here.</p>:<div className="divide-y divide-sand-100">{activity.slice(0,8).map(item=><div key={item.id} className="py-3 flex items-center justify-between gap-3"><div><div className="text-sm font-medium text-ink-700">{item.title}</div><div className="text-xs text-sand-500 mt-1">{item.activity_type.replaceAll('_',' ')} · {item.created_at?new Date(item.created_at).toLocaleDateString():''}</div></div><div className="text-sm font-semibold num text-ink-700">{formatINRFull(Number(item.amount))}</div></div>)}</div>}</div>
      {/* Recommendation */}
    </div>
  );
}
