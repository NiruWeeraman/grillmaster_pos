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

const productModal = $('#product-modal');
const productForm = $('#product-form');
const modalTitle = $('#product-modal-title');
const closeModalBtn = $('#close-modal');
const cancelFormBtn = $('#cancel-form');

const confirmModal = $('#confirm-modal');
const confirmTitle = $('#confirm-modal-title');
const confirmText = $('#confirm-text');
const closeConfirmBtn = $('#close-confirm');
const cancelConfirmBtn = $('#cancel-confirm');
const confirmActionBtn = $('#confirm-action');

// Render
const renderProducts = () => {
  const q = query.trim().toLowerCase();
  const products = store.products.filter((p) =>
    !q || [p.name, p.description, p.category].join(' ').toLowerCase().includes(q)
  );

  if (!products.length) {
    grid.innerHTML = '';
    grid.hidden = true;
    emptyEl.hidden = false;

    if (store.products.length === 0) {
      emptyEl.innerHTML = `
        <div class="admin-empty">
          <div class="admin-empty-icon">${icon('box', 24)}</div>
          <h3 class="admin-empty-title">No products yet</h3>
          <p class="admin-empty-text">Add a product to start building your menu.</p>
        </div>`;
    } else {
      emptyEl.innerHTML = `
        <div class="admin-empty">
          <div class="admin-empty-icon">${icon('search', 24)}</div>
          <h3 class="admin-empty-title">No products found</h3>
          <p class="admin-empty-text">Try a different search term or category.</p>
        </div>`;
    }
    return;
  }

  emptyEl.hidden = true;
  grid.hidden = false;

  grid.innerHTML = products
    .map((p) => {
      const thumbSrc = p.image ? `${assetBase()}${p.image}` : '';
      const fallbackIcon = icon(categoryIcons[p.category] || 'burger', 32);
      const isTall = TALL_IMAGE_RE.test(p.image || '');

      const thumbHTML = thumbSrc
        ? `
          <div class="admin-thumb">
            ${isTall ? `<img src="${thumbSrc}" alt="" aria-hidden="true" loading="lazy" style="filter:blur(12px) brightness(0.45);transform:scale(1.25)" onerror="this.parentElement.innerHTML='<span>${fallbackIcon}</span>'">` : ''}
            <img src="${thumbSrc}" alt="${esc(p.name)}" loading="lazy" class="${isTall ? 'tall' : ''}" onerror="this.parentElement.innerHTML='<span>${fallbackIcon}</span>'">
          </div>`
        : `<div class="admin-thumb"><span>${fallbackIcon}</span></div>`;

      return `
        <article class="admin-card">
          <div class="admin-card-head">
            ${thumbHTML}
            <div style="min-width:0;flex:1">
              <h2 class="admin-card-title">${esc(p.name)}</h2>
              <p class="admin-card-sub">${esc(p.category)} · ${money(p.price)}</p>
              <span class="badge ${p.available ? '' : 'warm'}">${p.available ? 'Available' : 'Unavailable'}</span>
            </div>
          </div>
          ${p.description ? `<p class="admin-card-desc">${esc(p.description)}</p>` : ''}
          <div class="admin-card-actions">
            <button type="button" class="btn btn-secondary" data-edit="${p.id}">
              ${icon('edit', 16)}Edit
            </button>
            <button type="button" class="btn btn-secondary icon-btn" data-delete="${p.id}" aria-label="Delete ${esc(p.name)}">
              ${icon('bin', 17)}
            </button>
          </div>
        </article>`;
    })
    .join('');
};

// Modal: open for add / edit 
const openProductModal = (product = null) => {
  editingId = product ? product.id : null;
  modalTitle.textContent = product ? 'Edit product' : 'Add product';

  productForm.reset();
  if (product) {
    productForm.elements.name.value = product.name || '';
    productForm.elements.category.value = product.category || 'Burgers';
    productForm.elements.price.value = (product.price / 100).toFixed(2);
    productForm.elements.description.value = product.description || '';
    productForm.elements.image.value = product.image || '';
    productForm.elements.available.checked = Boolean(product.available);
  }

  productModal.showModal();
  productForm.elements.name.focus();
};

const closeProductModal = () => {
  productModal.close();
  editingId = null;
};

// Form submit
productForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = productForm.elements.name.value.trim();
  const category = productForm.elements.category.value;
  const price = Number(productForm.elements.price.value);
  const description = productForm.elements.description.value.trim();
  const image = productForm.elements.image.value.trim();
  const available = productForm.elements.available.checked;

  if (!name) {
    productForm.elements.name.setCustomValidity('Enter a name.');
    productForm.elements.name.reportValidity();
    return;
  }

  if (isNaN(price) || price < 0) {
    productForm.elements.price.setCustomValidity('Enter a valid price.');
    productForm.elements.price.reportValidity();
    return;
  }

  const data = { name, category, price, description, image, available };

  if (editingId) {
    updateProduct(editingId, data);
    showToast('Product updated.');
  } else {
    addProduct(data);
    showToast('Product added.');
  }

  closeProductModal();
  renderProducts();
});

// Validation on input
productForm.elements.name.addEventListener('input', (e) => {
  e.currentTarget.setCustomValidity('');
});
productForm.elements.price.addEventListener('input', (e) => {
  e.currentTarget.setCustomValidity('');
});

// Delete flow
const openConfirm = (product) => {
  pendingDeleteId = product.id;
  confirmTitle.textContent = 'Delete product?';
  confirmText.textContent = `${product.name} will be removed from the menu and any open cart. Completed orders will not change.`;
  confirmActionBtn.textContent = 'Delete product';
  confirmModal.showModal();
};

const closeConfirm = () => {
  confirmModal.close();
  pendingDeleteId = null;
};

confirmActionBtn.addEventListener('click', () => {
  if (!pendingDeleteId) return;
  deleteProduct(pendingDeleteId);
  closeConfirm();
  renderProducts();
  showToast('Product deleted.');
});

// Button wiring
addBtn.addEventListener('click', () => openProductModal());
closeModalBtn.addEventListener('click', closeProductModal);
cancelFormBtn.addEventListener('click', closeProductModal);
closeConfirmBtn.addEventListener('click', closeConfirm);
cancelConfirmBtn.addEventListener('click', closeConfirm);

// Grid event 
grid.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    const p = store.products.find((x) => x.id === editBtn.dataset.edit);
    if (p) openProductModal(p);
    return;
  }
  const delBtn = e.target.closest('[data-delete]');
  if (delBtn) {
    const p = store.products.find((x) => x.id === delBtn.dataset.delete);
    if (p) openConfirm(p);
    return;
  }
});

// Search
searchInput.addEventListener('input', (e) => {
  query = e.target.value;
  renderProducts();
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
  renderProducts();
});