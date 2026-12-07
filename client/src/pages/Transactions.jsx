import { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import { CATEGORIES, formatMoney } from '../constants';
import ExpenseForm from '../components/ExpenseForm';

export default function Transactions() {
  const [expenses, setExpenses] = useState([]);
  const [filters, setFilters] = useState({ search: '', category: '', from: '', to: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setExpenses(await api.getExpenses(filters));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setFilter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  async function handleAdd(data) {
    await api.createExpense(data);
    load();
  }

  async function handleUpdate(data) {
    await api.updateExpense(editing.id, data);
    setEditing(null);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.deleteExpense(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const input = 'rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">
          {editing ? 'Edit transaction' : 'Add transaction'}
        </h2>
        {editing ? (
          <ExpenseForm key={editing.id} initial={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
        ) : (
          <ExpenseForm onSubmit={handleAdd} />
        )}
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-3">
          <input className={`${input} min-w-48 flex-1`} placeholder="Search description..."
            value={filters.search} onChange={setFilter('search')} />
          <select className={input} value={filters.category} onChange={setFilter('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className={input} type="date" value={filters.from} onChange={setFilter('from')} title="From" />
          <input className={input} type="date" value={filters.to} onChange={setFilter('to')} title="To" />
          <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
            onClick={() => setFilters({ search: '', category: '', from: '', to: '' })}>
            Clear
          </button>
        </div>

        {error && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-slate-500">
              <tr>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Description</th>
                <th className="py-2 pr-4">Category</th>
                <th className="py-2 pr-4 text-right">Amount</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="5" className="py-6 text-center text-slate-500">Loading...</td></tr>
              )}
              {!loading && expenses.length === 0 && (
                <tr><td colSpan="5" className="py-6 text-center text-slate-500">
                  No transactions found. Add your first one above.
                </td></tr>
              )}
              {!loading && expenses.map((e) => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="py-2 pr-4 whitespace-nowrap">{e.date}</td>
                  <td className="py-2 pr-4">{e.description}</td>
                  <td className="py-2 pr-4">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{e.category}</span>
                  </td>
                  <td className={`py-2 pr-4 text-right font-medium whitespace-nowrap ${e.type === 'income' ? 'text-green-600' : 'text-slate-900'}`}>
                    {e.type === 'income' ? '+' : '-'}{formatMoney(e.amount)}
                  </td>
                  <td className="py-2 text-right whitespace-nowrap">
                    <button className="mr-3 text-indigo-600 hover:underline"
                      onClick={() => { setEditing(e); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                      Edit
                    </button>
                    <button className="text-red-600 hover:underline" onClick={() => handleDelete(e.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}