process.env.DATABASE_FILE = ':memory:';

const request = require('supertest');
const app = require('../index');

describe('Expenses API', () => {
  let createdId;

  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/expenses creates an expense', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ amount: 250, description: 'Uber to office', date: '2026-12-05', category: 'Transport' });
    expect(res.statusCode).toBe(201);
    expect(res.body.amount).toBe(250);
    createdId = res.body.id;
  });

  test('POST /api/expenses rejects invalid input', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: -5 });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('GET /api/expenses lists expenses', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  test('PUT /api/expenses/:id updates an expense', async () => {
    const res = await request(app).put(`/api/expenses/${createdId}`).send({ amount: 300 });
    expect(res.statusCode).toBe(200);
    expect(res.body.amount).toBe(300);
  });

  test('DELETE /api/expenses/:id deletes an expense', async () => {
    const res = await request(app).delete(`/api/expenses/${createdId}`);
    expect(res.statusCode).toBe(204);
  });

  test('GET deleted expense returns 404', async () => {
    const res = await request(app).get(`/api/expenses/${createdId}`);
    expect(res.statusCode).toBe(404);
  });
});

describe('Budgets API', () => {
  test('POST /api/budgets creates a budget', async () => {
    const res = await request(app).post('/api/budgets').send({ category: 'Food', monthly_limit: 5000 });
    expect(res.statusCode).toBe(201);
    expect(res.body.monthly_limit).toBe(5000);
  });

  test('POST /api/budgets updates an existing category', async () => {
    const res = await request(app).post('/api/budgets').send({ category: 'Food', monthly_limit: 6000 });
    expect(res.body.monthly_limit).toBe(6000);
  });
});