import { formatMoney } from '../constants';

export default function BudgetBar({ category, spent, limit, percent }) {
  const over = percent >= 100;
  const warn = percent >= 80 && !over;
  const color = over ? 'bg-red-500' : warn ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-medium">{category}</span>
        <span className="text-slate-500">
          {formatMoney(spent)} / {formatMoney(limit)} · {percent}%
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      {over && <p className="mt-1 text-xs text-red-600">Over budget by {formatMoney(spent - limit)}</p>}
      {warn && <p className="mt-1 text-xs text-amber-600">Close to the limit: only {100 - percent}% left</p>}
    </div>
  );
}