'use strict';

// cart.js — корзина: массив {id, qty} в localStorage, расчёт суммы через reduce, промокоды.

const MAX_QTY = 10;

// Промокоды. Для поиска используем Object.hasOwn, чтобы ввод вроде «constructor» не сработал
const PROMO_CODES = {
  ELECTRO10: { rate: 0.1, label: 'скидка 10%' },
  STUDENT5: { rate: 0.05, label: 'скидка 5%' }
};

function findPromo(code) {
  return Object.hasOwn(PROMO_CODES, code) ? PROMO_CODES[code] : null;
}

// ---------- Состояние ----------

// Читаем корзину и проверяем каждую запись: данные из localStorage нельзя считать надёжными
function getCart() {
  const stored = loadJSON(STORAGE_KEYS.cart, []);
  if (!Array.isArray(stored)) return [];

  return stored
    .filter((item) => item && Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0)
    .filter((item) => {
      const product = getProductById(item.id);
      return product && product.isAvailable;
    })
    .map((item) => ({ id: item.id, qty: Math.min(item.qty, MAX_QTY) }));
}

function saveCart(cart) {
  saveJSON(STORAGE_KEYS.cart, cart);
  updateCartBadge();
}

// Возвращает true, если товар добавлен
function addToCart(id) {
  const product = getProductById(id);
  if (!product || !product.isAvailable) return false;

  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    if (existing.qty >= MAX_QTY) return false;
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, qty: 1 });
  }
  saveCart(cart);
  return true;
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find((entry) => entry.id === Number(id));
  if (!item) return;

  item.qty = Math.min(MAX_QTY, item.qty + delta);
  // количество 0 и меньше — товар удаляется
  saveCart(cart.filter((entry) => entry.qty > 0));
}

function removeFromCart(id) {
  saveCart(getCart().filter((item) => item.id !== Number(id)));
}

function clearCart() {
  saveCart([]);
  removeStored(STORAGE_KEYS.promo);
}

