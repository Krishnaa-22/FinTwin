import { useEffect, useState } from 'react';
import { ArrowDown, GitBranch, AlertTriangle, Target, TrendingUp } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { GoalCard } from '@/components/GoalCard';
import { getGoalIcon } from '@/components/GoalIcons';
import { formatINR, formatINRFull } from '@/lib/financialModel';
import type { Goal, GoalStatus } from '@/types';

type Filter = 'all' | GoalStatus;

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'on-track', label: 'On Track' },
  { id: 'at-risk', label: 'At Risk' },
  { id: 'delayed', label: 'Delayed' },
  { id: 'completed', label: 'Completed' },
  { id: 'not-assessed', label: 'Needs data' },
];


export function Goals() {
  const { model, collisionAnalysis: analysis } = useFinancial();
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => { if (!selected && model.goals.length) setSelected(model.goals[0].id); }, [selected, model.goals]);

  const filtered = filter === 'all' ? model.goals : model.goals.filter((g) => g.status === filter);
  const selectedGoal = model.goals.find((g) => g.id === selected);

  const totalCapital = model.cashFlow.goals;
  const totalTarget = model.goals.reduce((s, g) => s + g.targetAmount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Your goals</h1>
        <p className="text-sm text-sand-500 mt-1">Your recorded goals competing for one monthly savings pool.</p>
      </div>

      {/* Capital competition visualization */}
      <div className="panel p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="label mb-1">Capital allocation</div>
            <h2 className="text-lg font-semibold text-ink-800">₹{formatINRFull(totalCapital).replace('₹', '')} <span className="text-sand-400 font-normal text-sm">/ month across {model.goals.length} goals</span></h2>
          </div>
          <div className="text-right">
            <div className="text-2xs text-sand-500">Total target capital</div>
            <div className="text-sm font-semibold text-ink-700 num">{formatINR(totalTarget)}</div>
          </div>
        </div>

        {/* Stacked allocation bar */}
        <div className="flex h-8 rounded-lg overflow-hidden border border-sand-200 mb-4">
          {model.goals.map((goal, i) => {
            const colors = ['#6D28D9', '#7C3AED', '#4F46E5', '#2563EB', '#1D4ED8'];
            const width = totalCapital > 0 ? (goal.monthlyAllocation / totalCapital) * 100 : 0;
            return (
              <div
                key={goal.id}
                className="flex items-center justify-center text-2xs font-medium text-sand-50 transition-all duration-500 hover:brightness-110"
                style={{ width: `${width}%`, backgroundColor: colors[i % colors.length] }}
                title={`${goal.name}: ${formatINRFull(goal.monthlyAllocation)}/mo`}
              >
                {width > 12 ? goal.name : ''}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {model.goals.map((goal, i) => {
            const colors = ['#6D28D9', '#7C3AED', '#4F46E5', '#2563EB', '#1D4ED8'];
            return (
              <div key={goal.id} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: colors[i % colors.length] }} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-ink-700 truncate">{goal.name}</div>
                  <div className="text-2xs text-sand-500 num">{formatINR(goal.monthlyAllocation)}/mo</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {analysis && <div className={`panel p-5 ${analysis.has_collision ? 'border border-amber-300' : ''}`}>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="label mb-1">Goal collision detection</div><h2 className="text-base font-semibold text-ink-800">{!analysis.data_complete ? 'Complete your financial profile to assess goal funding' : analysis.has_collision ? 'Your goals exceed available monthly savings' : 'Current goal contributions fit the available savings pool'}</h2><p className="text-xs text-sand-500 mt-1">Funding order uses priority (1 = highest), then record creation order.</p></div><div className="text-right"><div className="text-xs text-sand-500">Monthly funding deficit</div><div className="text-lg font-semibold num">{analysis.monthly_funding_deficit === null ? 'Not available' : formatINR(Number(analysis.monthly_funding_deficit))}</div></div></div>
        {!analysis.data_complete && <p className="mt-3 text-xs text-sand-500">Go to Settings → Your financial records and confirm income, expenses and liabilities are complete. Missing categories are not assumed to be zero.</p>}
        {analysis.conflicting_goals?.length > 0 && <div className="mt-4 space-y-2">{analysis.conflicting_goals.map((item: any) => <div key={item.goal_id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-sand-50 p-3"><span className="text-sm font-medium">{item.name}</span><span className="text-xs text-amber-700">Underfunded by {formatINRFull(Number(item.monthly_shortfall))}/mo · Suggested priority {item.suggested_priority}</span></div>)}</div>}
        <div className="mt-4 grid sm:grid-cols-2 gap-3">{analysis.goal_projections?.map((item: any) => <div key={item.goal_id} className="rounded-lg border border-sand-200 p-3"><div className="text-sm font-medium">{item.name}</div><div className="text-xs text-sand-500 mt-1">Funded {formatINRFull(Number(item.funded_monthly))}/mo · {item.projected_completion_months === null ? 'No funded completion date' : `${item.projected_completion_months} months to completion${item.projected_completion_date ? ` · ${item.projected_completion_date}` : ''}`}</div></div>)}</div>
      </div>}

      {/* Filters */}
      <div className="flex items-center gap-1 bg-sand-100 p-0.5 rounded-lg w-fit overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap ${
              filter === f.id ? 'bg-white text-ink-800 shadow-subtle' : 'text-sand-600 hover:text-ink-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Goal list */}
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
          {filtered.length === 0 ? (
            <div className="panel p-8 text-center sm:col-span-2">
              <Target size={28} className="text-sand-300 mx-auto mb-3" />
              <p className="text-sm text-sand-500">No goals match this filter. Create goals in Settings → Your financial records.</p>
            </div>
          ) : (
            filtered.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                expanded={false}
                onClick={() => setSelected(goal.id)}
              />
            ))
          )}
        </div>

        {/* Goal detail / impact analysis */}
        <div className="lg:col-span-1">
          {selectedGoal && <GoalDetail goal={selectedGoal} impacts={[]} />}
        </div>
      </div>
    </div>
  );
}

function GoalDetail({ goal, impacts }: { goal: Goal; impacts: { goalId: string; label: string; delay: number }[] }) {
  const Icon = getGoalIcon(goal.icon);
  const progress = (goal.currentAmount / goal.targetAmount) * 100;

  const targetDate = goal.targetDate ? new Date(goal.targetDate) : null;
  const now = new Date();
  const monthsToTarget = targetDate && !Number.isNaN(targetDate.getTime())
    ? Math.max(0, (targetDate.getFullYear()-now.getFullYear())*12 + targetDate.getMonth()-now.getMonth())
    : null;

  const requiredContribution = Math.max(
    0,
    (goal.targetAmount - goal.currentAmount) / Math.max(monthsToTarget ?? 1, 1),
  );

  return (
    <div className="panel p-5 sticky top-6 animate-scale-in">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-lg bg-sand-100 flex items-center justify-center text-olive-700">
          <Icon size={19} strokeWidth={1.8} />
        </div>
        <div>
          <div className="text-sm font-semibold text-ink-800">{goal.name}</div>
          <div className="text-xs text-sand-500">{goal.category}</div>
        </div>
      </div>

      <div className="space-y-4">
        <DetailRow label="Target amount" value={formatINR(goal.targetAmount)} />
        <DetailRow label="Current progress" value={`${formatINR(goal.currentAmount, true)} (${Math.round(progress)}%)`} />
        <DetailRow label="Required monthly" value={monthsToTarget === null ? "Set a target date" : formatINRFull(Math.round(requiredContribution))} />
        <DetailRow label="Current monthly" value={formatINRFull(goal.monthlyAllocation)} />
        <DetailRow label="Probability of success" value={goal.probability ? `${goal.probability}%` : "Not modeled"} />
        <DetailRow label="Target date" value={targetDate ? targetDate.toLocaleDateString("en-IN",{month:"short",year:"numeric"}) : "Not set"} />
      </div>

      {impacts.length > 0 && (
        <div className="mt-5 pt-5 border-t border-sand-200">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch size={14} className="text-sand-600" />
            <span className="label">Impact analysis</span>
          </div>
          <div className="space-y-2">
            {impacts.map((impact) => {
              const ImpactIcon = getGoalIcon(
                impact.goalId === 'emergency' ? 'ShieldCheck' :
                impact.goalId === 'house' ? 'Home' :
                impact.goalId === 'bike' ? 'Bike' : 'Plane',
              );
              return (
                <div key={impact.goalId} className="flex items-center justify-between p-2.5 rounded-lg bg-sand-50">
                  <div className="flex items-center gap-2">
                    <ImpactIcon size={15} className="text-sand-600" />
                    <span className="text-xs font-medium text-ink-700">{impact.label}</span>
                  </div>
                  <span className={`text-xs font-semibold num ${impact.delay < 0 ? 'text-danger-500' : 'text-success-600'}`}>
                    {impact.delay > 0 ? '+' : ''}{impact.delay} months
                  </span>
                </div>
              );
            })}
          </div>

          {/* Mini relationship graph */}
          <div className="mt-4 p-3 rounded-lg border border-sand-200">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-ink-100 text-xs font-medium text-ink-700">
                <Icon size={13} /> {goal.name}
              </div>
              <ArrowDown size={14} className="text-sand-400 rotate-[-90deg]" />
              <div className="flex flex-wrap gap-1.5 justify-center">
                {impacts.map((impact) => (
                  <div key={impact.goalId} className="px-2 py-1 rounded-md bg-warning-50 text-2xs font-medium text-warning-600">
                    {impact.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {goal.status === 'at-risk' && (
        <div className="mt-4 p-3 rounded-lg bg-warning-50 border border-warning-100 flex items-start gap-2">
          <AlertTriangle size={15} className="text-warning-600 shrink-0 mt-0.5" />
          <div className="text-xs text-warning-700">
            <span className="font-semibold">Conflict detected.</span> This goal is drawing capital from shared goals. Consider delaying by 4 months.
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-sand-500">{label}</span>
      <span className="text-sm font-semibold text-ink-700 num">{value}</span>
    </div>
  );
}
