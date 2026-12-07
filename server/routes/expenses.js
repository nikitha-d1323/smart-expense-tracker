const express = require('express');
const db = require('../db');
const router = express.Router();
const { categorize } = require('../utils/categorize');

// "Auto" or empty means: work it out from the description
const resolveCategory = (category, description) =>
  category && category !== 'Auto' ? category : categorize(description);

function validate(body) {
  const errors = [];
  const { amount, description, date, type } = body;
  if (typeof amount !== 'number' || !(amount > 0)) errors.push('amount must be a number greater than 0');
  if (!description || typeof description !== 'string' || !description.trim()) errors.push('description is required');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push('date must be in YYYY-MM-DD format');
  if (type && !['expense', 'income'].includes(type)) errors.push("type must be 'expense' or 'income'");
  return errors;
}

router.get('/', (req, res) => {
  const { category, from, to, search, type } = req.query;
  const conditions = [];
  const params = [];

  if (category) { conditions.push('category = ?'); params.push(category); }
  if (type) { conditions.push('type = ?'); params.push(type); }
  if (from) { conditions.push('date >= ?'); params.push(from); }
  if (to) { conditions.push('date <= ?'); params.push(to); }
  if (search) { conditions.push('description LIKE ?'); params.push(`%${search}%`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM expenses ${where} ORDER BY date DESC, id DESC`).all(...params);
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Expense not found' });
  res.json(row);
});

router.post('/', (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const { amount, description, date, type = 'expense' } = req.body;
  const category = resolveCategory(req.body.category, description);
  const result = db
    .prepare('INSERT INTO expenses (amount, category, description, date, type) VALUES (?, ?, ?, ?, ?)')
    .run(amount, category, description.trim(), date, type);

  res.status(201).json(db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });

  const merged = { ...existing, ...req.body };
  merged.category = resolveCategory(merged.category, merged.description);
  const errors = validate(merged);
  if (errors.length) return res.status(400).json({ errors });

  db.prepare('UPDATE expenses SET amount = ?, category = ?, description = ?, date = ?, type = ? WHERE id = ?')
    .run(merged.amount, merged.category, merged.description.trim(), merged.date, merged.type, req.params.id);

  res.json(db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Expense not found' });
  res.status(204).send();
});

module.exports = router;