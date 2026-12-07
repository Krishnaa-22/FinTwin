import { useState } from 'react';
import { Plus, Trash2, FlaskConical, ArrowLeftRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useFinancial } from '@/context/FinancialContext';

type Alternative = { id: string; name: string; initial_cost: string; monthly_impact: string; monthly_investment: string; annual_return_pct: string };
type Result = { horizon_months: number; baseline_monthly_cash_flow: string; hypothetical: boolean; assumptions: string[]; alternatives: Array<Record<string, string>> };
const blank = (id: string): Alternative => ({ id, name: '', initial_cost: '0', monthly_impact: '0', monthly_investment: '0', annual_return_pct: '0' });
const inr = (value: string | undefined) => value === undefined ? '—' : `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export function DecisionLab() {
  const { financialMetrics } = useFinancial();
  const [alternatives, setAlternatives] = useState<Alternative[]>([{ ...blank('1'), name: 'Option A' }, { ...blank('2'), name: 'Option B' }]);
  const [months, setMonths] = useState(60);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [decisionName, setDecisionName] = useState('My financial decision');
  const [savedMessage, setSavedMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (id: string, key: keyof Alternative, value: string) => setAlternatives(items => items.map(item => item.id === id ? { ...item, [key]: value } : item));
  const save = async () => { if (!result) return; setSavedMessage(''); try { await api('/decisions', { method: 'POST', body: JSON.stringify({ name: decisionName, inputs: { months, alternatives }, results: result }) }); setSavedMessage('Decision comparison saved to your account.'); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save decision'); } };
  const compare = async () => {
    setBusy(true); setError('');
    try { setResult(await api<Result>('/decision-lab/compare', { method: 'POST', body: JSON.stringify({ months, alternatives }) })); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to compare alternatives'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-6">
    <div><div className="eyebrow">FINANCIAL DECISION INTELLIGENCE</div><h1 className="text-2xl font-semibold text-ink-800 mt-2">Decision Lab</h1><p className="text-sm text-sand-500 mt-2 max-w-2xl">Compare choices against your recorded financial baseline. Every result is a hypothetical calculation, not a prediction or an instruction to act.</p></div>
    <div className="grid sm:grid-cols-3 gap-3">
      {([{label:'Monthly income',value:financialMetrics.monthly_income},{label:'Monthly outflow',value:financialMetrics.monthly_expenses === null || financialMetrics.monthly_debt_payments === null ? null : financialMetrics.monthly_expenses + financialMetrics.monthly_debt_payments},{label:'Net worth',value:financialMetrics.net_worth}]).map(({label,value}) => <div className="panel p-4" key={String(label)}><div className="label">{label}</div><div className="display-num text-xl mt-2">{value === null ? 'Not confirmed' : inr(String(value))}</div></div>)}
    </div>
    <section className="panel p-5 space-y-4">
      <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-ink-800">Alternatives</h2><p className="text-xs text-sand-500 mt-1">Enter incremental cost relative to your current baseline.</p></div><button className="btn-secondary text-sm" disabled={alternatives.length >= 6} onClick={() => setAlternatives(items => [...items, blank(String(Date.now()))])}><Plus size={15}/> Add option</button></div>
      {alternatives.map((item, index) => <div key={item.id} className="rounded-xl border border-sand-200 p-4 space-y-3">
        <div className="flex items-center justify-between"><div className="font-semibold text-sm">Alternative {index + 1}</div><button aria-label="Remove alternative" className="icon-button" disabled={alternatives.length <= 2} onClick={() => setAlternatives(items => items.filter(x => x.id !== item.id))}><Trash2 size={15}/></button></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {([['name','Name'],['initial_cost','One-time cost (₹)'],['monthly_impact','Monthly added cost (₹)'],['monthly_investment','Monthly contribution (₹)'],['annual_return_pct','Annual return assumption (%)']] as const).map(([key,label]) => <label className="text-xs text-sand-500" key={key}>{label}<input className="input mt-1 w-full" value={item[key]} type={key === 'name' ? 'text' : 'number'} min={key === 'name' ? undefined : 0} onChange={e => update(item.id,key,e.target.value)}/></label>)}
        </div>
      </div>)}
      <div className="flex flex-wrap items-end gap-3"><label className="text-xs text-sand-500">Projection period<select className="input mt-1 block" value={months} onChange={e => setMonths(Number(e.target.value))}><option value={12}>1 year</option><option value={36}>3 years</option><option value={60}>5 years</option><option value={120}>10 years</option><option value={240}>20 years</option></select></label><button className="btn-primary" onClick={compare} disabled={busy || alternatives.some(x => !x.name.trim())}><ArrowLeftRight size={16}/>{busy ? 'Comparing…' : 'Compare futures'}</button></div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </section>
    {result && <section className="panel p-5 space-y-4"><div className="flex items-center gap-2"><FlaskConical size={18}/><h2 className="font-semibold text-ink-800">Hypothetical comparison · {result.horizon_months} months</h2></div><p className="text-sm text-sand-500">Baseline monthly cash flow: <strong>{inr(result.baseline_monthly_cash_flow)}</strong></p><div className="grid md:grid-cols-2 gap-3">{result.alternatives.map((alt) => <div className="rounded-xl border border-sand-200 p-4 space-y-2" key={alt.id}><h3 className="font-semibold">{alt.name}</h3><div className="grid grid-cols-2 gap-3 text-sm"><div><div className="label">Cash at end</div><strong>{inr(alt.cash_after_horizon)}</strong></div><div><div className="label">Net worth at end</div><strong>{inr(alt.net_worth_after_horizon)}</strong></div><div><div className="label">Monthly cash flow</div><strong>{inr(alt.monthly_cash_flow)}</strong></div><div><div className="label">Estimated total cost</div><strong>{inr(alt.estimated_total_cost)}</strong></div></div><div className="text-xs text-sand-500">Risk indicator: {alt.risk}</div></div>)}</div><div className="text-xs text-sand-500"><strong>Assumptions:</strong> {result.assumptions.join(' ')}</div><div className="flex flex-wrap gap-2 items-end"><label className="text-xs text-sand-500">Save as<input className="input mt-1 block" maxLength={120} value={decisionName} onChange={e=>setDecisionName(e.target.value)}/></label><button className="btn-secondary" onClick={()=>void save()} disabled={!decisionName.trim()}>Save decision</button>{savedMessage && <p className="text-xs text-green-700" role="status">{savedMessage}</p>}</div></section>}
  </div>;
}
