require('dotenv').config();
const db = require('./db');
const { categorize } = require('./utils/categorize');

function dateFor(monthOffset, day) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + monthOffset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// [description, amount, day, type]
const recurring = [
  ['Salary', 50000, 1, 'income'],
  ['House rent', 12000, 1],
  ['Gym membership', 1500, 2],
  ['Netflix subscription', 649, 3],
  ['Spotify premium', 119, 5],
  ['Jio recharge', 299, 7],
];

const oneOffs = {
  '-3': [['Swiggy dinner', 520, 9], ['Uber to office', 240, 11], ['Amazon shopping', 1899, 14], ['Pharmacy', 380, 17], ['Movie tickets', 600, 20], ['Petrol', 1500, 23]],
  '-2': [['Zomato lunch', 430, 8], ['Ola cab', 310, 12], ['Flipkart order', 2499, 13], ['Doctor consultation', 700, 16], ['Udemy course', 499, 19], ['Bigbasket groceries', 2100, 25]],
  '-1': [['Pizza night', 780, 6], ['Metro card top up', 400, 10], ['Myntra clothes', 1750, 15], ['Dental clinic', 1200, 18], ['Bookmyshow concert', 1200, 21], ['Cafe coffee', 280, 24]],
  '0': [['Swiggy biryani', 650, 2], ['Zomato dinner', 780, 4], ['Uber airport', 260, 3], ['Amazon headphones', 3800, 4], ['Blinkit groceries', 2400, 5], ['Starbucks coffee', 320, 6], ['Rapido bike', 90, 6], ['Cinema evening show', 700, 6]],
};

const insert = db.prepare('INSERT INTO expenses (amount, category, description, date, type) VALUES (?, ?, ?, ?, ?)');

function add(offset, [description, amount, day, type = 'expense']) {
  if (offset === 0 && day > new Date().getDate()) return; // no future dates
  insert.run(amount, categorize(description), description, dateFor(offset, day), type);
}

db.exec('DELETE FROM expenses; DELETE FROM budgets;');

for (const offset of [-3, -2, -1, 0]) {
  recurring.forEach((row) => add(offset, row));
  oneOffs[String(offset)].forEach((row) => add(offset, row));
}

const budget = db.prepare('INSERT INTO budgets (category, monthly_limit) VALUES (?, ?)');
[['Food', 5000], ['Transport', 3000], ['Shopping', 4000], ['Entertainment', 1200]].forEach((b) => budget.run(...b));

console.log('Sample data added.');