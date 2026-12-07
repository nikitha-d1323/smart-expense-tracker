import { useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES } from '../constants';

const today = () => new Date().toLocaleDateString('en-CA');

export default function ExpenseForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    description: initial?.description ?? '',
    amount: initial?.amount ?? '',
    date: initial?.date ?? today(),
    category: initial?.category ?? 'Auto',
    type: initial?.type ?? 'expense',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [suggestion, setSuggestion] = useState('');

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // Live category suggestion while typing (only when "Auto-detect" is selected)
  useEffect(() => {
    if (form.category !== 'Auto' || form.description.trim().length < 3) return;
    const timer = setTimeout(() => {
      api.suggestCategory(form.description)
        .then((r) => setSuggestion(r.category))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [form.description, form.category]);

  const showSuggestion =
    form.category === 'Auto' && form.description.trim().length >= 3 && suggestion;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const amount = Number(form.amount);
    if (!form.description.trim()) return setError('Description is required');
    if (!(amount > 0)) return setError('Amount must be greater than 0');
    if (!form.date) return setError('Date is required');

    setSaving(true);
    try {
      await onSubmit({ ...form, amount });
      if (!initial) setForm({ ...form, description: '', amount: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <input className={`${input} lg:col-span-2`} placeholder="Description (e.g. Uber to office)"
        value={form.description} onChange={set('description')} />
      <input className={input} type="number" step="0.01" placeholder="Amount"
        value={form.amount} onChange={set('amount')} />
      <input className={input} type="date" value={form.date} onChange={set('date')} />
      <select className={input} value={form.category} onChange={set('category')}>
        <option value="Auto">✨ Auto-detect</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select className={input} value={form.type} onChange={set('type')}>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>

      <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-6">
        <button disabled={saving}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
          {saving ? 'Saving...' : initial ? 'Update' : 'Add transaction'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100">
            Cancel
          </button>
        )}
        {showSuggestion && (
          <p className="self-center text-sm text-indigo-600">✨ Will be filed under: {suggestion}</p>
        )}
        {error && <p className="self-center text-sm text-red-600">{error}</p>}
      </div>
    </form>
  );
}