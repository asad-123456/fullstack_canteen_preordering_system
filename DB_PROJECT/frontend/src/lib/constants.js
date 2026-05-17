export const MENU_ITEMS = [
  { id: 1, name: 'Chicken Biryani', category: 'Desi', price: 250, description: 'Spicy classic biryani with raita.', popular: true },
  { id: 2, name: 'Zinger Burger', category: 'Fast Food', price: 350, description: 'Crispy fried chicken thigh with mayo and lettuce.', popular: true },
  { id: 3, name: 'Roll Paratha', category: 'Snacks', price: 180, description: 'BBQ chicken wrapped in a crispy paratha.', popular: false },
  { id: 4, name: 'Daal Chawal', category: 'Desi', price: 150, description: 'Comfort food. Lentils and rice with achaar.', popular: false },
  { id: 5, name: 'Tikka Sandwich', category: 'Fast Food', price: 220, description: 'Triple-decker sandwich with chicken, egg, and cheese.', popular: false },
  { id: 6, name: 'French Fries', category: 'Snacks', price: 100, description: 'Crispy salted fries.', popular: false },
  { id: 7, name: 'Doodh Patti (Chai)', category: 'Beverages', price: 80, description: 'Strong milk tea.', popular: true },
  { id: 8, name: 'Cold Drink', category: 'Beverages', price: 70, description: 'Assorted soft drinks (250ml).', popular: false },
];

export const PREMADE_ORDERS = [
  {
    id: 'p1',
    name: 'Standard Lunch',
    items: [
      { id: 1, quantity: 1 }, // Biryani
      { id: 8, quantity: 1 }  // Cold Drink
    ]
  },
  {
    id: 'p2',
    name: 'Tea Break',
    items: [
      { id: 7, quantity: 2 }, // 2 Chai
      { id: 3, quantity: 1 }  // 1 Roll Paratha
    ]
  },
  {
    id: 'p3',
    name: 'Fast Food Combo',
    items: [
      { id: 2, quantity: 1 }, // Zinger
      { id: 6, quantity: 1 }, // Fries
      { id: 8, quantity: 1 }  // Cold Drink
    ]
  },
  {
    id: 'p4',
    name: 'Light Snack',
    items: [
      { id: 5, quantity: 1 }, // Sandwich
      { id: 7, quantity: 1 }  // Chai
    ]
  }
];
