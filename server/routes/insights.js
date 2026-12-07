const express = require('express');
const db = require('../db');
const router = express.Router();

const r2 = (n) => Math.round(n * 100) / 100;
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

function monthKey(offset = 0) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function spendByCategory(month, maxDay = 31) {
  return db.prepare(`
    SELECT category, SUM(amount) AS total FROM expenses
    WHERE type = 'expense' AND substr(date, 1, 7) = ?
      AND CAST(substr(date, 9, 2) AS INTEGER) <= ?
    GROUP BY category ORDER BY total DESC
  `).all(month, maxDay).map((r) => ({ category: r.category, total: r2(r.total) }));
}

const sum = (rows) => rows.reduce((s, r) => s + r.total, 0);
const toMap = (rows) => Object.fromEntries(rows.map((r) => [r.category, r.total]));

// Same description, in at least 2 different months, with amounts within 10% of each other
function detectRecurring() {
  const rows = db.prepare(`SELECT description, amount, category, date FROM expenses WHERE type = 'expense' ORDER BY date`).all();
  const groups = {};
  for (const r of rows) {
    const key = r.description.toLowerCase().trim();
    (groups[key] ||= []).push(r);
  }

  const result = [];
  for (const items of Object.values(groups)) {
    const months = new Set(items.map((i) => i.date.slice(0, 7)));
    if (months.size < 2) continue;
    const avg = items.reduce((s, i) => s + i.amount, 0) / items.length;
    if (!items.every((i) => Math.abs(i.amount - avg) <= avg * 0.1)) continue;
    const last = items[items.length - 1];
    result.push({ description: last.description, category: last.category, amount: r2(avg), months: months.size, lastDate: last.date });
  }
  return result.sort((a, b) => b.amount - a.amount);
}

router.get('/', (req, res) => {
  const month = monthKey(0);
  const lastMonth = monthKey(-1);
  const today = new Date().getDate();

  const byCategory = spendByCategory(month);
  const lastByCategory = spendByCategory(lastMonth);
  const lastToDate = spendByCategory(lastMonth, today); // fair comparison: same days only

  const income = db.prepare(
    `SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE type = 'income' AND substr(date, 1, 7) = ?`
  ).get(month).total;
  const spent = r2(sum(byCategory));

  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const m = monthKey(-i);
    const row = db.prepare(`
      SELECT COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS spent,
             COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) AS income
      FROM expenses WHERE substr(date, 1, 7) = ?
    `).get(m);
    trend.push({ month: m, spent: r2(row.spent), income: r2(row.income) });
  }

  const thisMap = toMap(byCategory);
  const budgets = db.prepare('SELECT * FROM budgets ORDER BY category').all().map((b) => {
    const s = thisMap[b.category] || 0;
    return { ...b, spent: s, percent: Math.round((s / b.monthly_limit) * 100) };
  });

  const recurring = detectRecurring();

  // Build insight messages
  const insights = [];
  for (const b of budgets) {
    if (b.percent >= 100)
      insights.push({ type: 'danger', message: `You've gone over your ${b.category} budget: ${inr(b.spent)} of ${inr(b.monthly_limit)}.` });
    else if (b.percent >= 80)
      insights.push({ type: 'warning', message: `You've used ${b.percent}% of your ${b.category} budget.` });
  }

  const lastMap = toMap(lastToDate);
  for (const { category, total } of byCategory) {
    const before = lastMap[category];
    if (!before) continue;
    const change = Math.round(((total - before) / before) * 100);
    if (change >= 20)
      insights.push({ type: 'warning', message: `You spent ${change}% more on ${category} than at this point last month.` });
    else if (change <= -20)
      insights.push({ type: 'good', message: `You spent ${Math.abs(change)}% less on ${category} than at this point last month.` });
  }

  if (spent > 0 && byCategory.length) {
    const top = byCategory[0];
    insights.push({ type: 'info', message: `${top.category} is your biggest expense this month (${Math.round((top.total / spent) * 100)}% of spending).` });
  }

  if (recurring.length) {
    const monthlyCost = recurring.reduce((s, r) => s + r.amount, 0);
    insights.push({ type: 'info', message: `${recurring.length} recurring expenses detected, about ${inr(monthlyCost)} per month.` });
  }

  if (insights.length === 0)
    insights.push({ type: 'info', message: 'Add more transactions and budgets to unlock spending insights.' });

  const order = { danger: 0, warning: 1, good: 2, info: 3 };
  insights.sort((a, b) => order[a.type] - order[b.type]);

  res.json({
    month,
    totals: { spent, income: r2(income), lastSpent: r2(sum(lastByCategory)) },
    byCategory,
    lastByCategory,
    trend,
    budgets,
    recurring,
    insights: insights.slice(0, 8),
  });
});

module.exports = router;