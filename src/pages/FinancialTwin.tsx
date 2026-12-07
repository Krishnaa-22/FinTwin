import { ArrowDown, Wallet, Home, ShieldCheck, CreditCard, PiggyBank, TrendingUp } from 'lucide-react';
import { useFinancial } from '@/context/FinancialContext';
import { formatINRFull } from '@/lib/financialModel';
import { useState } from 'react';

export function FinancialTwin() {
  const { model, financialMetrics } = useFinancial();
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const formatMetric = (value: number | null | undefined) => value === null || value === undefined ? 'Not confirmed' : formatINRFull(value);
  const nodes = [
    { id: 'income', label: 'Recurring monthly income', value: financialMetrics.monthly_income, icon: Wallet, color: 'text-olive-700', bg: 'bg-olive-50' },
    { id: 'expenses', label: 'Monthly expenses', value: financialMetrics.monthly_expenses, icon: Home, color: 'text-ink-600', bg: 'bg-sand-100' },
    { id: 'debt-payments', label: 'Monthly debt payments', value: financialMetrics.monthly_debt_payments, icon: CreditCard, color: 'text-ink-600', bg: 'bg-sand-100' },
    { id: 'savings', label: 'Monthly savings', value: financialMetrics.monthly_savings, icon: PiggyBank, color: 'text-olive-700', bg: 'bg-olive-50' },
  ];
  const positions = [
    { label: 'Cash and bank balances', value: financialMetrics.cash_balances, icon: PiggyBank },
    { label: 'Other recorded assets', value: financialMetrics.other_assets, icon: TrendingUp },
    { label: 'Total assets', value: financialMetrics.total_assets, icon: Wallet },
    { label: 'Liabilities', value: financialMetrics.total_liabilities, icon: CreditCard },
    { label: 'Net worth', value: financialMetrics.net_worth, icon: ShieldCheck },
  ];
  return <div className="space-y-6 animate-fade-in">
    <div><h1 className="text-2xl font-semibold text-ink-800 tracking-tight-2">Your Financial Twin</h1><p className="text-sm text-sand-500 mt-1">A live model of your financial position, built only from confirmed records.</p></div>
    <div className="panel p-6 lg:p-8"><div className="label text-center mb-5">Monthly financial flow</div><div className="space-y-0">{nodes.map((node, index) => { const Icon = node.icon; const active = activeNode === node.id; const value = node.value; const percentage = value !== null && financialMetrics.monthly_income && financialMetrics.monthly_income > 0 ? Math.min(Math.abs(value) / financialMetrics.monthly_income * 100, 100) : 0; return <div key={node.id}><div onMouseEnter={() => setActiveNode(node.id)} onMouseLeave={() => setActiveNode(null)} className={`flex items-center gap-4 p-4 rounded-xl2 border transition-all duration-200 ${active ? 'border-olive-300 bg-olive-50/50 shadow-soft' : 'border-sand-200 bg-white'}`}><div className={`w-11 h-11 rounded-lg ${node.bg} flex items-center justify-center shrink-0`}><Icon size={20} className={node.color}/></div><div className="flex-1 min-w-0"><div className="text-sm font-medium text-ink-700">{node.label}</div><div className="display-num text-xl text-ink-800 mt-0.5 num">{formatMetric(value)}</div></div>{value !== null && financialMetrics.monthly_income !== null && financialMetrics.monthly_income > 0 && <div className="hidden sm:block w-24 h-1 bg-sand-100 rounded-full overflow-hidden"><div className="h-full bg-olive-500 rounded-full" style={{ width: `${percentage}%` }}/></div>}</div>{index < nodes.length - 1 && <div className="flex justify-center py-1.5"><ArrowDown size={18} className="text-sand-300"/></div>}</div>; })}</div>
      <div className="mt-5 rounded-lg bg-sand-50 p-3 text-xs text-sand-500">One-time additional income is kept separate from recurring monthly income. Investment contributions and goal allocations are not inferred from leftover cash.</div>
    </div>
    <div className="panel p-6"><div className="label mb-4">Planned goal contributions</div>{model.goals.length === 0 ? <p className="text-sm text-sand-500">No goals recorded yet. Create them in Settings.</p> : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{model.goals.map((goal) => <div key={goal.id} className="rounded-xl2 border border-sand-200 p-4"><div className="text-sm font-medium text-ink-700">{goal.name}</div><div className="display-num text-lg text-ink-800 mt-2">{formatINRFull(goal.monthlyAllocation)}<span className="text-xs text-sand-500"> / month</span></div><div className="text-xs text-sand-500 mt-1">Priority {goal.priority} · {goal.status === 'not-assessed' ? 'Funding not assessed' : goal.status}</div></div>)}</div>}</div>
    <div className="panel p-6"><div className="label mb-4">Recorded balance sheet</div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{positions.map((position) => { const Icon = position.icon; return <div key={position.label} className="p-4 rounded-xl2 bg-sand-50 border border-sand-200"><div className="flex items-center gap-2 mb-2"><Icon size={16} className="text-olive-600"/><span className="text-xs font-medium text-sand-600">{position.label}</span></div><div className="display-num text-xl text-ink-800">{formatMetric(position.value)}</div></div>; })}</div></div>
  </div>;
}
