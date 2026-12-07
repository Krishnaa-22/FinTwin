import { ResponsiveContainer, ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { formatINR } from '@/lib/financialModel';

interface CashFlowChartProps {
  income: number;
  essential: number;
  flexible: number;
  goals: number;
  buffer: number;
}

export function CashFlowChart(props: CashFlowChartProps) {
  const data = [{ label: 'Current month', ...props }];
  return <div className="w-full">
    <div className="text-xs text-sand-500 mb-4">Current-month snapshot · no historical values are estimated.</div>
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <defs><linearGradient id="grad-income" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-income)" stopOpacity={0.15}/><stop offset="100%" stopColor="var(--chart-income)" stopOpacity={0}/></linearGradient></defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false}/>
        <XAxis dataKey="label" axisLine={false} tickLine={false} dy={8}/>
        <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => formatINR(value, true)} width={64}/>
        <Tooltip formatter={(value, name) => [formatINR(Number(value)), String(name).charAt(0).toUpperCase() + String(name).slice(1)]} contentStyle={{ borderRadius: '12px', border: '1px solid var(--border-strong)', background: 'var(--bg-surface-strong)', color: 'var(--text-primary)' }}/>
        <Area type="monotone" dataKey="income" stroke="var(--chart-income)" strokeWidth={2} fill="url(#grad-income)"/>
        <Bar dataKey="essential" stackId="outflow" fill="var(--chart-essential)" barSize={30}/>
        <Bar dataKey="flexible" stackId="outflow" fill="var(--chart-flexible)" barSize={30}/>
        <Bar dataKey="goals" stackId="outflow" fill="var(--chart-goals)" barSize={30}/>
        <Bar dataKey="buffer" fill="var(--chart-buffer)" barSize={18}/>
      </ComposedChart>
    </ResponsiveContainer>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">{[
      { label: 'Income', color: 'var(--chart-income)' }, { label: 'Essential', color: 'var(--chart-essential)' },
      { label: 'Flexible', color: 'var(--chart-flexible)' }, { label: 'Planned goals', color: 'var(--chart-goals)' },
      { label: 'Remaining cash flow', color: 'var(--chart-buffer)' },
    ].map((item) => <div key={item.label} className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }}/><span className="text-xs text-sand-600 font-medium">{item.label}</span></div>)}</div>
  </div>;
}
