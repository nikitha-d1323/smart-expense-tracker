require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { categorize } = require('./utils/categorize');

const app = express();

const clientUrl = process.env.CLIENT_URL ? process.env.CLIENT_URL.replace(/\/$/, '') : '*';
app.use(cors({ origin: clientUrl }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api/categorize', (req, res) =>
  res.json({ category: categorize(req.query.description || '') })
);
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/budgets', require('./routes/budgets'));
app.use('/api/insights', require('./routes/insights'));

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  if (process.env.AUTO_SEED === 'true') {
    const db = require('./db');
    const { n } = db.prepare('SELECT COUNT(*) AS n FROM expenses').get();
    if (n === 0) require('./seed');
  }
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;