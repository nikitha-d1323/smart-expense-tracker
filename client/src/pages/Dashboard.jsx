import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { api } from '../api';
import { formatMoney } from '../constants';
import BudgetBar from '../components/BudgetBar';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];

const INSIGHT_STYLES = {
  danger: 'border-red-200 bg-red-50 text-red-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  good: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-slate-200 bg-slate-50 text-slate-700',
};
const INSIGHT_ICONS = { danger: '🚨', warning: '⚠️', good: '✅', info: '💡' };

const monthLabel = (m) => {
  const [y, mo] = m.split('-');
  return new Date(Number(y), Number(mo) - 1, 1).toLocaleString('en-IN', { month: 'short' });
};

const card = 'rounded-xl bg-white p-5 shadow-sm';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getInsights().then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading...</p>;

  const { totals, byCategory, lastByCategory, trend, budgets, recurring, insights } = data;

  const trendData = trend.map((t) => ({ ...t, label: monthLabel(t.month) }));
  const categories = [...new Set([...byCategory, ...lastByCategory].map((c) => c.category))];
  const compare = categories.map((c) => ({
    category: c,
    'This month': byCategory.find((x) => x.category === c)?.total ?? 0,
    'Last month': lastByCategory.find((x) => x.category === c)?.total ?? 0,
  }));

  const balance = totals.income - totals.spent;
  const cards = [
    { label: 'Spent this month', value: formatMoney(totals.spent), color: 'text-red-600' },
    { label: 'Income this month', value: formatMoney(totals.income), color: 'text-green-600' },
    { label: 'Balance', value: formatMoney(balance), color: balance < 0 ? 'text-red-600' : 'text-slate-900' },
    { label: 'Spent last month', value: formatMoney(totals.lastSpent), color: 'text-slate-900' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className={card}>
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-3 text-lg font-semibold">Smart insights</h2>
          <ul className="space-y-2">
            {insights.map((i, idx) => (
              <li key={idx} className={`rounded-lg border p-3 text-sm ${INSIGHT_STYLES[i.type]}`}>
                {INSIGHT_ICONS[i.type]} {i.message}
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-semibold">Budgets this month</h2>
          {budgets.length === 0 && <p className="text-slate-500">No budgets yet. Set one on the Budgets page.</p>}
          <div className="space-y-4">
            {budgets.map((b) => (
              <BudgetBar key={b.id} category={b.category} spent={b.spent} limit={b.monthly_limit} percent={b.percent} />
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-3 text-lg font-semibold">Spending by category</h2>
          {byCategory.length === 0 ? (
            <p className="text-slate-500">No spending this month yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={byCategory} dataKey="total" nameKey="category" outerRadius={95}>
                  {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatMoney(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className={card}>
          <h2 className="mb-3 text-lg font-semibold">6-month trend</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip formatter={(v) => formatMoney(v)} />
              <Legend />
              <Line type="monotone" dataKey="spent" name="Spent" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-3 text-lg font-semibold">This month vs last month</h2>
          {compare.length === 0 ? (
            <p className="text-slate-500">Not enough data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={compare}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip formatter={(v) => formatMoney(v)} />
                <Legend />
                <Bar dataKey="Last month" fill="#cbd5e1" />
                <Bar dataKey="This month" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className={card}>
          <h2 className="mb-1 text-lg font-semibold">Recurring expenses</h2>
          <p className="mb-3 text-xs text-slate-500">Same description, similar amount, in 2 or more months.</p>
          {recurring.length === 0 && <p className="text-slate-500">None detected yet.</p>}
          <ul className="divide-y">
            {recurring.map((r) => (
              <li key={r.description} className="flex justify-between py-2 text-sm">
                <span>
                  {r.description}
                  <span className="text-slate-400"> · {r.category} · {r.months} months</span>
                </span>
                <span className="font-medium">{formatMoney(r.amount)}/mo</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}