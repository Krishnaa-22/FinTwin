import { ArrowDown, Search, AlertTriangle, Lightbulb, Bike, ShieldCheck, Plane, TrendingDown } from 'lucide-react';

const failureCauses = [
  { label: 'Dining expenses increased 18%', detail: 'Discretionary food spend grew faster than budget allowed', icon: TrendingDown },
  { label: 'Emergency allocation was reduced', detail: '₹6,000/month redirected to bike EMI', icon: ShieldCheck },
  { label: 'Bike EMI started earlier than planned', detail: 'Loan began 2 months ahead of schedule', icon: Bike },
  { label: 'Available monthly surplus fell by ₹7,800', detail: 'Combined effect of higher spending and new EMI', icon: TrendingDown },
];

const chainEvents = [
  { label: 'Bike EMI started', icon: Bike, detail: '₹4,850/month' },
  { label: 'Lower free cash flow', icon: TrendingDown, detail: '-₹7,800/month' },
  { label: 'Emergency allocation reduced', icon: ShieldCheck, detail: '-₹6,000/month' },
  { label: 'Travel savings increased temporarily', icon: Plane, detail: 'Compensatory spending' },
  { label: 'Emergency expense', icon: AlertTriangle, detail: '₹45,000 unexpected' },
  { label: 'Trip budget exceeded', icon: Plane, detail: '+₹35,000 over' },
];

export function Autopsy() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Financial Autopsy</h1>
        <p className="text-sm text-sand-500 mt-1">When a plan fails, understand why.</p>
      </div>

      {/* Failed scenario card */}
      <div className="panel p-6 border-l-4 border-l-danger-400">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-danger-50 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-danger-500" />
          </div>
          <div className="flex-1">
            <div className="label mb-1.5 text-danger-500">Failed scenario</div>
            <h2 className="text-lg font-semibold text-ink-800">Trip exceeded budget by ₹35,000</h2>
            <p className="text-sm text-sand-600 mt-1">
              Target was ₹1,50,000 by April 2027. Actual cost reached ₹1,85,000 due to cascading financial pressure.
            </p>
            <div className="grid grid-cols-3 gap-4 mt-5">
              <div>
                <div className="text-2xs text-sand-500 uppercase tracking-wide">Target</div>
                <div className="display-num text-lg text-ink-800 num">₹1.5L</div>
              </div>
              <div>
                <div className="text-2xs text-sand-500 uppercase tracking-wide">Actual</div>
                <div className="display-num text-lg text-danger-500 num">₹1.85L</div>
              </div>
              <div>
                <div className="text-2xs text-sand-500 uppercase tracking-wide">Overspend</div>
                <div className="display-num text-lg text-danger-500 num">+₹35K</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Why it failed */}
      <div className="panel p-6">
        <div className="flex items-center gap-2 mb-5">
          <Search size={16} className="text-sand-600" />
          <span className="label">Why did this happen?</span>
        </div>

        <div className="space-y-3">
          {failureCauses.map((cause, idx) => {
            const Icon = cause.icon;
            return (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 rounded-lg bg-sand-50 border border-sand-200 animate-slide-up"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <span className="display-num text-sm text-sand-400 mt-0.5 num shrink-0">{idx + 1}</span>
                <div className="w-8 h-8 rounded-lg bg-white border border-sand-200 flex items-center justify-center shrink-0">
                  <Icon size={15} className="text-ink-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-ink-700">{cause.label}</div>
                  <div className="text-xs text-sand-500 mt-0.5">{cause.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Causal chain visualization */}
      <div className="panel p-6 lg:p-8">
        <div className="label mb-6 text-center">Causal chain</div>

        <div className="max-w-md mx-auto space-y-0">
          {chainEvents.map((event, idx) => {
            const Icon = event.icon;
            const isLast = idx === chainEvents.length - 1;
            return (
              <div key={idx}>
                <div
                  className={`flex items-center gap-4 p-4 rounded-xl2 border transition-all duration-300 animate-scale-in ${
                    isLast
                      ? 'border-danger-300 bg-danger-50'
                      : idx === 0
                      ? 'border-ink-300 bg-ink-50'
                      : 'border-sand-200 bg-white'
                  }`}
                  style={{ animationDelay: `${idx * 120}ms` }}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isLast ? 'bg-danger-100 text-danger-500' : idx === 0 ? 'bg-ink-100 text-ink-700' : 'bg-sand-100 text-sand-600'
                  }`}>
                    <Icon size={17} strokeWidth={1.8} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-ink-700">{event.label}</div>
                    <div className="text-xs text-sand-500 mt-0.5">{event.detail}</div>
                  </div>
                  {!isLast && (
                    <span className="display-num text-xs text-sand-300 num shrink-0">{idx + 1}</span>
                  )}
                </div>
                {!isLast && (
                  <div className="flex justify-center py-1.5">
                    <ArrowDown size={16} className="text-sand-300" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Root cause + recommendation */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="panel p-6 bg-ink-50 border-ink-100">
          <div className="label mb-3">Root cause</div>
          <p className="text-base text-ink-800 leading-relaxed font-medium">
            Your original plan had insufficient buffer.
          </p>
          <p className="text-sm text-sand-600 mt-2 leading-relaxed">
            The bike purchase consumed discretionary headroom, leaving no margin to absorb an unexpected expense without cannibalizing other goals.
          </p>
        </div>

        <div className="panel p-6 bg-olive-50 border-olive-100">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={15} className="text-olive-600" />
            <span className="label text-olive-700">Recommendation</span>
          </div>
          <p className="text-base text-olive-800 leading-relaxed font-medium">
            Maintain a minimum ₹50,000 discretionary buffer.
          </p>
          <p className="text-sm text-ink-700 mt-2 leading-relaxed">
            Before committing to any new EMI or large purchase, ensure your free cash flow remains positive with at least ₹50,000 of unallocated surplus.
          </p>
        </div>
      </div>
    </div>
  );
}
