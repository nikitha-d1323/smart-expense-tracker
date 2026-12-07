import { useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES, formatMoney } from '../constants';

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setBudgets(await api.getBudgets());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    const monthly_limit = Number(limit);
    if (!(monthly_limit > 0)) return setError('Limit must be greater than 0');
    try {
      await api.saveBudget({ category, monthly_limit });
      setLimit('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteBudget(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const input = 'rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Set a monthly budget</h2>
        <form onSubmit={handleSave} className="flex flex-wrap gap-3">
          <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className={input} type="number" placeholder="Monthly limit"
            value={limit} onChange={(e) => setLimit(e.target.value)} />
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Save budget
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <p className="mt-2 text-xs text-slate-500">Saving a category that already has a budget updates it.</p>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Your budgets</h2>
        {loading && <p className="text-slate-500">Loading...</p>}
        {!loading && budgets.length === 0 && <p className="text-slate-500">No budgets yet.</p>}
        <ul className="divide-y">
          {budgets.map((b) => (
            <li key={b.id} className="flex items-center justify-between py-3">
              <span className="font-medium">{b.category}</span>
              <span className="flex items-center gap-4">
                {formatMoney(b.monthly_limit)} / month
                <button className="text-sm text-red-600 hover:underline" onClick={() => handleDelete(b.id)}>
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}