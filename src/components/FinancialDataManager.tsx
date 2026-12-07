import { useCallback, useEffect, useState } from 'react';
import { Pencil, Trash2, X, Save, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { useFinancial } from '@/context/FinancialContext';

type Resource = 'incomes' | 'expenses' | 'accounts' | 'assets' | 'liabilities';
type Row = Record<string, any> & { id: number; name: string; amount: string };
const resources: { id: Resource; label: string; extra: string; choices?: string[] }[] = [
  { id: 'incomes', label: 'Income', extra: 'recurring', choices: ['monthly', 'additional'] },
  { id: 'expenses', label: 'Expense', extra: 'expense_type', choices: ['fixed', 'variable'] },
  { id: 'accounts', label: 'Bank / cash account', extra: 'account_type', choices: ['bank', 'cash', 'savings', 'current', 'emergency_fund', 'other'] },
  { id: 'assets', label: 'Asset', extra: 'liquidity', choices: ['liquid', 'illiquid'] },
  { id: 'liabilities', label: 'Liability / loan', extra: 'monthly_payment' },
];
const defaultExtra: Record<Resource, string> = { incomes: 'monthly', expenses: 'variable', accounts: 'bank', assets: 'illiquid', liabilities: '0' };

export function FinancialDataManager() {
  const { refresh } = useFinancial();
  const [kind, setKind] = useState<Resource>('incomes');
  const [rows, setRows] = useState<Record<Resource, Row[]>>({ incomes: [], expenses: [], accounts: [], assets: [], liabilities: [] });
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('other');
  const [extra, setExtra] = useState(defaultExtra.incomes);
  const [notes, setNotes] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [goalRows, setGoalRows] = useState<Row[]>([]);
  const [profileData, setProfileData] = useState<any>(null);
  const [completeness, setCompleteness] = useState({ income_confirmed: false, expenses_confirmed: false, accounts_confirmed: false, assets_confirmed: false, liabilities_confirmed: false });
  const [goalName, setGoalName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('0');
  const [contribution, setContribution] = useState('0');
  const [goalDate, setGoalDate] = useState('');
  const [goalPriority, setGoalPriority] = useState('2');
  const [editingGoal, setEditingGoal] = useState<number | null>(null);
  const [goalStatus, setGoalStatus] = useState<'active' | 'completed' | 'paused'>('active');

  const load = useCallback(async () => {
    const [results, goals, savedProfile] = await Promise.all([
      Promise.all(resources.map(async (resource) => [resource.id, await api<Row[]>(`/${resource.id}`)] as const)),
      api<Row[]>('/goals'), api<any>('/profile'),
    ]);
    setRows(Object.fromEntries(results) as Record<Resource, Row[]>);
    setGoalRows(goals);
    setProfileData(savedProfile);
    setCompleteness({
      income_confirmed: Boolean(savedProfile?.income_confirmed), expenses_confirmed: Boolean(savedProfile?.expenses_confirmed),
      accounts_confirmed: Boolean(savedProfile?.accounts_confirmed), assets_confirmed: Boolean(savedProfile?.assets_confirmed),
      liabilities_confirmed: Boolean(savedProfile?.liabilities_confirmed),
    });
  }, []);
  async function saveCompleteness() {
    setBusy(true); setError(''); setMessage('');
    try {
      const updated = await api('/profile', { method: 'PUT', body: JSON.stringify({
        name: profileData?.name || 'My Financial Twin', emergency_fund: profileData?.emergency_fund ?? null, ...completeness,
      }) });
      setProfileData(updated); await refresh(); setMessage('Data completeness saved. Financial metrics will now use your confirmed records.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save data completeness'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load().catch((e) => setError(e instanceof Error ? e.message : 'Could not load financial records')); }, [load]);

  function resetRecordForm() {
    setName(''); setAmount(''); setCategory('other'); setNotes(''); setEditing(null); setExtra(defaultExtra[kind]);
  }
  function beginEdit(row: Row) {
    const resource = resources.find((item) => item.id === kind)!;
    setEditing(row.id); setName(row.name); setAmount(String(row.amount)); setCategory(row.category || 'other'); setNotes(row.notes || '');
    const value = row[resource.extra];
    setExtra(resource.extra === 'recurring' ? (value ? 'monthly' : 'additional') : String(value ?? defaultExtra[kind]));
  }
  async function submitRecord(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    try {
      const resource = resources.find((item) => item.id === kind)!;
      const payload: Record<string, unknown> = { name: name.trim(), amount: Number(amount), category: category.trim() || 'other', notes: notes.trim() || null };
      if (kind === 'incomes') payload.recurring = extra === 'monthly';
      else if (kind === 'liabilities') payload.monthly_payment = Number(extra || 0);
      else payload[resource.extra] = extra;
      await api(`/${kind}${editing ? `/${editing}` : ''}`, { method: editing ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      resetRecordForm(); await load(); await refresh(); setMessage(editing ? 'Financial record updated.' : 'Financial record saved.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save record'); }
    finally { setBusy(false); }
  }
  async function deleteRecord(row: Row) {
    if (!window.confirm(`Delete “${row.name}”? This cannot be undone.`)) return;
    setBusy(true); setError(''); setMessage('');
    try { await api(`/${kind}/${row.id}`, { method: 'DELETE' }); if (editing === row.id) resetRecordForm(); await load(); await refresh(); setMessage('Financial record deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete record'); }
    finally { setBusy(false); }
  }
  function resetGoalForm() { setGoalName(''); setTarget(''); setSaved('0'); setContribution('0'); setGoalDate(''); setGoalPriority('2'); setGoalStatus('active'); setEditingGoal(null); }
  function beginGoalEdit(goal: Row) { setEditingGoal(goal.id); setGoalName(goal.name); setTarget(String(goal.target_amount)); setSaved(String(goal.current_amount)); setContribution(String(goal.monthly_contribution)); setGoalDate(goal.target_date || ''); setGoalPriority(String(goal.priority || 2)); setGoalStatus(goal.status || 'active'); }
  async function submitGoal(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const payload = { name: goalName.trim(), target_amount: Number(target), current_amount: Number(saved), monthly_contribution: Number(contribution), target_date: goalDate || null, priority: Number(goalPriority), category: 'general', status: goalStatus };
      await api(`/goals${editingGoal ? `/${editingGoal}` : ''}`, { method: editingGoal ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      resetGoalForm(); await load(); await refresh(); setMessage(editingGoal ? 'Goal updated.' : 'Goal created.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save goal'); }
    finally { setBusy(false); }
  }
  async function deleteGoal(goal: Row) {
    if (!window.confirm(`Delete goal “${goal.name}”?`)) return;
    setBusy(true); setError('');
    try { await api(`/goals/${goal.id}`, { method: 'DELETE' }); if (editingGoal === goal.id) resetGoalForm(); await load(); await refresh(); setMessage('Goal deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete goal'); }
    finally { setBusy(false); }
  }

  const currentResource = resources.find((item) => item.id === kind)!;
  return <section className="panel p-6 space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-ink-800">Your financial records</h2><p className="text-sm text-sand-500">Saved to your backend database. Changes update the dashboard and simulations.</p></div><button type="button" className="btn-ghost text-xs" onClick={() => { setBusy(true); load().then(() => setMessage('Records refreshed.')).catch((e) => setError(String(e))).finally(() => setBusy(false)); }}><RefreshCw size={14}/> Refresh</button></div>
    <div className="rounded-xl border border-sand-200 bg-sand-50/70 p-4 space-y-3">
      <div><h3 className="text-sm font-semibold text-ink-800">Confirm your data is complete</h3><p className="text-xs text-sand-500 mt-1">FinTwin will show a metric only after you confirm that every source in that category is entered, including confirming that you have none. This avoids treating missing records as ₹0.</p></div>
      <div className="grid sm:grid-cols-2 gap-2 text-sm">
        {([
          ['income_confirmed', 'Income sources', 'All recurring and additional income sources entered'],
          ['expenses_confirmed', 'Monthly expenses', 'All fixed and variable monthly expenses entered'],
          ['accounts_confirmed', 'Bank and cash accounts', 'All bank, savings, cash and emergency accounts entered'],
          ['assets_confirmed', 'Other assets', 'All other assets entered (or none owned)'],
          ['liabilities_confirmed', 'Loans and liabilities', 'All loans and credit-card balances entered (or none owed)'],
        ] as const).map(([key, title, description]) => <label key={key} className="flex items-start gap-2 rounded-lg bg-white border border-sand-200 p-3 cursor-pointer"><input type="checkbox" className="mt-0.5" checked={completeness[key]} onChange={(e) => setCompleteness((current) => ({ ...current, [key]: e.target.checked }))}/><span><span className="block font-medium text-ink-800">{title}</span><span className="block text-xs text-sand-500 mt-0.5">{description}</span></span></label>)}
      </div>
      <button type="button" className="btn-secondary text-xs" disabled={busy} onClick={() => void saveCompleteness()}>{busy ? 'Saving…' : 'Save completeness confirmations'}</button>
    </div>
    <form onSubmit={submitRecord} className="grid sm:grid-cols-2 gap-3">
      <label className="text-xs text-sand-600">Record type<select className="input mt-1 w-full" value={kind} onChange={(e) => { const next = e.target.value as Resource; setKind(next); setExtra(defaultExtra[next]); setEditing(null); setName(''); setAmount(''); setCategory('other'); setNotes(''); }}>{resources.map((r) => <option value={r.id} key={r.id}>{r.label}</option>)}</select></label>
      <label className="text-xs text-sand-600">Name<input required maxLength={160} className="input mt-1 w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Salary / Rent / Savings account"/></label>
      <label className="text-xs text-sand-600">Amount (₹)<input required min="0.01" step="0.01" type="number" className="input mt-1 w-full" value={amount} onChange={(e) => setAmount(e.target.value)}/></label>
      <label className="text-xs text-sand-600">Category<input maxLength={80} className="input mt-1 w-full" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. salary, housing"/></label>
      {currentResource.choices ? <label className="text-xs text-sand-600">{kind === 'incomes' ? 'Income type' : kind === 'expenses' ? 'Expense type' : kind === 'accounts' ? 'Account type' : 'Liquidity'}<select className="input mt-1 w-full" value={extra} onChange={(e) => setExtra(e.target.value)}>{currentResource.choices.map((v) => <option key={v} value={v}>{v}</option>)}</select></label> : <label className="text-xs text-sand-600">Monthly loan payment (₹)<input type="number" min="0" step="0.01" className="input mt-1 w-full" value={extra} onChange={(e) => setExtra(e.target.value)}/></label>}
      <label className="text-xs text-sand-600 sm:col-span-2">Notes (optional)<input maxLength={2000} className="input mt-1 w-full" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional context"/></label>
      <div className="sm:col-span-2 flex gap-2"><button disabled={busy} className="btn-primary" type="submit">{busy ? 'Saving…' : editing ? 'Update record' : 'Save financial record'}</button>{editing !== null && <button type="button" className="btn-secondary" onClick={resetRecordForm}><X size={14}/> Cancel edit</button>}</div>
    </form>
    <div className="border-t border-sand-200 pt-5"><div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-ink-800">Saved {currentResource.label.toLowerCase()} records</h3><span className="text-xs text-sand-500">{rows[kind].length} records</span></div>
      {rows[kind].length === 0 ? <p className="text-sm text-sand-500 rounded-lg bg-sand-50 p-4">No {currentResource.label.toLowerCase()} records yet.</p> : <div className="space-y-2">{rows[kind].map((row) => <div key={row.id} className="flex flex-wrap items-center gap-3 justify-between rounded-lg border border-sand-200 p-3"><div className="min-w-0"><div className="text-sm font-medium text-ink-800">{row.name}</div><div className="text-xs text-sand-500">₹{Number(row.amount).toLocaleString('en-IN')} · {row.category}{row.notes ? ` · ${row.notes}` : ''}</div></div><div className="flex gap-2"><button type="button" className="btn-secondary text-xs" onClick={() => beginEdit(row)}><Pencil size={13}/> Edit</button><button type="button" className="btn-ghost text-xs text-red-600" disabled={busy} onClick={() => void deleteRecord(row)}><Trash2 size={13}/> Delete</button></div></div>)}</div>}
    </div>
    <div className="border-t border-sand-200 pt-5 space-y-4"><div><h3 className="font-semibold text-ink-800">Financial goals</h3><p className="text-xs text-sand-500 mt-1">Set a target, current savings, monthly contribution, deadline and funding priority.</p></div>
      <form onSubmit={submitGoal} className="grid sm:grid-cols-2 gap-3"><input required maxLength={160} className="input" placeholder="Goal name" value={goalName} onChange={(e) => setGoalName(e.target.value)}/><input required min="0.01" step="0.01" type="number" className="input" placeholder="Target amount (₹)" value={target} onChange={(e) => setTarget(e.target.value)}/><input min="0" step="0.01" type="number" className="input" placeholder="Already saved (₹)" value={saved} onChange={(e) => setSaved(e.target.value)}/><input min="0" step="0.01" type="number" className="input" placeholder="Monthly contribution (₹)" value={contribution} onChange={(e) => setContribution(e.target.value)}/><label className="text-xs text-sand-600">Target date<input type="date" className="input mt-1 w-full" value={goalDate} onChange={(e) => setGoalDate(e.target.value)}/></label><label className="text-xs text-sand-600">Priority (1 = highest)<select className="input mt-1 w-full" value={goalPriority} onChange={(e) => setGoalPriority(e.target.value)}><option value="1">High</option><option value="2">Medium</option><option value="3">Low</option></select></label><label className="text-xs text-sand-600">Status<select className="input mt-1 w-full" value={goalStatus} onChange={(e) => setGoalStatus(e.target.value as 'active' | 'completed' | 'paused')}><option value="active">Active</option><option value="paused">Paused</option><option value="completed">Completed</option></select></label><div className="sm:col-span-2 flex gap-2"><button disabled={busy} className="btn-primary" type="submit">{editingGoal ? 'Update goal' : 'Create goal'}</button>{editingGoal !== null && <button type="button" className="btn-secondary" onClick={resetGoalForm}>Cancel edit</button>}</div></form>
      <div className="space-y-2">{goalRows.length === 0 ? <p className="text-sm text-sand-500 rounded-lg bg-sand-50 p-4">No goals yet. Create your first financial goal above.</p> : goalRows.map((goal) => <div key={goal.id} className="flex flex-wrap items-center gap-3 justify-between rounded-lg border border-sand-200 p-3"><div><div className="text-sm font-medium text-ink-800">{goal.name}</div><div className="text-xs text-sand-500">Target ₹{Number(goal.target_amount).toLocaleString('en-IN')} · Saved ₹{Number(goal.current_amount).toLocaleString('en-IN')} · ₹{Number(goal.monthly_contribution).toLocaleString('en-IN')}/mo · Priority {goal.priority}</div></div><div className="flex gap-2"><button type="button" className="btn-secondary text-xs" onClick={() => beginGoalEdit(goal)}><Pencil size={13}/> Edit</button><button type="button" className="btn-ghost text-xs text-red-600" disabled={busy} onClick={() => void deleteGoal(goal)}><Trash2 size={13}/> Delete</button></div></div>)}</div>
    </div>
    {message && <p role="status" className="text-sm text-olive-700">{message}</p>}{error && <p role="alert" className="text-sm text-red-600">{error}</p>}
  </section>;
}
