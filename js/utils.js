// Currency
const LKR = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  currencyDisplay: 'code',
});
const money = (minorUnits) => LKR.format(minorUnits / 100).replace(/\.00$/, '');

// Order number
const orderNo = (n) => '#' + String(n).padStart(4, '0');

// Totals
const totals = (lines) => {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  return { subtotal, total: subtotal };
};

// Icons
const icons = {
  flame: 'M12 22c-4 0-7-2.8-7-6.7 0-2.7 1.5-4.7 3.2-6.2-.1 2.1 1 3.1 1 3.1C12.4 9.3 13 5.9 12 2c4.3 2.3 7 7.7 7 12.6 0 4.1-2.9 7.4-7 7.4Z M12 22c-1.7 0-3-1.2-3-2.9 0-1.4.9-2.8 3-4.4 2.1 1.6 3 3 3 4.4 0 1.7-1.3 2.9-3 2.9Z',
  pos: 'M3 4h18v12H3z M8 21h8 M12 16v5 M7 8h3m-3 4h6',
  box: 'm12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z M3 7.5l9 4.5 9-4.5 M12 12v9 M7.5 5.2l9 4.6',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.2a4 4 0 0 1 0 7.6',
  receipt: 'M5 3l2 1.5L9 3l3 1.5L15 3l2 1.5L19 3v18l-2-1.5-2 1.5-3-1.5L9 21l-2-1.5L5 21V3Z M9 9h6m-6 4h6m-6 4h3',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  burger: 'M3 9h18a9 6 0 0 0-18 0Z M3 13c2 0 2 2 4 2s3-2 5-2 3 2 5 2 2-2 4-2 M3 17h18v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1Z M10 6h.01 M14 6h.01',
  fries: 'm4 10 2 11h12l2-11-8 2-8-2Z M5 10 4 4l4-1 2 8 M10 11V2h4v9 M14 11l2-7h4l-1 6',
  drink: 'M5 8h14l-2 13H7L5 8Z M4 8h16 M12 8l2-5 4-1 M9 13h6',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z M14.5 14.5 20 20',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  bin: 'M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6m4-6v6',
  cart: 'M2 3h3l2.5 12h11L21 7H6 M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  bag: 'M5 8h14l2 13H3L5 8Z M8 9V6a4 4 0 1 1 8 0v3',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  chevron: 'm6 9 6 6 6-6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  calendar: 'M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16',
  close: 'm6 6 12 12M18 6 6 18',
  check: 'm4 12 5 5L20 6',
  edit: 'm15 5 4 4M4 20l4-1L21 6l-4-4L4 15v5Z',
};

const icon = (name, size = 20, className = '') =>
  `<svg aria-hidden="true" class="shrink-0 ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name] || ''}"/></svg>`;

// Product image with fallback
const TALL_IMAGE_RE = /^menu-(?:9|1[0-8])\.webp$/;
const assetBase = () => window.ASSET_BASE || './assets/images/menu/';

const productImageHTML = (product) => {
  const iconName = categoryIcons[product.category];
  const fallback = `<span role="img" aria-label="${esc(product.category)} image unavailable">${icon(iconName, 32)}</span>`;

  if (!product.image) {
    return `<div class="product-image">${fallback}</div>`;
  }

  const src = assetBase() + product.image;
  const tall = TALL_IMAGE_RE.test(product.image);
  const safeAlt = esc(product.name);
  const safeFallback = fallback.replace(/'/g, "\\'").replace(/"/g, '&quot;');
  const onerr = `onerror="this.closest('.product-image').innerHTML='${safeFallback}'"`;

  if (tall) {
    return `
      <div class="product-image">
        <img src="${src}" alt="" aria-hidden="true" loading="lazy" class="product-image-blur" ${onerr} />
        <img src="${src}" alt="${safeAlt}" loading="lazy" class="product-image-main tall" ${onerr} />
      </div>`;
  }

  return `
    <div class="product-image">
      <img src="${src}" alt="${safeAlt}" class="product-image-main" ${onerr} />
    </div>`;
};

// Toast
let toastTimer;
const showToast = (message, { belowBar = false } = {}) => {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = icon('check', 20) + '<span>' + esc(message) + '</span>';
  el.className = 'toast ' + (belowBar ? 'below-bar' : 'floating');
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
};

// Escape HTML
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Hydrate [data-icon] spans
const hydrateIcons = () => {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    if (el.dataset.hydrated) return;
    const size = Number(el.dataset.size) || 20;
    el.innerHTML = icon(el.dataset.icon, size);
    el.dataset.hydrated = '1';
    el.classList.add('inline-icon');
  });
};
document.addEventListener('DOMContentLoaded', hydrateIcons);