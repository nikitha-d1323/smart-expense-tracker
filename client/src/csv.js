// Prefix risky values so Excel doesn't treat them as formulas
const esc = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export function downloadCsv(expenses) {
  const header = ['Date', 'Description', 'Category', 'Type', 'Amount'];
  const rows = expenses.map((e) => [e.date, e.description, e.category, e.type, e.amount]);
  const csv = [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses-${new Date().toLocaleDateString('en-CA')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}