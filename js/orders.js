// State
let query = '';
let statusFilter = 'All statuses';

const $ = (sel) => document.querySelector(sel);
const grid = $('#grid');
const emptyEl = $('#empty');
const searchInput = $('#search');
const statusSelect = $('#status-filter');

const customerName = (order) =>
  store.customers.find((c) => c.id === order.customerId)?.name ||
  order.customerName ||
  'Walk-in customer';

// Render
const renderOrders = () => {
  const q = query.trim().toLowerCase();
  const orders = store.orders
    .filter((o) => statusFilter === 'All statuses' || o.status === statusFilter)
    .filter((o) => {
      if (!q) return true;
      const haystack = [
        orderNo(o.number),
        customerName(o),
        o.mode,
        ...o.lines.map((l) => l.name),
      ].join(' ').toLowerCase();
      return haystack.includes(q);
    });

  if (!orders.length) {
    grid.innerHTML = '';
    grid.hidden = true;
    emptyEl.hidden = false;

    if (store.orders.length === 0) {
      emptyEl.innerHTML = `
        <div class="admin-empty">
          <div class="admin-empty-icon">${icon('receipt', 24)}</div>
          <h3 class="admin-empty-title">No orders yet</h3>
          <p class="admin-empty-text">Complete an order at the counter to see it here.</p>
        </div>`;
    } else {
      emptyEl.innerHTML = `
        <div class="admin-empty">
          <div class="admin-empty-icon">${icon('search', 24)}</div>
          <h3 class="admin-empty-title">No matching orders</h3>
          <p class="admin-empty-text">Try another status or search term.</p>
        </div>`;
    }
    return;
  }

  emptyEl.hidden = true;
  grid.hidden = false;

  grid.innerHTML = orders.map((o) => {
    const t = totals(o.lines);
    return `
      <article class="admin-card">
        <div class="order-head">
          <div>
            <h2 class="order-number">Order ${orderNo(o.number)}</h2>
            <time class="order-date" datetime="${esc(o.date)}">
              ${new Date(o.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </time>
          </div>
          <span class="badge ${o.status === 'Voided' ? 'warm' : ''}">${esc(o.status)}</span>
        </div>
        <p class="order-meta">${esc(customerName(o))} · ${esc(o.mode)}</p>
        <ul class="order-lines">
          ${o.lines.map((l) => `
            <li class="order-line">
              <span>${l.qty} × ${esc(l.name)}</span>
              <span>${money(l.qty * l.price)}</span>
            </li>`).join('')}
        </ul>
        <dl class="totals">
          <div class="totals-row">
            <dt>Subtotal</dt>
            <dd>${money(t.subtotal)}</dd>
          </div>
          <div class="totals-row total">
            <dt>Total</dt>
            <dd>${money(t.total)}</dd>
          </div>
        </dl>
        <div class="admin-card-actions">
          <button type="button" class="btn btn-secondary" data-edit="${o.id}">Edit details</button>
          ${o.status === 'Completed' ? `<button type="button" class="btn btn-secondary" data-void="${o.id}" style="color:var(--ember)">Void</button>` : ''}
          <button type="button" class="btn btn-secondary icon-btn" data-delete="${o.id}" aria-label="Delete order ${orderNo(o.number)}">
            ${icon('bin', 17)}
          </button>
        </div>
      </article>`;
  }).join('');
};

// Init
document.addEventListener('DOMContentLoaded', () => {
  const today = $('#today');
  if (today) {
    today.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value;
      renderOrders();
    });
  }
  if (statusSelect) {
    statusSelect.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderOrders();
    });
  }

  renderOrders();
});