// State
let category = 'All Items';
let query = '';

// DOM refs
const $ = (sel) => document.querySelector(sel);
const productGrid = $('#product-grid');
const menuHeading = $('#menu-heading');
const menuCount = $('#menu-count');
const cartItems = $('#cart-items');
const cartCountEl = $('#cart-count');
const cartSubtotal = $('#cart-subtotal');
const cartTotal = $('#cart-total');
const checkoutBtn = $('#checkout-btn');
const cartClearBtn = $('#cart-clear');
const cartBarCount = $('#cart-bar-count');
const cartBarTotal = $('#cart-bar-total');
const cartPanel = $('#cart-panel');
const modeButtons = document.querySelectorAll('.mode-toggle button');

// Derived data
const cartLines = () => {
  const items = store.draft.items;
  return Object.entries(items).flatMap(([id, qty]) => {
    const p = store.products.find((x) => x.id === id && x.available);
    return p && qty > 0 ? [{ id, qty, name: p.name, price: p.price }] : [];
  });
};

const cartQty = () => cartLines().reduce((n, l) => n + l.qty, 0);

const visibleProducts = () => {
  const q = query.trim().toLowerCase();
  return store.products
    .filter((p) => p.available)
    .filter((p) => category === 'All Items' || p.category === category)
    .filter((p) => !q || [p.name, p.description, p.category].join(' ').toLowerCase().includes(q))
    .sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category));
};

// Render: product grid
const renderProducts = () => {
  const items = visibleProducts();
  menuHeading.textContent = category === 'All Items' ? 'Menu Items' : category;
  menuCount.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'} available`;

  if (!items.length) {
    productGrid.innerHTML = `
      <div class="panel" style="grid-column:1/-1">
        <p class="placeholder">No menu items found. Try another category or search term.</p>
      </div>`;
    return;
  }

  productGrid.innerHTML = items
    .map((p) => {
      const badge = p.badge
        ? `<span class="product-badge ${p.badge === 'BESTSELLER' ? 'bestseller' : 'favorite'}">${esc(p.badge)}</span>`
        : '';
      return `
        <article class="product-card">
          <div class="product-media">
            ${productImageHTML(p)}
            ${badge}
          </div>
          <div class="product-body">
            <h3 class="product-name">${esc(p.name)}</h3>
            ${p.description ? `<p class="product-desc">${esc(p.description)}</p>` : ''}
            <div class="product-footer">
              <span class="product-price">${money(p.price)}</span>
              <button type="button" class="product-add" aria-label="Add ${esc(p.name)}" data-add="${p.id}">
                ${icon('plus', 21)}
              </button>
            </div>
          </div>
        </article>`;
    })
    .join('');
};

// Render: cart
const renderCart = () => {
  const lines = cartLines();
  const count = cartQty();
  const t = totals(lines);

  cartCountEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  cartSubtotal.textContent = money(t.subtotal);
  cartTotal.textContent = money(t.total);
  cartBarCount.textContent = count;
  cartBarTotal.textContent = money(t.total);
  checkoutBtn.disabled = !count;
  cartClearBtn.disabled = !count;

  if (!lines.length) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">${icon('cart', 27)}</div>
        <p class="cart-empty-title">Your cart is empty</p>
        <p class="cart-empty-text">Add menu items to start an order.</p>
      </div>`;
    return;
  }

  cartItems.innerHTML = `
    <ul class="cart-list">
      ${lines
        .map(
          (l) => `
        <li class="cart-line">
          <div class="cart-line-info">
            <p class="cart-line-name">${esc(l.name)}</p>
            <p class="cart-line-price">${money(l.price * l.qty)}</p>
          </div>
          <div class="qty">
            <button type="button" aria-label="Decrease ${esc(l.name)} quantity" data-change="${l.id}" data-delta="-1">${icon('minus', 16)}</button>
            <span>${l.qty}</span>
            <button type="button" aria-label="Increase ${esc(l.name)} quantity" data-change="${l.id}" data-delta="1">${icon('plus', 16)}</button>
          </div>
        </li>`
        )
        .join('')}
    </ul>`;
};

// Cart actions
const change = (id, delta) => {
  const items = { ...store.draft.items };
  const qty = (items[id] ?? 0) + delta;
  if (qty <= 0) delete items[id];
  else items[id] = qty;
  store.draft.items = items;
  renderCart();
};

const clearCart = () => {
  store.draft.items = {};
  renderCart();
};

const setMode = (mode) => {
  store.draft.mode = mode;
  modeButtons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
};

// Events
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    change(add.dataset.add, 1);
    return;
  }
  const ch = e.target.closest('[data-change]');
  if (ch) {
    change(ch.dataset.change, Number(ch.dataset.delta));
    return;
  }
  const tab = e.target.closest('.tab');
  if (tab) {
    category = tab.dataset.category;
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.category === category);
      t.setAttribute('aria-pressed', t.dataset.category === category);
    });
    renderProducts();
    return;
  }
  if (e.target.closest('#cart-clear')) {
    clearCart();
    return;
  }
  if (e.target.closest('#checkout-btn')) {
    showToast('Checkout comes in the next milestone.', { belowBar: true });
    return;
  }
});

modeButtons.forEach((b) => {
  b.addEventListener('click', () => setMode(b.dataset.mode));
});

// Search
$('#search').addEventListener('input', (e) => {
  query = e.target.value;
  renderProducts();
});

// Mobile cart modal
const cartModal = $('#cart-modal');
$('#open-cart').addEventListener('click', () => {
  const slot = $('#cart-modal-slot');
  slot.appendChild(cartPanel);
  cartPanel.classList.remove('docked');
  cartModal.showModal();
});
cartModal.addEventListener('close', () => {
  $('#cart-panel-slot').appendChild(cartPanel);
  cartPanel.classList.add('docked');
});
$('#close-cart').addEventListener('click', () => cartModal.close());

// Init
const init = () => {
  setMode(store.draft.mode);
  renderProducts();
  renderCart();
};

document.addEventListener('DOMContentLoaded', init);