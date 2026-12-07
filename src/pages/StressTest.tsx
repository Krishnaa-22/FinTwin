import { useState } from 'react';
import { api } from '@/lib/api';
import { formatINRFull } from '@/lib/financialModel';

const presets: Record<string, { cut: string; expense: string; increase: string; duration: string }> = {
  job_loss: { cut: '100', expense: '0', increase: '0', duration: '3' },
  income_reduction: { cut: '20', expense: '0', increase: '0', duration: '6' },
  medical: { cut: '0', expense: '50000', increase: '0', duration: '1' },
  rent_increase: { cut: '0', expense: '0', increase: '5000', duration: '12' },
  inflation: { cut: '0', expense: '0', increase: '3000', duration: '12' },
  repair: { cut: '0', expense: '25000', increase: '0', duration: '1' },
  custom: { cut: '0', expense: '0', increase: '0', duration: '3' },
};
export function StressTest() {
  const [scenario, setScenario] = useState('custom');
  const [cut, setCut] = useState('0');
  const [expense, setExpense] = useState('0');
  const [increase, setIncrease] = useState('0');
  const [duration, setDuration] = useState('3');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function changeScenario(value: string) { setScenario(value); const preset = presets[value]; setCut(preset.cut); setExpense(preset.expense); setIncrease(preset.increase); setDuration(preset.duration); setResult(null); }
  async function run() {
    setBusy(true); setError(''); setResult(null);
    try { setResult(await api('/stress-test', { method: 'POST', body: JSON.stringify({ scenario, income_reduction_pct: Number(cut), unexpected_expense: Number(expense), monthly_expense_increase: Number(increase), duration_months: Number(duration) }) })); }
    catch (e) { setError(e instanceof Error ? e.message : 'Stress test failed'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-6"><div><h1 className="text-2xl font-semibold text-ink-800">Financial stress testing</h1><p className="text-sm text-sand-500 mt-1">Test income and expense shocks against your recorded liquid balances. Results are projections only.</p></div>
    <div className="panel p-6"><div className="grid sm:grid-cols-2 gap-4"><label className="text-xs text-sand-600 sm:col-span-2">Stress scenario<select className="input mt-1 w-full" value={scenario} onChange={(e) => changeScenario(e.target.value)}><option value="custom">Custom</option><option value="job_loss">Job loss</option><option value="income_reduction">Income reduction</option><option value="medical">Unexpected medical expense</option><option value="rent_increase">Rent increase</option><option value="inflation">Inflation increase</option><option value="repair">Emergency repair</option></select></label>
      {[["Income reduction (%)", cut, setCut, 0, 100], ["Unexpected one-time expense (₹)", expense, setExpense, 0, undefined], ["Monthly expense increase (₹)", increase, setIncrease, 0, undefined], ["Shock duration (months)", duration, setDuration, 1, 60]].map(([label, value, setter, min, max]: any) => <label className="text-xs text-sand-600" key={label}>{label}<input type="number" min={min} max={max} step="0.01" className="input mt-1 w-full" value={value} onChange={(e) => setter(e.target.value)}/></label>)}</div><button className="btn-primary mt-5" onClick={() => void run()} disabled={busy}>{busy ? 'Running…' : 'Run stress test'}</button></div>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {result && <div className="panel p-6"><h2 className="font-semibold mb-4">Stress scenario results</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[
      ['Shocked monthly income', result.shocked_monthly_income], ['Shocked monthly expenses', result.shocked_monthly_expenses], ['Monthly debt payments', result.monthly_debt_payments],
      ['Monthly cash flow', result.monthly_cash_flow], ['Liquid savings after shock', result.ending_liquid_savings], ['Cash shortfall', result.cash_shortfall], ['Net-worth impact', result.net_worth_impact], ['Projected net worth', result.projected_net_worth],
    ].map(([label, value]) => <div className="p-4 rounded-lg bg-sand-50" key={label}><div className="text-xs text-sand-500">{label}</div><div className="text-lg font-semibold mt-2 num">{value === null || value === undefined ? 'Not available' : formatINRFull(Number(value))}</div></div>)}</div><div className="mt-5"><div className="text-xs text-sand-500">Emergency runway after shock</div><div className="text-3xl font-semibold mt-1">{result.emergency_runway_months === null ? 'Not calculable' : `${Number(result.emergency_runway_months).toFixed(1)} months`}</div></div>{result.goal_delays?.length>0&&<div className="mt-5"><h3 className="text-sm font-semibold mb-2">Goal deadline impact</h3><div className="space-y-2">{result.goal_delays.map((goal:any)=><div key={goal.goal_id} className="flex justify-between text-sm"><span>{goal.name}</span><span className="text-sand-600">{goal.additional_delay_months===null?'Not calculable':`${goal.additional_delay_months} additional months`}</span></div>)}</div></div>}<div className="mt-5"><h3 className="text-sm font-semibold mb-2">Model assumptions</h3><ul className="list-disc pl-5 space-y-1 text-xs text-sand-500">{result.assumptions.map((item: string) => <li key={item}>{item}</li>)}</ul></div></div>}
  </div>;
}
