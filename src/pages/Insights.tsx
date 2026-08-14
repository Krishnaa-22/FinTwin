import { AlertTriangle, Sparkles, TrendingUp, AlertCircle, ArrowRight, Bell } from 'lucide-react';
import { baseInsights } from '@/lib/financialModel';
import type { Insight } from '@/types';

const typeConfig: Record<Insight['type'], { icon: typeof AlertTriangle; color: string; bg: string; label: string }> = {
  collision: { icon: AlertTriangle, color: 'text-warning-600', bg: 'bg-warning-50', label: 'Collision' },
  optimization: { icon: Sparkles, color: 'text-olive-600', bg: 'bg-olive-50', label: 'Optimization' },
  trend: { icon: TrendingUp, color: 'text-success-600', bg: 'bg-success-50', label: 'Trend' },
  warning: { icon: AlertCircle, color: 'text-danger-500', bg: 'bg-danger-50', label: 'Warning' },
};

const severityDot: Record<Insight['severity'], string> = {
  info: 'bg-olive-400',
  success: 'bg-success-400',
  warning: 'bg-warning-400',
  danger: 'bg-danger-400',
};

export function Insights() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Insights</h1>
          <p className="text-sm text-sand-500 mt-1">Intelligent analysis of your financial patterns.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-sand-500">
          <Bell size={14} />
          <span>{baseInsights.length} active insights</span>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-4 gap-3">
        {(['collision', 'optimization', 'trend', 'warning'] as Insight['type'][]).map((type) => {
          const count = baseInsights.filter((i) => i.type === type).length;
          const config = typeConfig[type];
          const Icon = config.icon;
          return (
            <div key={type} className={`panel p-4 ${config.bg} border-0`}>
              <Icon size={18} className={config.color} />
              <div className="display-num text-xl text-ink-800 num mt-2">{count}</div>
              <div className="text-2xs text-sand-600 font-medium uppercase tracking-wide mt-0.5">{config.label}</div>
            </div>
          );
        })}
      </div>

      {/* Insight feed */}
      <div className="space-y-3">
        {baseInsights.map((insight) => {
          const config = typeConfig[insight.type];
          const Icon = config.icon;
          return (
            <div key={insight.id} className="panel p-5 panel-hover group">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                  <Icon size={18} className={config.color} strokeWidth={1.8} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${severityDot[insight.severity]}`} />
                    <h3 className="text-sm font-semibold text-ink-800">{insight.title}</h3>
                    <span className="text-2xs text-sand-400 ml-auto shrink-0">{insight.timestamp}</span>
                  </div>

                  <p className="text-sm text-sand-600 leading-relaxed">{insight.description}</p>

                  <div className="mt-3 flex items-center gap-2 p-3 rounded-lg bg-sand-50 border border-sand-200">
                    <ArrowRight size={14} className="text-olive-600 shrink-0" />
                    <span className="text-xs text-ink-700">
                      <span className="font-medium text-olive-700">Recommended:</span> {insight.recommendation}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
