import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatMoney } from '../constants';

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const from = `${now.getFullYear()}-${month}-01`;
    const to = `${now.getFullYear()}-${month}-31`;
    api.getExpenses({ from, to })
      .then(setExpenses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading...</p>;
  if (error) return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>;

  const spent = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const income = expenses.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);

  const cards = [
    { label: 'Spent this month', value: formatMoney(spent), color: 'text-red-600' },
    { label: 'Income this month', value: formatMoney(income), color: 'text-green-600' },
    { label: 'Balance', value: formatMoney(income - spent), color: 'text-slate-900' },
    { label: 'Transactions', value: expenses.length, color: 'text-slate-900' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Recent transactions</h2>
        {expenses.length === 0 && <p className="text-slate-500">Nothing this month yet.</p>}
        <ul className="divide-y">
          {expenses.slice(0, 5).map((e) => (
            <li key={e.id} className="flex justify-between py-2 text-sm">
              <span>{e.description} <span className="text-slate-400">· {e.category}</span></span>
              <span className="font-medium">{formatMoney(e.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}