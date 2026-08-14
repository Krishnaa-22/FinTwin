import { useState } from 'react';
import { ArrowRight, ArrowLeftRight, Check, RotateCcw, Sparkles, ChevronRight } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { scenarios } from '@/lib/financialModel';
import { formatINR, formatINRFull } from '@/lib/financialModel';
import { RadialScore } from '@/components/RadialScore';
import { getGoalIcon } from '@/components/GoalIcons';
import * as LucideIcons from 'lucide-react';
import type { Scenario } from '@/types';

export function WhatIf() {
  const { applyScenario, resetScenario, appliedScenarioId, loading } = useFinancial();
  const [selectedId, setSelectedId] = useState<string>('buy-bike');
  const selected = scenarios.find((s) => s.id === selectedId)!;
  const applied = appliedScenarioId === selectedId;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">What if?</h1>
        <p className="text-sm text-sand-500 mt-1">Test a decision before making it.</p>
      </div>

      {/* Scenario picker */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {scenarios.map((scenario) => {
          const Icon = (LucideIcons as unknown as Record<string, typeof Sparkles>)[scenario.icon] ?? Sparkles;
          const active = selectedId === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => setSelectedId(scenario.id)}
              className={`flex items-center gap-2.5 p-3.5 rounded-xl2 border text-left transition-all duration-200 ${
                active
                  ? 'border-olive-300 bg-olive-50 shadow-soft'
                  : 'border-sand-200 bg-white hover:border-sand-300 hover:bg-sand-50'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-olive-800 text-sand-50' : 'bg-sand-100 text-olive-700'}`}>
                <Icon size={16} strokeWidth={1.8} />
              </div>
              <span className={`text-xs font-medium ${active ? 'text-olive-800' : 'text-ink-700'}`}>
                {scenario.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Simulator */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Scenario parameters */}
        <div className="panel p-6 lg:col-span-1">
          <div className="label mb-2">Scenario</div>
          <h2 className="text-lg font-semibold text-ink-800 mb-1">{selected.label}</h2>
          <p className="text-sm text-sand-500 mb-5">{selected.description}</p>

          {selected.parameters && (
            <div className="space-y-3">
              {selected.parameters.map((param) => (
                <div key={param.label} className="flex items-center justify-between py-2 border-b border-sand-100 last:border-0">
                  <span className="text-xs text-sand-500">{param.label}</span>
                  <span className="text-sm font-semibold text-ink-700 num">{param.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              onClick={() => applyScenario(selected.id, selected.impacts)}
              className="btn-primary w-full"
              disabled={loading || applied}
            >
              {applied ? (
                <>
                  <Check size={15} /> Scenario applied
                </>
              ) : loading ? (
                'Simulating...'
              ) : (
                <>
                  Simulate impact
                  <ArrowRight size={15} />
                </>
              )}
            </button>
            {applied && (
              <button onClick={resetScenario} className="btn-ghost w-full" disabled={loading}>
                <RotateCcw size={14} />
                Reset scenario
              </button>
            )}
          </div>
        </div>

        {/* Before / After comparison */}
        <div className="lg:col-span-2 space-y-5">
          <div className="panel p-6">
            <div className="flex items-center gap-2 mb-5">
              <ArrowLeftRight size={16} className="text-sand-600" />
              <span className="label">Before & after</span>
            </div>

            <div className="grid grid-cols-3 items-center gap-4">
              {/* Before */}
              <div className="text-center">
                <div className="label mb-3">Before</div>
                <div className="flex flex-col items-center">
                  <RadialScore score={selected.healthBefore} size={110} strokeWidth={8} />
                </div>
              </div>

              {/* Arrow + delta */}
              <div className="flex flex-col items-center justify-center">
                <ArrowRight size={28} className="text-sand-400 mb-2" />
                <span className={`display-num text-lg num ${selected.healthAfter < selected.healthBefore ? 'text-danger-500' : 'text-success-600'}`}>
                  {selected.healthAfter > selected.healthBefore ? '+' : ''}
                  {selected.healthAfter - selected.healthBefore}
                </span>
                <span className="text-2xs text-sand-500 mt-0.5">points</span>
              </div>

              {/* After */}
              <div className="text-center">
                <div className="label mb-3">After</div>
                <div className="flex flex-col items-center">
                  <RadialScore score={selected.healthAfter} size={110} strokeWidth={8} />
                </div>
              </div>
            </div>

            {/* Impact breakdown */}
            <div className="mt-6 pt-5 border-t border-sand-200">
              <div className="label mb-3">Impact on goals</div>
              <div className="space-y-2">
                {selected.impacts.map((impact) => {
                  const Icon = getGoalIcon(
                    impact.goalId === 'emergency' ? 'ShieldCheck' :
                    impact.goalId === 'house' ? 'Home' :
                    impact.goalId === 'bike' ? 'Bike' : 'Plane',
                  );
                  return (
                    <div key={impact.goalId} className="flex items-center justify-between p-3 rounded-lg bg-sand-50">
                      <div className="flex items-center gap-2.5">
                        <Icon size={16} className="text-sand-600" />
                        <span className="text-sm font-medium text-ink-700">
                          {impact.goalId === 'masters' ? "Master's" : impact.goalId.charAt(0).toUpperCase() + impact.goalId.slice(1)}
                        </span>
                      </div>
                      <span className={`text-sm font-semibold num ${impact.delayMonths > 0 ? 'text-danger-500' : 'text-success-600'}`}>
                        {impact.delayMonths > 0 ? '+' : ''}{impact.delayMonths} months
                      </span>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between p-3 rounded-lg bg-sand-50">
                  <span className="text-sm font-medium text-ink-700">Monthly free cash flow</span>
                  <span className={`text-sm font-semibold num ${selected.freeCashFlowDelta < 0 ? 'text-danger-500' : 'text-success-600'}`}>
                    {selected.freeCashFlowDelta > 0 ? '+' : ''}{formatINRFull(selected.freeCashFlowDelta)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* FinTwin alternative */}
          {selected.alternative && (
            <div className="panel p-6 bg-gradient-to-br from-olive-50 to-white border-olive-100">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={15} className="text-olive-600" />
                <span className="label text-olive-700">FinTwin alternative</span>
              </div>

              <div className="grid sm:grid-cols-[1fr_auto] gap-5 items-center">
                <div>
                  <h3 className="text-base font-semibold text-olive-800 mb-3">{selected.alternative.title}</h3>
                  <div className="space-y-2">
                    {selected.alternative.results.map((result) => (
                      <div key={result.label} className="flex items-center justify-between">
                        <span className="text-sm text-ink-700">{result.label}</span>
                        <span className={`text-xs font-semibold ${result.status.includes('On track') || result.status.includes('early') ? 'text-success-600' : 'text-warning-600'}`}>
                          {result.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center sm:border-l sm:border-olive-200 sm:pl-5">
                  <div className="label mb-2 text-olive-600">Health</div>
                  <RadialScore score={selected.alternative.health} size={90} strokeWidth={7} />
                </div>
              </div>

              <button
                onClick={() => applyScenario(selected.id, selected.impacts.map((i) => ({ ...i, delayMonths: 0 })))}
                className="btn-primary w-full mt-5"
                disabled={loading}
              >
                {loading ? 'Calculating...' : 'Apply alternative'}
                {!loading && <ChevronRight size={15} />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
