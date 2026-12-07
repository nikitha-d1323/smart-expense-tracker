process.env.DATABASE_FILE = ':memory:';

const request = require('supertest');
const app = require('../index');
const { categorize } = require('../utils/categorize');

describe('categorize()', () => {
  test.each([
    ['Uber to office', 'Transport'],
    ['Swiggy dinner', 'Food'],
    ['Netflix subscription', 'Entertainment'],
    ['Electricity bill', 'Bills'],
    ['Cola', 'Other'],
    ['Random thing', 'Other'],
  ])('%s -> %s', (description, expected) => {
    expect(categorize(description)).toBe(expected);
  });
});

describe('Smart API features', () => {
  test('POST without a category auto-categorizes', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ amount: 250, description: 'Uber to office', date: new Date().toLocaleDateString('en-CA') });
    expect(res.statusCode).toBe(201);
    expect(res.body.category).toBe('Transport');
  });

  test('GET /api/categorize suggests a category', async () => {
    const res = await request(app).get('/api/categorize').query({ description: 'Zomato lunch' });
    expect(res.body.category).toBe('Food');
  });

  test('GET /api/insights returns the expected structure', async () => {
    const res = await request(app).get('/api/insights');
    expect(res.statusCode).toBe(200);
    expect(res.body.totals.spent).toBe(250);
    expect(Array.isArray(res.body.trend)).toBe(true);
    expect(res.body.trend.length).toBe(6);
    expect(Array.isArray(res.body.insights)).toBe(true);
  });
});