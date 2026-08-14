import { ArrowDown, ArrowRight, AlertCircle, Check, Sparkles } from 'lucide-react';
import type { ModelResult } from '@/lib/financialModel';
import { formatINR } from '@/lib/financialModel';
import { getGoalIcon } from './GoalIcons';

interface CollisionPanelProps {
  collision: ModelResult['collisions'][number];
  onApplyOptimized: () => void;
}

export function CollisionPanel({ collision, onApplyOptimized }: CollisionPanelProps) {
  const Icon = getGoalIcon('Bike');

  return (
    <div className="panel p-6 animate-slide-up">
      <div className="flex items-start justify-between mb-1">
        <div>
          <div className="label mb-1.5">Goal collisions detected</div>
          <p className="text-sm text-sand-600">Some decisions are competing for the same capital.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-2xs font-semibold px-2.5 py-1 rounded-full bg-warning-50 text-warning-600 uppercase tracking-wide">
          <AlertCircle size={11} /> {collision.risk} risk
        </span>
      </div>

      <div className="mt-5 grid lg:grid-cols-2 gap-6">
        {/* Collision source */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-lg bg-ink-100 flex items-center justify-center text-ink-700">
              <Icon size={20} strokeWidth={1.8} />
            </div>
            <div>
              <div className="text-sm font-semibold text-ink-800">{collision.goalName}</div>
              <div className="text-xs text-sand-500 num">
                {formatINR(collision.targetAmount)} · Target: {collision.targetDate}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sand-400 mb-3 pl-1">
            <ArrowDown size={14} />
            <span className="text-2xs font-medium uppercase tracking-wider">Impacts</span>
          </div>

          <div className="space-y-2.5">
            {collision.impacts.map((impact) => {
              const ImpactIcon = getGoalIcon(
                impact.goalId === 'emergency' ? 'ShieldCheck' : 'Home',
              );
              return (
                <div
                  key={impact.goalId}
                  className="flex items-center justify-between p-3 rounded-lg bg-sand-50 border border-sand-200"
                >
                  <div className="flex items-center gap-2.5">
                    <ImpactIcon size={16} className="text-sand-600" />
                    <span className="text-sm text-ink-700 font-medium">{impact.goalName}</span>
                  </div>
                  <span className="text-xs font-semibold text-danger-500 num">
                    +{impact.delayMonths} months delay
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recommended adjustment */}
        <div className="bg-olive-50 rounded-xl2 p-5 border border-olive-100">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={14} className="text-olive-600" />
            <span className="label text-olive-700">Recommended adjustment</span>
          </div>
          <p className="text-sm font-medium text-olive-800 mb-4">Delay bike by 4 months</p>

          <div className="flex items-center gap-2 text-olive-600 mb-3">
            <ArrowDown size={14} />
            <span className="text-2xs font-medium uppercase tracking-wider">Expected result</span>
          </div>

          <div className="space-y-2">
            {[
              'Emergency Fund — Back on track',
              'House — Back on track',
              'All major goals — Achievable',
            ].map((result) => (
              <div key={result} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-success-100 flex items-center justify-center shrink-0">
                  <Check size={12} className="text-success-600" strokeWidth={2.5} />
                </div>
                <span className="text-sm text-ink-700">{result}</span>
              </div>
            ))}
          </div>

          <button
            onClick={onApplyOptimized}
            className="btn-primary w-full mt-5"
          >
            View optimized plan
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
