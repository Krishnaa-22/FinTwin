import { useState } from 'react';
import { ArrowDown, ShieldAlert, Activity, HeartPulse, Briefcase, TrendingDown, Building2, Settings2, RotateCcw } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { stressScenarios } from '@/lib/financialModel';
import { formatINR, formatINRFull } from '@/lib/financialModel';
import { getGoalIcon } from '@/components/GoalIcons';
import type { StressScenario } from '@/types';

const iconMap: Record<string, typeof ShieldAlert> = {
  Briefcase,
  TrendingDown,
  AlertTriangle: Activity,
  Activity,
  HeartPulse,
  Settings2,
  Building2,
};

const riskConfig = {
  olive: { label: 'Low risk', color: 'text-success-600', bg: 'bg-success-50', border: 'border-success-200', bar: 'bg-success-400' },
  amber: { label: 'Moderate risk', color: 'text-warning-600', bg: 'bg-warning-50', border: 'border-warning-200', bar: 'bg-warning-400' },
  red: { label: 'High risk', color: 'text-danger-500', bg: 'bg-danger-50', border: 'border-danger-200', bar: 'bg-danger-400' },
};

export function StressTest() {
  const { model } = useFinancial();
  const [selectedId, setSelectedId] = useState<string>('job-loss');
  const [simulated, setSimulated] = useState(false);

  const selected = stressScenarios.find((s) => s.id === selectedId)!;
  const risk = riskConfig[selected.riskLevel];

  const handleSimulate = () => setSimulated(true);
  const handleReset = () => setSimulated(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Financial Stress Test</h1>
        <p className="text-sm text-sand-500 mt-1">How resilient is your financial future?</p>
      </div>

      {/* Scenario buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {stressScenarios.map((scenario) => {
          const Icon = iconMap[scenario.icon] ?? ShieldAlert;
          const active = selectedId === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => { setSelectedId(scenario.id); setSimulated(false); }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl2 border transition-all duration-200 ${
                active
                  ? 'border-ink-400 bg-ink-50 shadow-soft'
                  : 'border-sand-200 bg-white hover:border-sand-300'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${active ? 'bg-ink-800 text-sand-50' : 'bg-sand-100 text-ink-600'}`}>
                <Icon size={17} strokeWidth={1.8} />
              </div>
              <div className="text-center">
                <div className={`text-xs font-medium ${active ? 'text-ink-800' : 'text-ink-700'}`}>{scenario.label}</div>
                <div className="text-2xs text-sand-500 mt-0.5">{scenario.duration}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Flow: Current → Stress → New future */}
      <div className="panel p-6 lg:p-8">
        <div className="grid lg:grid-cols-3 gap-6 items-center">
          {/* Current plan */}
          <div className="text-center">
            <div className="label mb-3">Current plan</div>
            <div className="display-num text-3xl text-ink-800 num">{model.healthScore}</div>
            <div className="text-xs text-sand-500 mt-1">Financial health</div>
            <div className="mt-4 p-3 rounded-lg bg-sand-50 border border-sand-200">
              <div className="text-xs text-sand-500 mb-1">Goals achievable</div>
              <div className="text-sm font-semibold text-ink-700 num">{model.goalsOnTrack} / {model.totalGoals}</div>
            </div>
          </div>

          {/* Stress event */}
          <div className="flex flex-col items-center">
            <ArrowDown size={20} className="text-sand-300 mb-3" />
            <div className={`px-5 py-4 rounded-xl2 border-2 ${risk.border} ${risk.bg} text-center`}>
              <ShieldAlert size={24} className={`${risk.color} mx-auto mb-2`} />
              <div className="text-sm font-semibold text-ink-800">{selected.label}</div>
              <div className="text-xs text-sand-500 mt-0.5">{selected.description}</div>
            </div>
            <ArrowDown size={20} className="text-sand-300 mt-3" />
          </div>

          {/* New projected future */}
          <div className="text-center">
            <div className="label mb-3">New projected future</div>
            <div className={`display-num text-3xl num ${risk.color}`}>
              {simulated ? Math.max(model.healthScore - (selected.riskLevel === 'red' ? 22 : selected.riskLevel === 'amber' ? 14 : 8), 30) : '—'}
            </div>
            <div className="text-xs text-sand-500 mt-1">Projected health</div>
            <div className="mt-4 p-3 rounded-lg bg-sand-50 border border-sand-200">
              <div className="text-xs text-sand-500 mb-1">Goals still achievable</div>
              <div className={`text-sm font-semibold num ${risk.color}`}>{selected.goalsAchievable} / {selected.totalGoals}</div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-6">
          {simulated ? (
            <button onClick={handleReset} className="btn-secondary">
              <RotateCcw size={14} />
              Reset simulation
            </button>
          ) : (
            <button onClick={handleSimulate} className="btn-primary">
              Run stress test
              <ArrowDown size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {simulated && (
        <div className="grid lg:grid-cols-3 gap-5 animate-slide-up">
          {/* Runway */}
          <div className="panel p-6">
            <div className="label mb-3">Survival runway</div>
            <div className="display-num text-4xl text-ink-800 num">{selected.runway}</div>
            <div className="text-sm text-sand-500 mt-1">months of expenses covered</div>
            <div className="mt-4 h-2 bg-sand-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${risk.bar} rounded-full transition-all duration-700`}
                style={{ width: `${Math.min((selected.runway / 18) * 100, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-2xs text-sand-400 mt-1.5">
              <span>0 months</span>
              <span>18 months</span>
            </div>
          </div>

          {/* Goals affected */}
          <div className="panel p-6">
            <div className="label mb-3">Goals affected</div>
            <div className="display-num text-4xl text-ink-800 num">{selected.goalsAffected}</div>
            <div className="text-sm text-sand-500 mt-1">of {selected.totalGoals} total goals</div>
            <div className="mt-4 flex gap-1.5">
              {Array.from({ length: selected.totalGoals }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-2 rounded-full ${i < selected.goalsAffected ? risk.bar : 'bg-sand-100'}`}
                />
              ))}
            </div>
          </div>

          {/* Adjustment required */}
          <div className="panel p-6">
            <div className="label mb-3">Minimum adjustment required</div>
            <div className={`display-num text-4xl num ${risk.color}`}>{formatINR(selected.adjustmentRequired)}</div>
            <div className="text-sm text-sand-500 mt-1">per month to restore plan</div>
            <div className={`mt-4 px-3 py-2 rounded-lg ${risk.bg} ${risk.border} border`}>
              <span className={`text-xs font-medium ${risk.color}`}>{risk.label}</span>
            </div>
          </div>
        </div>
      )}

      {/* Timeline shift */}
      {simulated && (
        <div className="panel p-6 animate-slide-up">
          <div className="label mb-4">Goal timeline shifts</div>
          <div className="space-y-3">
            {selected.timelineShift.map((shift) => {
              const Icon = getGoalIcon(
                shift.goalId === 'emergency' ? 'ShieldCheck' :
                shift.goalId === 'house' ? 'Home' :
                shift.goalId === 'bike' ? 'Bike' : 'Plane',
              );
              const goal = model.goals.find((g) => g.id === shift.goalId);
              return (
                <div key={shift.goalId} className="flex items-center gap-4">
                  <div className="flex items-center gap-2.5 w-40 shrink-0">
                    <Icon size={16} className="text-sand-600" />
                    <span className="text-sm font-medium text-ink-700">
                      {shift.goalId === 'masters' ? "Master's" : shift.goalId.charAt(0).toUpperCase() + shift.goalId.slice(1)}
                    </span>
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <span className="text-xs text-sand-500 num shrink-0">{goal?.targetDate ?? '—'}</span>
                    <ArrowDown size={14} className="text-sand-300 rotate-[-90deg]" />
                    <span className="text-xs font-semibold text-danger-500 num">
                      +{shift.delayMonths} months delay
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
