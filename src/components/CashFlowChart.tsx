import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Line,
} from 'recharts';
import { useState } from 'react';
import { formatINR } from '@/lib/financialModel';

interface CashFlowChartProps {
  income: number;
  essential: number;
  flexible: number;
  goals: number;
  buffer: number;
}

type Range = 'monthly' | '6m' | '1y' | '4y';

const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildData(base: CashFlowChartProps, range: Range) {
  const labels: string[] = [];
  const count = range === 'monthly' ? 1 : range === '6m' ? 6 : range === '1y' ? 12 : 48;
  const step = range === '4y' ? 4 : 1;
  const growth = range === '4y' ? 1.03 : range === '1y' ? 1.008 : 1.003;

  for (let i = 0; i < count; i += step) {
    if (range === 'monthly') labels.push('This month');
    else if (range === '6m') labels.push(monthsShort[(5 + i) % 12]);
    else if (range === '1y') labels.push(monthsShort[i % 12]);
    else labels.push(`Q${Math.floor(i / 4) + 1}`);
  }

  return labels.map((label, idx) => {
    const factor = Math.pow(growth, idx);
    return {
      label,
      income: Math.round(base.income * factor),
      essential: Math.round(base.essential * factor),
      flexible: Math.round(base.flexible * factor),
      goals: Math.round(base.goals * factor),
      buffer: Math.round(base.buffer * factor),
    };
  });
}

export function CashFlowChart(props: CashFlowChartProps) {
  const [range, setRange] = useState<Range>('monthly');
  const data = buildData(props, range);
  const isStacked = range !== 'monthly';

  const ranges: { id: Range; label: string }[] = [
    { id: 'monthly', label: 'Monthly' },
    { id: '6m', label: '6 Months' },
    { id: '1y', label: '1 Year' },
    { id: '4y', label: '4 Years' },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center gap-1 mb-5 bg-sand-100 p-0.5 rounded-lg w-fit">
        {ranges.map((r) => (
          <button
            key={r.id}
            onClick={() => setRange(r.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
              range === r.id
                ? 'bg-white text-ink-800 shadow-subtle'
                : 'text-sand-600 hover:text-ink-700'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="grad-income" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3F4930" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#3F4930" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8E6DC" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            interval={range === '4y' ? 1 : 0}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatINR(v, true)}
            width={56}
          />
          <Tooltip
            formatter={(v, name) => [formatINR(Number(v)), String(name).charAt(0).toUpperCase() + String(name).slice(1)]}
            contentStyle={{ borderRadius: '12px', border: '1px solid #E8E6DC' }}
          />
          {isStacked ? (
            <>
              <Area
                type="monotone"
                dataKey="income"
                stroke="#3F4930"
                strokeWidth={1.5}
                fill="url(#grad-income)"
              />
              <Bar dataKey="essential" stackId="cf" fill="#283020" radius={[0, 0, 0, 0]} barSize={range === '4y' ? 8 : 20} />
              <Bar dataKey="flexible" stackId="cf" fill="#7B8765" barSize={range === '4y' ? 8 : 20} />
              <Bar dataKey="goals" stackId="cf" fill="#B07A2A" barSize={range === '4y' ? 8 : 20} />
              <Bar dataKey="buffer" stackId="cf" fill="#B9BBB3" radius={[3, 3, 0, 0]} barSize={range === '4y' ? 8 : 20} />
            </>
          ) : (
            <>
              <Area
                type="monotone"
                dataKey="income"
                stroke="#3F4930"
                strokeWidth={2}
                fill="url(#grad-income)"
              />
              <Line type="monotone" dataKey="essential" stroke="#283020" strokeWidth={2} dot={{ r: 4, fill: '#283020' }} />
              <Line type="monotone" dataKey="flexible" stroke="#7B8765" strokeWidth={2} dot={{ r: 4, fill: '#7B8765' }} />
              <Line type="monotone" dataKey="goals" stroke="#B07A2A" strokeWidth={2} dot={{ r: 4, fill: '#B07A2A' }} />
              <Line type="monotone" dataKey="buffer" stroke="#B9BBB3" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 4, fill: '#B9BBB3' }} />
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4">
        {[
          { label: 'Income', color: '#3F4930' },
          { label: 'Essential', color: '#283020' },
          { label: 'Flexible', color: '#7B8765' },
          { label: 'Goals', color: '#B07A2A' },
          { label: 'Buffer', color: '#B9BBB3' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-sand-600 font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
