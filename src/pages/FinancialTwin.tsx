import { ArrowDown, ArrowRight, Wallet, Home, ShieldCheck, Bike, Plane, GraduationCap, TrendingUp, CreditCard, PiggyBank } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { formatINR, formatINRFull } from '@/lib/financialModel';
import { useState } from 'react';

export function FinancialTwin() {
  const { profile, model } = useFinancial();
  const [activeNode, setActiveNode] = useState<string | null>(null);

  const allocation = model.goals.map((g) => ({
    id: g.id,
    name: g.name,
    icon: g.icon,
    amount: g.monthlyAllocation,
  }));

  const investmentAmount = Math.max(0, model.freeCashFlow - 5000);

  const systemNodes = [
    { id: 'income', label: 'Monthly income', value: profile.monthlyIncome, icon: Wallet, color: 'text-olive-700', bg: 'bg-olive-50' },
    { id: 'essential', label: 'Essential expenses', value: profile.essentialExpenses, icon: Home, color: 'text-ink-600', bg: 'bg-sand-100' },
    { id: 'flexible', label: 'Flexible spending', value: profile.flexibleSpending, icon: CreditCard, color: 'text-ink-600', bg: 'bg-sand-100' },
    { id: 'available', label: 'Available goal capital', value: model.cashFlow.goals + model.freeCashFlow, icon: PiggyBank, color: 'text-olive-700', bg: 'bg-olive-50' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Your Financial Twin</h1>
        <p className="text-sm text-sand-500 mt-1">A live model of your financial life.</p>
      </div>

      {/* System map */}
      <div className="panel p-6 lg:p-8">
        {/* Flow: Income → Expenses → Available */}
        <div className="space-y-0">
          {systemNodes.map((node, idx) => {
            const Icon = node.icon;
            const isActive = activeNode === node.id;
            return (
              <div key={node.id}>
                <div
                  onMouseEnter={() => setActiveNode(node.id)}
                  onMouseLeave={() => setActiveNode(null)}
                  className={`flex items-center gap-5 p-4 rounded-xl2 border transition-all duration-300 cursor-pointer ${
                    isActive ? 'border-olive-300 bg-olive-50/50 shadow-soft' : 'border-sand-200 bg-white'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-lg ${node.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={20} className={node.color} strokeWidth={1.8} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-ink-700">{node.label}</div>
                    <div className="display-num text-xl text-ink-800 mt-0.5 num">{formatINRFull(node.value)}</div>
                  </div>
                  <div className="hidden sm:block w-24 h-1 bg-sand-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-olive-500 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min((node.value / profile.monthlyIncome) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                {idx < systemNodes.length - 1 && (
                  <div className="flex justify-center py-1.5">
                    <ArrowDown size={18} className="text-sand-300" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Branching: Available → Goals + Investments */}
        <div className="mt-2 flex justify-center py-1.5">
          <ArrowDown size={18} className="text-sand-300" />
        </div>

        <div className="label text-center mb-4">Capital distribution</div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Goal allocations */}
          {allocation.map((item) => {
            const Icon = getIcon(item.icon);
            const isActive = activeNode === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveNode(item.id)}
                onMouseLeave={() => setActiveNode(null)}
                className={`p-4 rounded-xl2 border transition-all duration-300 cursor-pointer ${
                  isActive ? 'border-olive-300 bg-olive-50/50 shadow-soft' : 'border-sand-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-sand-100 flex items-center justify-center text-olive-700 shrink-0">
                    <Icon size={16} strokeWidth={1.8} />
                  </div>
                  <span className="text-sm font-medium text-ink-700">{item.name}</span>
                </div>
                <div className="display-num text-lg text-ink-800 num ml-10">{formatINRFull(item.amount)}</div>
              </div>
            );
          })}

          {/* Investments */}
          <div className="p-4 rounded-xl2 border border-sand-200 bg-white transition-all duration-300 cursor-pointer hover:border-olive-300 hover:shadow-soft">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-success-50 flex items-center justify-center text-success-600 shrink-0">
                <TrendingUp size={16} strokeWidth={1.8} />
              </div>
              <span className="text-sm font-medium text-ink-700">Investments</span>
            </div>
            <div className="display-num text-lg text-ink-800 num ml-10">{formatINRFull(investmentAmount)}</div>
          </div>
        </div>
      </div>

      {/* Node detail panel */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="panel p-5">
          <div className="label mb-2">Total inflow</div>
          <div className="display-num text-2xl text-ink-800 num">{formatINR(profile.monthlyIncome)}</div>
          <div className="text-xs text-sand-500 mt-1">Monthly income</div>
        </div>
        <div className="panel p-5">
          <div className="label mb-2">Total outflow</div>
          <div className="display-num text-2xl text-ink-800 num">
            {formatINR(profile.essentialExpenses + profile.flexibleSpending + model.cashFlow.goals)}
          </div>
          <div className="text-xs text-sand-500 mt-1">Expenses + goal allocations</div>
        </div>
        <div className="panel p-5">
          <div className="label mb-2">Net surplus</div>
          <div className={`display-num text-2xl num ${model.freeCashFlow > 0 ? 'text-success-600' : 'text-danger-500'}`}>
            {formatINR(model.freeCashFlow)}
          </div>
          <div className="text-xs text-sand-500 mt-1">Available after all allocations</div>
        </div>
      </div>

      {/* Existing assets */}
      <div className="panel p-6">
        <div className="label mb-4">Existing positions</div>
        <div className="grid sm:grid-cols-3 gap-4">
          <PositionCard label="Savings" value={profile.existingSavings} icon={PiggyBank} />
          <PositionCard label="Investments" value={profile.investments} icon={TrendingUp} />
          <PositionCard label="Debt" value={profile.debt} icon={CreditCard} negative />
        </div>
      </div>
    </div>
  );
}

function PositionCard({ label, value, icon: Icon, negative }: { label: string; value: number; icon: typeof Wallet; negative?: boolean }) {
  return (
    <div className="p-4 rounded-xl2 bg-sand-50 border border-sand-200">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className={negative ? 'text-danger-400' : 'text-olive-600'} />
        <span className="text-xs font-medium text-sand-600">{label}</span>
      </div>
      <div className={`display-num text-xl num ${negative ? 'text-danger-500' : 'text-ink-800'}`}>
        {negative ? '-' : ''}{formatINR(value)}
      </div>
    </div>
  );
}

function getIcon(name: string) {
  const map: Record<string, typeof Bike> = {
    Bike, ShieldCheck, Plane, GraduationCap, Home,
  };
  return map[name] ?? Wallet;
}
