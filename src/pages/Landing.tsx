import { ArrowRight, TrendingUp, ShieldCheck, Bike, Home, Sparkles, Moon, Sun, Activity, WalletCards, GitBranch } from 'lucide-react';
import { RadialScore } from '@/components/RadialScore';

interface LandingProps {
  onEnter: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Landing({ onEnter, theme, onToggleTheme }: LandingProps) {
  const isDark = theme === 'dark';

  return (
    <div className="landing-shell min-h-screen relative overflow-x-hidden">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grid-overlay" />

      <header className="landing-header">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-[68px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="brand-mark"><span className="display-num text-sand-50 text-sm font-semibold">F</span></div>
            <div>
              <span className="text-sm font-semibold text-ink-800 tracking-tight-2">FinTwin</span>
              <span className="hidden sm:block text-[10px] text-sand-500 tracking-[.16em] uppercase">Your Financial Future, Simulated.</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={onToggleTheme} className="icon-button" aria-label="Toggle theme" title={isDark ? 'Light mode' : 'Dark mode'}>
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button onClick={onEnter} className="btn-ghost hidden sm:inline-flex">
              Open FinTwin <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-5 sm:px-6">
        <section className="grid lg:grid-cols-[.9fr_1.1fr] gap-10 xl:gap-20 items-center pt-16 sm:pt-20 lg:pt-24 pb-16">
          <div className="relative z-10 max-w-2xl">
            <div className="eyebrow mb-7">
              <span className="eyebrow-dot" />
              Financial intelligence for real decisions
            </div>

            <h1 className="display-hero text-5xl sm:text-6xl lg:text-7xl xl:text-[5.7rem]">
              Financial life,
              <br />
              <span>simulated.</span>
            </h1>

            <p className="hero-copy mt-7 max-w-xl">
              See how one financial decision changes everything else. FinTwin models your money, goals, and risks — then helps you compare trade-offs before you commit.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-9">
              <button onClick={onEnter} className="btn-primary hero-cta text-base px-6 py-3.5">
                Simulate my future <ArrowRight size={18} />
              </button>
              <button onClick={onEnter} className="btn-secondary text-base px-5 py-3.5">
                Open FinTwin
              </button>
            </div>

            <div className="flex items-center gap-5 mt-8 text-xs text-sand-500">
              <span className="inline-flex items-center gap-1.5"><Activity size={13} className="text-success-500" /> Scenario simulations</span>
              <span className="inline-flex items-center gap-1.5"><GitBranch size={13} className="text-olive-500" /> Goal collision checks</span>
            </div>
          </div>

          <div className="relative min-h-[430px] lg:min-h-[560px] flex items-center justify-center">
            <div className="finance-orbit" aria-hidden="true">
              <div className="orbit-ring ring-a" />
              <div className="orbit-ring ring-b" />
              <div className="orbit-ring ring-c" />

              <div className="core-card glass-strong">
                <div className="label">Illustrative preview · sample values</div>
                <div className="text-xs font-medium text-ink-700 mt-1">Example financial twin</div>
                <div className="display-num text-5xl text-ink-800 mt-2">82</div>
                <div className="text-xs text-sand-500 mt-1">illustrative score</div>
                <div className="mini-bar mt-5"><span /></div>
                <div className="flex items-center justify-between mt-2 text-[10px] text-sand-500">
                  <span>Today</span><span>2030</span>
                </div>
              </div>

              <div className="float-node node-bike glass-panel">
                <span className="node-icon"><Bike size={16} /></span>
                <div><div className="node-title">Bike</div><div className="node-meta">₹2.0L · 3 mo</div></div>
              </div>
              <div className="float-node node-house glass-panel">
                <span className="node-icon"><Home size={16} /></span>
                <div><div className="node-title">House</div><div className="node-meta">₹10L · 4 yr</div></div>
              </div>
              <div className="float-node node-safety glass-panel">
                <span className="node-icon"><ShieldCheck size={16} /></span>
                <div><div className="node-title">Safety</div><div className="node-meta">₹2.0L buffer</div></div>
              </div>
              <div className="float-node node-trip glass-panel">
                <span className="node-icon"><WalletCards size={16} /></span>
                <div><div className="node-title">Trip</div><div className="node-meta">₹1.5L · 10 mo</div></div>
              </div>

              <div className="orbit-dot dot-one" />
              <div className="orbit-dot dot-two" />
              <div className="orbit-dot dot-three" />
            </div>

            <div className="decision-chip glass-strong">
              <span className="decision-dot" />
              <div>
                <div className="text-[10px] uppercase tracking-[.15em] text-sand-500">Illustrative decision</div>
                <div className="text-xs font-semibold text-ink-800 mt-0.5">Buy bike → 3 goals affected</div>
              </div>
              <ArrowRight size={14} className="text-sand-400 ml-auto" />
            </div>
          </div>
        </section>

        <section className="pb-20">
          <div className="section-rule" />
          <div className="flex items-end justify-between gap-4 py-7">
            <div>
              <div className="label mb-1.5">The product</div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-ink-800 tracking-tight">Your future, before you spend it.</h2>
            </div>
            <div className="hidden sm:block text-xs text-sand-500 max-w-xs text-right">Not another budgeting app. A decision engine for the life you want.</div>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className="glass-panel p-6">
              <div className="feature-number">01</div>
              <h3 className="font-semibold text-ink-800 mt-8">Model your life</h3>
              <p className="text-sm text-sand-500 leading-relaxed mt-2">Income, expenses, savings, debt and goals become one live financial model.</p>
            </div>
            <div className="glass-panel p-6">
              <div className="feature-number">02</div>
              <h3 className="font-semibold text-ink-800 mt-8">See collisions</h3>
              <p className="text-sm text-sand-500 leading-relaxed mt-2">One purchase can quietly delay three other goals. FinTwin makes the trade-off visible.</p>
            </div>
            <div className="glass-panel p-6">
              <div className="feature-number">03</div>
              <h3 className="font-semibold text-ink-800 mt-8">Compare alternatives</h3>
              <p className="text-sm text-sand-500 leading-relaxed mt-2">Test alternative assumptions and compare their projected effects on cash flow, net worth and goal funding.</p>
            </div>
          </div>
        </section>

        <section className="pb-16">
          <div className="glass-panel p-5 sm:p-7"><div className="mb-4 text-xs text-sand-500">Illustrative interface preview · sample figures only · not connected to your financial records</div>
            <div className="grid lg:grid-cols-3 gap-5 items-center">
              <div className="flex items-center gap-5">
                <RadialScore score={82} sublabel="Stable" size={116} />
                <div>
                  <div className="label mb-2">Financial health</div>
                  <div className="text-sm text-sand-600">4 of 5 goals on track</div>
                  <div className="text-sm text-sand-600 mt-1">₹2.4L available buffer</div>
                </div>
              </div>

              <div className="lg:col-span-2 glass-inner p-5">
                <div className="label mb-3">One decision, multiple consequences</div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-ink-100/70 flex items-center justify-center"><Bike size={17} /></div>
                  <div className="text-sm font-medium text-ink-700">Buy a ₹2L bike</div>
                  <ArrowRight size={16} className="text-sand-400" />
                  <span className="text-xs text-danger-500 font-medium">Health 82 → 76</span>
                </div>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {[
                    { icon: ShieldCheck, label: 'Emergency fund', value: '−5 months' },
                    { icon: Home, label: 'House', value: '−3 months' },
                    { icon: TrendingUp, label: 'Free cash flow', value: '−₹4,850' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="mini-impact">
                        <Icon size={14} className="text-sand-500" />
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="py-8 border-t border-sand-200/70 flex flex-col sm:flex-row gap-2 justify-between text-xs text-sand-400">
          <span>FinTwin · Your Financial Future, Simulated.</span>
          <span>Prototype data is illustrative.</span>
        </footer>
      </main>
    </div>
  );
}
