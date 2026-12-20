// State
let query = '';
let statusFilter = 'All statuses';
let editingId = null;
let confirmAction = null;

// DOM refs
const $ = (sel) => document.querySelector(sel);
const grid = $('#grid');
const emptyEl = $('#empty');
const searchInput = $('#search');
const statusSelect = $('#status-filter');

const orderModal = $('#order-modal');
const orderForm = $('#order-form');
const orderModalTitle = $('#order-modal-title');
const orderCustomerSelect = $('#order-customer');
const orderModeSelect = $('#order-mode');
const closeModalBtn = $('#close-modal');
const cancelFormBtn = $('#cancel-form');

const confirmModal = $('#confirm-modal');
const confirmTitle = $('#confirm-modal-title');
const confirmText = $('#confirm-text');
const closeConfirmBtn = $('#close-confirm');
const cancelConfirmBtn = $('#cancel-confirm');
const confirmActionBtn = $('#confirm-action');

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

// Modal: Edit order details
const openOrderModal = (order) => {
  editingId = order.id;
  orderModalTitle.textContent = `Edit order ${orderNo(order.number)}`;

  // Build customer dropdown (handle deleted/archived customers)
  const currentCustomerExists = store.customers.some((c) => c.id === order.customerId);
  const archivedOption =
    order.customerName && !currentCustomerExists
      ? `<option value="archived">${esc(order.customerName)} (removed)</option>`
      : '';

  orderCustomerSelect.innerHTML =
    `<option value="">Walk-in customer</option>` +
    archivedOption +
    store.customers
      .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
      .join('');

  if (order.customerName && !currentCustomerExists) {
    orderCustomerSelect.value = 'archived';
  } else {
    orderCustomerSelect.value = order.customerId || '';
  }

  orderModeSelect.value = order.mode || 'Dine-in';

  orderModal.showModal();
  orderCustomerSelect.focus();
};

const closeOrderModal = () => {
  orderModal.close();
  editingId = null;
};

// Form submit: save order details
orderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!editingId) return;

  const selected = orderCustomerSelect.value;
  const mode = orderModeSelect.value;
  const order = store.orders.find((o) => o.id === editingId);
  if (!order) return;

  if (selected === 'archived') {
    updateOrder(editingId, {
      customerId: order.customerId,
      customerName: order.customerName,
      mode,
    });
  } else {
    const customer = store.customers.find((c) => c.id === selected);
    updateOrder(editingId, {
      customerId: customer?.id ?? '',
      customerName: customer?.name ?? '',
      mode,
    });
  }

  showToast('Order updated.');
  closeOrderModal();
  renderOrders();
});

// Confirm dialog helper
const openConfirm = ({ title, text, label, action }) => {
  confirmTitle.textContent = title;
  confirmText.textContent = text;
  confirmActionBtn.textContent = label;
  confirmAction = action;
  confirmModal.showModal();
};

const closeConfirm = () => {
  confirmModal.close();
  confirmAction = null;
};

confirmActionBtn.addEventListener('click', () => {
  if (confirmAction) confirmAction();
  closeConfirm();
});

// Grid event
grid.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    const order = store.orders.find((o) => o.id === editBtn.dataset.edit);
    if (order) openOrderModal(order);
    return;
  }

  const voidBtn = e.target.closest('[data-void]');
  if (voidBtn) {
    const order = store.orders.find((o) => o.id === voidBtn.dataset.void);
    if (!order) return;
    openConfirm({
      title: 'Void order?',
      text: `Order ${orderNo(order.number)} will stay in history marked as voided. This does not issue a refund.`,
      label: 'Void order',
      action: () => {
        voidOrder(order.id);
        renderOrders();
        showToast('Order voided.');
      },
    });
    return;
  }

  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    const order = store.orders.find((o) => o.id === delBtn.dataset.delete);
    if (!order) return;
    openConfirm({
      title: 'Delete order?',
      text: `Order ${orderNo(order.number)} will be permanently removed from this browser's history.`,
      label: 'Delete order',
      action: () => {
        deleteOrder(order.id);
        renderOrders();
        showToast('Order deleted.');
      },
    });
    return;
  }
});

// Modal button wiring
closeModalBtn.addEventListener('click', closeOrderModal);
cancelFormBtn.addEventListener('click', closeOrderModal);
closeConfirmBtn.addEventListener('click', closeConfirm);
cancelConfirmBtn.addEventListener('click', closeConfirm);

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