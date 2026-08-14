import { Check, ArrowRight, Lightbulb, RotateCcw } from 'lucide-react';
import type { ModelResult } from '@/lib/financialModel';
import { useFinancial } from '@/context/FinancialContext';

interface RecommendationPanelProps {
  recommendation: ModelResult['recommendation'];
}

export function RecommendationPanel({ recommendation }: RecommendationPanelProps) {
  const { applyOptimizedPlan, resetScenario, isOptimized, loading } = useFinancial();

  return (
    <div className="panel p-6 bg-gradient-to-br from-white to-sand-50 animate-slide-up">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-lg bg-olive-800 flex items-center justify-center text-sand-50 shrink-0">
          <Lightbulb size={18} strokeWidth={1.8} />
        </div>
        <div>
          <div className="text-sm font-semibold text-ink-800">{recommendation.title}</div>
          <p className="text-sm text-sand-600 mt-0.5 max-w-lg">{recommendation.narrative}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-5">
        <div>
          <div className="label mb-3">Recommended action</div>
          <div className="space-y-2.5">
            {recommendation.actions.map((action, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span className="display-num text-xs text-sand-400 mt-0.5 num">{i + 1}</span>
                <span className="text-sm text-ink-700">{action}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="label mb-3">Result</div>
          <div className="space-y-2.5">
            {recommendation.results.map((result, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-success-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={12} className="text-success-600" strokeWidth={2.5} />
                </div>
                <span className="text-sm text-ink-700">{result}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-6 pt-5 border-t border-sand-200">
        {isOptimized ? (
          <>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-success-600">
              <Check size={16} /> Optimized plan applied
            </span>
            <button onClick={resetScenario} className="btn-ghost ml-auto" disabled={loading}>
              <RotateCcw size={14} />
              Reset
            </button>
          </>
        ) : (
          <>
            <button onClick={applyOptimizedPlan} className="btn-primary" disabled={loading}>
              {loading ? 'Calculating...' : 'Apply scenario'}
              {!loading && <ArrowRight size={15} />}
            </button>
            <button className="btn-secondary">Explore alternatives</button>
          </>
        )}
      </div>
    </div>
  );
}
