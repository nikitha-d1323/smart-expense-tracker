const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM budgets ORDER BY category').all());
});

router.post('/', (req, res) => {
  const { category, monthly_limit } = req.body;
  if (!category || typeof category !== 'string' || !category.trim())
    return res.status(400).json({ errors: ['category is required'] });
  if (typeof monthly_limit !== 'number' || !(monthly_limit > 0))
    return res.status(400).json({ errors: ['monthly_limit must be a number greater than 0'] });

  db.prepare(`
    INSERT INTO budgets (category, monthly_limit) VALUES (?, ?)
    ON CONFLICT(category) DO UPDATE SET monthly_limit = excluded.monthly_limit
  `).run(category.trim(), monthly_limit);

  res.status(201).json(db.prepare('SELECT * FROM budgets WHERE category = ?').get(category.trim()));
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM budgets WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Budget not found' });
  res.status(204).send();
});

module.exports = router;