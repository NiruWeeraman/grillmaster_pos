const categories = ['Burgers', 'Fries', 'Drinks'];

const categoryIcons = { Burgers: 'burger', Fries: 'fries', Drinks: 'drink' };
const STORAGE_KEY = 'grillmaster-pos-v2';
const blankDraft = () => ({ items: {}, customerId: '', mode: 'Dine-in' });

// [name, category, price(LKR minor units), description, badge?]
const recipes = [
  ['The Classic', 'Burgers', 159000, 'Beef, cheddar, lettuce & house sauce', 'BESTSELLER'],
  ['Double Smash', 'Burgers', 219000, 'Two smashed patties, double cheese'],
  ['BBQ Bacon', 'Burgers', 199000, 'Smoky bacon, crispy onions & BBQ sauce', 'GRILL FAVORITE'],
  ['Crispy Chicken', 'Burgers', 169000, 'Buttermilk chicken, slaw & pickles'],
  ['Mushroom Swiss', 'Burgers', 189000, 'Sautéed mushrooms & melted Swiss'],
  ['Garden Burger', 'Burgers', 159000, 'Plant-based patty & fresh greens'],
  ['Golden Fries', 'Fries', 55000, 'Crispy, golden & lightly salted'],
  ['Loaded Fries', 'Fries', 99000, 'Cheddar, bacon & fresh chives'],
  ['Fountain Cola', 'Drinks', 35000, 'Ice-cold classic cola'],
  ['Jalapeño Melt', 'Burgers', 189000, 'Beef, pepper jack & tangy jalapeños'],
  ['Onion Ring Stack', 'Burgers', 199000, 'Beef, crunchy onion rings & house sauce'],
  ['Peri-Peri Chicken', 'Burgers', 179000, 'Flame-grilled chicken with spicy peri-peri'],
  ['Triple Cheeseburger', 'Burgers', 269000, 'Three beef patties with melted cheddar'],
  ['Chilli Crinkle Fries', 'Fries', 65000, 'Thick crinkle fries with chilli seasoning'],
  ['Sweet Potato Fries', 'Fries', 75000, 'Crisp sweet potato fries with sea salt'],
  ['Fresh Lemonade', 'Drinks', 49000, 'Lemon, cane sugar & plenty of ice'],
  ['Chocolate Shake', 'Drinks', 79000, 'Chocolate ice cream & whipped cream'],
  ['Peach Iced Tea', 'Drinks', 49000, 'Chilled black tea with peach'],
  ['Strawberry Shake', 'Drinks', 79000, 'Strawberry ice cream & whipped cream'],
  ['Garlic Parmesan Fries', 'Fries', 62000, 'Crispy fries tossed in garlic, parmesan & parsley'],
];

const seedProducts = recipes.map(([name, category, price, description, badge], i) => ({
  id: `menu-${i}`,
  name,
  category,
  price,
  description,
  badge,
  image: `menu-${i}.webp`,
  available: true,
}));

// Load / Save
function defaultStore() {
  return {
    products: seedProducts,
    customers: [],
    orders: [],
    next: 1,
    draft: blankDraft(),
  };
}

function showStorageAlert() {
  const el = document.getElementById('storage-alert');
  if (el) el.hidden = false;
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStore();
    const parsed = JSON.parse(raw);
    // Basic shape validation
    if (!parsed || !Array.isArray(parsed.products)) return defaultStore();
    return {
      products: parsed.products,
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      next: typeof parsed.next === 'number' ? parsed.next : 1,
      draft: parsed.draft && typeof parsed.draft === 'object'
        ? { items: parsed.draft.items || {}, customerId: parsed.draft.customerId || '', mode: parsed.draft.mode || 'Dine-in' }
        : blankDraft(),
    };
  } catch {
    showStorageAlert();
    return defaultStore();
  }
}

// Global store
const store = loadStore();

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    showStorageAlert();
  }
}

// Order CRUD
const getOrders = () => store.orders;

const addOrder = (orderData) => {
  const order = {
    id: crypto.randomUUID(),
    number: store.next,
    lines: orderData.lines,
    customerId: orderData.customerId || '',
    customerName: orderData.customerName || '',
    mode: orderData.mode || 'Dine-in',
    date: new Date().toISOString(),
    status: 'Completed',
  };
  store.orders.unshift(order);
  store.next += 1;
  store.draft = blankDraft();
  saveStore();
  return order;
};

const updateOrder = (id, data) => {
  const idx = store.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  store.orders[idx] = {
    ...store.orders[idx],
    customerId: data.customerId,
    customerName: data.customerName,
    mode: data.mode,
  };
  saveStore();
  return store.orders[idx];
};

const voidOrder = (id) => {
  const idx = store.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  store.orders[idx].status = 'Voided';
  saveStore();
  return store.orders[idx];
};

const deleteOrder = (id) => {
  store.orders = store.orders.filter((o) => o.id !== id);
  saveStore();
};