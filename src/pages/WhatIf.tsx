import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useFinancial } from '@/context/FinancialContext';
import { formatINRFull } from '@/lib/financialModel';

export function WhatIf() {
  const { financialMetrics } = useFinancial();
  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState('');
  const [loan, setLoan] = useState('');
  const [investment, setInvestment] = useState('0');
  const [goalSavings, setGoalSavings] = useState('0');
  const [purchase, setPurchase] = useState('0');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [scenarioName, setScenarioName] = useState('My scenario');
  const [saved, setSaved] = useState<any[]>([]);
  useEffect(() => {
    if (financialMetrics.monthly_income !== null) setIncome(String(financialMetrics.monthly_income));
    if (financialMetrics.monthly_expenses !== null) setExpenses(String(financialMetrics.monthly_expenses));
    if (financialMetrics.monthly_debt_payments !== null) setLoan(String(financialMetrics.monthly_debt_payments));
  }, [financialMetrics]);
  const loadSaved = useCallback(async () => { try { setSaved(await api<any[]>('/scenarios')); } catch { /* scenario storage may be unavailable until migration */ } }, []);
  useEffect(() => { void loadSaved(); }, [loadSaved]);
  const currentInputs = () => ({ monthly_income: income === '' ? null : Number(income), monthly_expenses: expenses === '' ? null : Number(expenses), loan_payments: loan === '' ? null : Number(loan), investment_contribution: Number(investment), savings_contribution: Number(goalSavings), major_purchase: Number(purchase) });
  async function saveScenario() { if (!result) return; try { await api('/scenarios', { method: 'POST', body: JSON.stringify({ name: scenarioName, inputs: currentInputs(), results: result }) }); await loadSaved(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not save scenario'); } }
  async function reopenScenario(id: number) { try { const item = saved.find(x => x.id === id); if (!item) return; const v=item.inputs; setIncome(v.monthly_income === null ? '' : String(v.monthly_income)); setExpenses(v.monthly_expenses === null ? '' : String(v.monthly_expenses)); setLoan(v.loan_payments === null ? '' : String(v.loan_payments)); setInvestment(String(v.investment_contribution)); setGoalSavings(String(v.savings_contribution)); setPurchase(String(v.major_purchase)); setResult(item.results); setScenarioName(item.name); } catch (e) { setError(e instanceof Error ? e.message : 'Could not reopen scenario'); } }
  async function removeScenario(id:number) { try { await api(`/scenarios/${id}`,{method:'DELETE'}); await loadSaved(); } catch(e) { setError(e instanceof Error ? e.message : 'Could not delete scenario'); } }
  async function run() {
    setBusy(true); setError(''); setResult(null);
    try {
      setResult(await api('/simulate', { method: 'POST', body: JSON.stringify(currentInputs()) }));
    } catch (e) { setError(e instanceof Error ? e.message : 'Simulation failed'); }
    finally { setBusy(false); }
  }
  const fields: [string, string, (value: string) => void][] = [
    ['Monthly income (₹)', income, setIncome], ['Monthly expenses (₹)', expenses, setExpenses],
    ['Loan payments (₹/mo)', loan, setLoan], ['Investment contributions (₹/mo)', investment, setInvestment],
    ['Goal savings contribution (₹/mo)', goalSavings, setGoalSavings], ['Major one-time purchase (₹)', purchase, setPurchase],
  ];
  return <div className="space-y-6"><div><h1 className="text-2xl font-semibold text-ink-800">What if?</h1><p className="text-sm text-sand-500 mt-1">Change assumptions and compare a projected scenario against your stored baseline. Running a simulation never writes to financial records.</p></div>
    <div className="panel p-6"><div className="grid sm:grid-cols-2 gap-4">{fields.map(([label, value, set]) => <label key={label} className="text-xs text-sand-600">{label}<input type="number" min="0" step="0.01" className="input mt-1 w-full" value={value} onChange={(e) => set(e.target.value)}/></label>)}</div><p className="text-xs text-sand-500 mt-3">Leave baseline income, expenses or loan payments unchanged to use your saved financial profile.</p><button onClick={() => void run()} disabled={busy} className="btn-primary mt-5">{busy ? 'Calculating…' : 'Run simulation'}</button></div>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {saved.length>0 && <div className="panel p-5"><h2 className="font-semibold">Saved scenarios</h2><div className="mt-3 space-y-2">{saved.map(item=><div key={item.id} className="flex items-center justify-between gap-3 rounded-lg bg-sand-50 p-3"><div><div className="text-sm font-medium">{item.name}</div><div className="text-xs text-sand-500">Saved {new Date(item.created_at).toLocaleString()}</div><div className="text-xs text-sand-600 mt-1">Cash flow: {formatINRFull(Number(item.results?.scenario?.monthly_cash_flow || 0))} · 12-month net worth: {item.results?.scenario?.projected_net_worth_12m == null ? 'N/A' : formatINRFull(Number(item.results.scenario.projected_net_worth_12m))}</div></div><div className="flex gap-2"><button className="btn-secondary" onClick={()=>void reopenScenario(item.id)}>Open</button><button className="text-xs text-red-600 px-2" onClick={()=>void removeScenario(item.id)}>Delete</button></div></div>)}</div></div>}
    {result && <div className="panel p-6"><div className="flex flex-wrap items-center justify-between gap-3 mb-4"><h2 className="font-semibold text-ink-800">Baseline vs projected scenario</h2><div className="flex gap-2"><input aria-label="Scenario name" className="input" value={scenarioName} onChange={e=>setScenarioName(e.target.value)} /><button className="btn-secondary" onClick={()=>void saveScenario()}>Save scenario</button></div></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[
      ['Baseline monthly cash flow', result.baseline.monthly_cash_flow], ['Scenario monthly cash flow', result.scenario.monthly_cash_flow],
      ['Projected net worth in 12 months', result.scenario.projected_net_worth_12m], ['12-month net-worth change', result.scenario.net_worth_change_12m],
      ['Investment contributions / month', result.scenario.investment_contribution], ['One-time purchase', result.scenario.purchase_outflow],
    ].map(([label, value]) => <div className="p-4 rounded-lg bg-sand-50" key={label}><div className="text-xs text-sand-500">{label}</div><div className="text-xl font-semibold mt-2 num">{value === null || value === undefined ? 'Not available' : formatINRFull(Number(value))}</div></div>)}</div>{result.goal_impacts?.length>0&&<div className="mt-5"><h3 className="text-sm font-semibold mb-2">Goal completion impact</h3><div className="space-y-2">{result.goal_impacts.map((goal:any)=><div key={goal.goal_id} className="flex justify-between gap-3 text-sm"><span>{goal.name}</span><span className="text-sand-600">{goal.additional_delay_months===null?'Not calculable':`${goal.additional_delay_months} months additional delay`}</span></div>)}</div></div>}<div className="mt-4 text-xs text-sand-500">Financial stability indicator: baseline <b className="capitalize">{result.financial_stability?.baseline||'Not assessed'}</b> · scenario <b className="capitalize">{result.financial_stability?.scenario||'Not assessed'}</b></div><div className="mt-5"><h3 className="text-sm font-semibold mb-2">Model assumptions</h3><ul className="list-disc pl-5 space-y-1 text-xs text-sand-500">{result.assumptions.map((item: string) => <li key={item}>{item}</li>)}</ul></div></div>}
  </div>;
}