// Товары корзины вместе с данными из каталога: [{ product, qty }]
function getCartItems() {
  return getCart().map((item) => ({ product: getProductById(item.id), qty: item.qty }));
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function getPromo() {
  const code = loadJSON(STORAGE_KEYS.promo, '');
  return typeof code === 'string' && findPromo(code) ? code : '';
}

// ---------- Расчёты (reduce) ----------

function calcTotals(items, promoCode) {
  const count = items.reduce((sum, { qty }) => sum + qty, 0);
  const subtotal = items.reduce((sum, { product, qty }) => sum + product.price * qty, 0);
  const promo = promoCode ? findPromo(promoCode) : null;
  const discount = promo ? Math.round(subtotal * promo.rate) : 0;
  return { count, subtotal, discount, total: subtotal - discount };
}

// ---------- Счётчик в шапке ----------

function updateCartBadge() {
  const badge = document.querySelector('#cart-count');
  const link = document.querySelector('#cart-link');
  if (!badge) return;

  const count = getCartCount();
  badge.textContent = String(count);
  badge.hidden = count === 0;
  if (link) {
    link.setAttribute('aria-label', `Корзина, товаров: ${count}`);
  }
}

// ---------- Страница корзины ----------

function createCartItem(product, qty) {
  const item = createEl('li', 'cart-item');
  item.dataset.id = product.id;

  item.append(buildPicture(product, '88px', 'cart-item__image'));

  const info = createEl('div', 'cart-item__info');
  const title = createEl('h2', 'cart-item__title');
  const link = createEl('a', '', product.title);
  link.href = `product.html?id=${product.id}`;
  title.append(link);
  info.append(title, createEl('p', 'cart-item__price', `${formatPrice(product.price)} за шт.`));

  const controls = createEl('div', 'cart-item__controls');

  const quantity = createEl('div', 'qty');
  quantity.setAttribute('role', 'group');
  quantity.setAttribute('aria-label', `Количество: ${product.title}`);

  const minus = createEl('button', 'qty__button', '−');
  minus.type = 'button';
  minus.dataset.action = 'dec';
  minus.dataset.id = product.id;
  minus.setAttribute('aria-label', `Уменьшить количество: ${product.title}`);

  const value = createEl('span', 'qty__value', String(qty));

  const plus = createEl('button', 'qty__button', '+');
  plus.type = 'button';
  plus.dataset.action = 'inc';
  plus.dataset.id = product.id;
  plus.disabled = qty >= MAX_QTY;
  plus.setAttribute('aria-label', `Увеличить количество: ${product.title}`);

  quantity.append(minus, value, plus);

  const total = createEl('p', 'cart-item__total', formatPrice(product.price * qty));

  const remove = createEl('button', 'cart-item__remove', 'Удалить');
  remove.type = 'button';
  remove.dataset.action = 'remove';
  remove.dataset.id = product.id;
  remove.setAttribute('aria-label', `Удалить из корзины: ${product.title}`);

  controls.append(quantity, total, remove);
  item.append(info, controls);
  return item;
}

function renderCartSummary(items) {
  const promoCode = getPromo();
  const totals = calcTotals(items, promoCode);

  document.querySelector('#summary-count').textContent = String(totals.count);
  document.querySelector('#summary-subtotal').textContent = formatPrice(totals.subtotal);
  document.querySelector('#summary-total').textContent = formatPrice(totals.total);

  const discountRow = document.querySelector('#summary-discount-row');
  discountRow.hidden = totals.discount === 0;
  document.querySelector('#summary-discount-label').textContent = promoCode
    ? `Скидка (${promoCode})`
    : 'Скидка';
  document.querySelector('#summary-discount').textContent = `−${formatPrice(totals.discount)}`;

  const promoInput = document.querySelector('#promo-input');
  const promoRemove = document.querySelector('#promo-remove');
  if (promoInput && document.activeElement !== promoInput) {
    promoInput.value = promoCode;
  }
  if (promoRemove) promoRemove.hidden = !promoCode;
}

function renderCartPage() {
  const list = document.querySelector('#cart-list');
  const layout = document.querySelector('#cart-layout');
  const empty = document.querySelector('#cart-empty');
  if (!list || !layout || !empty) return;

  const items = getCartItems();
  list.replaceChildren();

  if (items.length === 0) {
    layout.hidden = true;
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  layout.hidden = false;
  items.forEach(({ product, qty }) => list.append(createCartItem(product, qty)));
  renderCartSummary(items);
}

function setPromoMessage(text, type) {
  const message = document.querySelector('#promo-message');
  if (!message) return;
  message.textContent = text;
  message.classList.remove('promo-message--success', 'promo-message--error');
  if (type) message.classList.add(`promo-message--${type}`);
}

function applyPromo(rawCode) {
  const code = rawCode.trim().toUpperCase();

  if (code === '') {
    setPromoMessage('Введите промокод.', 'error');
    return;
  }
  const promo = findPromo(code);
  if (!promo) {
    setPromoMessage('Такой промокод не найден.', 'error');
    return;
  }
  saveJSON(STORAGE_KEYS.promo, code);
  setPromoMessage(`Промокод ${code} применён: ${promo.label}.`, 'success');
  renderCartPage();
}

function initCartPage() {
  const list = document.querySelector('#cart-list');
  if (!list) return;

  // Делегирование событий: один обработчик на весь список вместо трёх на каждую строку
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    const product = getProductById(id);

    if (action === 'inc') changeQty(id, 1);
    if (action === 'dec') changeQty(id, -1);
    if (action === 'remove') {
      removeFromCart(id);
      if (product) showToast(`«${product.title}» удалён из корзины`, 'info');
    }
    renderCartPage();

    // После перерисовки возвращаем фокус на ту же кнопку (если она ещё есть)
    const sameButton = list.querySelector(`[data-action="${action}"][data-id="${id}"]`);
    if (sameButton && !sameButton.disabled) {
      sameButton.focus();
    } else {
      const heading = document.querySelector('#cart-title');
      if (heading) heading.focus();
    }
  });

  const promoForm = document.querySelector('#promo-form');
  if (promoForm) {
    promoForm.addEventListener('submit', (event) => {
      event.preventDefault();
      applyPromo(document.querySelector('#promo-input').value);
    });
  }

  const promoRemove = document.querySelector('#promo-remove');
  if (promoRemove) {
    promoRemove.addEventListener('click', () => {
      removeStored(STORAGE_KEYS.promo);
      setPromoMessage('Промокод удалён.', '');
      renderCartPage();
    });
  }

  const clearButton = document.querySelector('#cart-clear');
  if (clearButton) {
    clearButton.addEventListener('click', () => {
      clearCart();
      renderCartPage();
      setPromoMessage('', '');
      showToast('Корзина очищена', 'info');
      const heading = document.querySelector('#cart-title');
      if (heading) heading.focus();
    });
  }

  renderCartPage();
  // Если промокод уже сохранён, сообщаем об этом
  const savedPromo = getPromo();
  if (savedPromo) {
    setPromoMessage(`Промокод ${savedPromo} применён: ${findPromo(savedPromo).label}.`, 'success');
  }
}
