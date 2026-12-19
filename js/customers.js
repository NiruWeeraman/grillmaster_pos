// State
let query = '';
let editingId = null; 
let pendingDeleteId = null;

// DOM refs
const $ = (sel) => document.querySelector(sel);
const grid = $('#grid');
const emptyEl = $('#empty');
const searchInput = $('#search');
const addBtn = $('#add-btn');

const customerModal = $('#customer-modal');
const customerForm = $('#customer-form');
const modalTitle = $('#customer-modal-title');
const closeModalBtn = $('#close-modal');
const cancelFormBtn = $('#cancel-form');

const confirmModal = $('#confirm-modal');
const confirmTitle = $('#confirm-modal-title');
const confirmText = $('#confirm-text');
const closeConfirmBtn = $('#close-confirm');
const cancelConfirmBtn = $('#cancel-confirm');
const confirmActionBtn = $('#confirm-action');

// ===== Render =====
const renderCustomers = () => {
  const q = query.trim().toLowerCase();
  const customers = store.customers.filter((c) =>
    !q || [c.name, c.phone, c.email].join(' ').toLowerCase().includes(q)
  );

  if (!customers.length) {
    grid.innerHTML = '';
    grid.hidden = true;
    emptyEl.hidden = false;

    if (store.customers.length === 0) {
      emptyEl.innerHTML = `
        <div class="admin-empty">
          <div class="admin-empty-icon">${icon('people', 24)}</div>
          <h3 class="admin-empty-title">No customers yet</h3>
          <p class="admin-empty-text">Add a customer to link them to an order at checkout.</p>
        </div>`;
    } else {
      emptyEl.innerHTML = `
        <div class="admin-empty">
          <div class="admin-empty-icon">${icon('search', 24)}</div>
          <h3 class="admin-empty-title">No matching customers</h3>
          <p class="admin-empty-text">Try searching for another name, phone number, or email.</p>
        </div>`;
    }
    return;
  }

  emptyEl.hidden = true;
  grid.hidden = false;

  grid.innerHTML = customers
    .map((c) => {
      const orderCount = store.orders.filter(
        (o) => o.customerId === c.id && o.status === 'Completed'
      ).length;
      return `
        <article class="admin-card">
          <div class="admin-card-head">
            <span class="admin-icon-badge">${icon('user', 20)}</span>
            <div style="min-width:0;flex:1">
              <h2 class="admin-card-title">${esc(c.name)}</h2>
              <p class="admin-card-sub">${orderCount} completed ${orderCount === 1 ? 'order' : 'orders'}</p>
            </div>
          </div>
          <dl class="form-stack" style="gap:0.25rem">
            <div class="kv"><dt>Phone:</dt><dd>${esc(c.phone || 'Not provided')}</dd></div>
            <div class="kv"><dt>Email:</dt><dd>${esc(c.email || 'Not provided')}</dd></div>
          </dl>
          <div class="admin-card-actions">
            <button type="button" class="btn btn-secondary" data-edit="${c.id}">
              ${icon('edit', 16)}Edit
            </button>
            <button type="button" class="btn btn-secondary icon-btn" data-delete="${c.id}" aria-label="Delete ${esc(c.name)}">
              ${icon('bin', 17)}
            </button>
          </div>
        </article>`;
    })
    .join('');
};

// Modal: open for add / edit
const openCustomerModal = (customer = null) => {
  editingId = customer ? customer.id : null;
  modalTitle.textContent = customer ? 'Edit customer' : 'Add customer';

  customerForm.reset();
  if (customer) {
    customerForm.elements.name.value = customer.name || '';
    customerForm.elements.phone.value = customer.phone || '';
    customerForm.elements.email.value = customer.email || '';
  }

  customerModal.showModal();
  customerForm.elements.name.focus();
};

const closeCustomerModal = () => {
  customerModal.close();
  editingId = null;
};

// Form submit
customerForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = customerForm.elements.name.value.trim();
  const phone = customerForm.elements.phone.value.trim();
  const email = customerForm.elements.email.value.trim();

  if (!name) {
    customerForm.elements.name.setCustomValidity('Enter a name.');
    customerForm.elements.name.reportValidity();
    return;
  }

  if (editingId) {
    updateCustomer(editingId, { name, phone, email });
    showToast('Customer updated.');
  } else {
    addCustomer({ name, phone, email });
    showToast('Customer added.');
  }

  closeCustomerModal();
  renderCustomers();
});

// Validation on input
customerForm.elements.name.addEventListener('input', (e) => {
  e.currentTarget.setCustomValidity('');
});

// Delete flow
const openConfirm = (customer) => {
  pendingDeleteId = customer.id;
  confirmTitle.textContent = 'Delete customer?';
  confirmText.textContent = `${customer.name} will be removed from the customer list. Their historical orders will still show their name.`;
  confirmActionBtn.textContent = 'Delete customer';
  confirmModal.showModal();
};

const closeConfirm = () => {
  confirmModal.close();
  pendingDeleteId = null;
};

confirmActionBtn.addEventListener('click', () => {
  if (!pendingDeleteId) return;
  deleteCustomer(pendingDeleteId);
  closeConfirm();
  renderCustomers();
  showToast('Customer deleted.');
});

// Button wiring
addBtn.addEventListener('click', () => openCustomerModal());
closeModalBtn.addEventListener('click', closeCustomerModal);
cancelFormBtn.addEventListener('click', closeCustomerModal);
closeConfirmBtn.addEventListener('click', closeConfirm);
cancelConfirmBtn.addEventListener('click', closeConfirm);

// Grid event 
grid.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    const c = store.customers.find((x) => x.id === editBtn.dataset.edit);
    if (c) openCustomerModal(c);
    return;
  }
  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    const c = store.customers.find((x) => x.id === delBtn.dataset.delete);
    if (c) openConfirm(c);
    return;
  }
});

// Search
searchInput.addEventListener('input', (e) => {
  query = e.target.value;
  renderCustomers();
});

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
  renderCustomers();
});