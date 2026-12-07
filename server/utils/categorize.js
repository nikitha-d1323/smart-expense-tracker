const RULES = {
  Food: ['swiggy', 'zomato', 'restaurant', 'cafe', 'coffee', 'tea', 'dinner', 'lunch', 'breakfast', 'pizza', 'burger', 'biryani', 'snack', 'bakery', 'grocery', 'groceries', 'bigbasket', 'blinkit', 'zepto'],
  Transport: ['uber', 'ola', 'rapido', 'cab', 'taxi', 'auto', 'bus', 'metro', 'train', 'petrol', 'diesel', 'fuel', 'parking', 'toll'],
  Shopping: ['amazon', 'flipkart', 'myntra', 'meesho', 'ajio', 'shopping', 'clothes', 'shoes', 'mall'],
  Entertainment: ['netflix', 'spotify', 'prime', 'hotstar', 'youtube', 'movie', 'cinema', 'bookmyshow', 'concert', 'game'],
  Bills: ['electricity', 'water bill', 'rent', 'wifi', 'broadband', 'recharge', 'jio', 'airtel', 'gas', 'insurance', 'emi', 'bill'],
  Health: ['doctor', 'hospital', 'pharmacy', 'medicine', 'medical', 'clinic', 'dentist', 'apollo', 'gym'],
  Education: ['course', 'udemy', 'coursera', 'book', 'books', 'tuition', 'fees', 'exam', 'college', 'stationery'],
  Travel: ['flight', 'hotel', 'irctc', 'makemytrip', 'goibibo', 'airbnb', 'resort', 'trip', 'booking'],
};

// Matches whole words only, so "ola" doesn't match "cola" and "tea" doesn't match "steam"
function categorize(description = '') {
  const text = ' ' + description.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ';
  for (const [category, keywords] of Object.entries(RULES)) {
    if (keywords.some((k) => text.includes(` ${k} `))) return category;
  }
  return 'Other';
}

module.exports = { categorize };