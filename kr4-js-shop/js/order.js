'use strict';

// order.js — страница заявки: список товаров в <select> и сводка корзины.

function populateProductSelect() {
  const select = document.querySelector('#order-product');
  if (!select) return;

  const params = new URLSearchParams(window.location.search);
  const presetId = params.get('product');
  const cartItems = getCartItems();

  select.replaceChildren();

  const placeholder = createEl('option', '', '— Выберите товар —');
  placeholder.value = '';
  select.append(placeholder);

  if (cartItems.length > 0) {
    const totals = calcTotals(cartItems, getPromo());
    const cartOption = createEl(
      'option',
      '',
      `Товары из корзины (${totals.count} шт., ${formatPrice(totals.total)})`
    );
    cartOption.value = 'cart';
    select.append(cartOption);
  }

  products.forEach((product) => {
    const option = createEl('option', '', product.isAvailable ? product.title : `${product.title} (нет в наличии)`);
    option.value = String(product.id);
    option.disabled = !product.isAvailable;
    select.append(option);
  });

  // по умолчанию: товар из ссылки ?product=, иначе корзина (если не пуста)
  if (presetId && getProductById(presetId) && getProductById(presetId).isAvailable) {
    select.value = presetId;
  } else if (cartItems.length > 0) {
    select.value = 'cart';
  }
}

function renderOrderSummary() {
  const box = document.querySelector('#order-summary');
  if (!box) return;
  box.replaceChildren();

  const items = getCartItems();
  if (items.length === 0) {
    box.append(createEl('p', '', 'Корзина пуста. Выберите товар в списке или добавьте товары в корзину.'));
    const link = createEl('a', 'button button--outline button--small', 'Перейти в каталог');
    link.href = 'catalog.html';
    box.append(link);
    return;
  }

  const list = createEl('ul', 'order-summary__list');
  items.forEach(({ product, qty }) => {
    list.append(createEl('li', '', `${product.title} × ${qty} — ${formatPrice(product.price * qty)}`));
  });
  box.append(list);

  const promoCode = getPromo();
  const totals = calcTotals(items, promoCode);
  if (totals.discount > 0) {
    box.append(createEl('p', 'order-summary__line', `Промокод ${promoCode}: −${formatPrice(totals.discount)}`));
  }
  box.append(createEl('p', 'order-summary__total', `К оплате: ${formatPrice(totals.total)}`));

  const link = createEl('a', 'button button--outline button--small', 'Изменить корзину');
  link.href = 'cart.html';
  box.append(link);
}

function initOrderPage() {
  const form = document.querySelector('#order-form');
  if (!form) return;

  populateProductSelect();
  renderOrderSummary();

  // после успешной отправки корзина очищается, если заказ оформлялся из неё
  form.addEventListener('formsuccess', (event) => {
    if (event.detail.values.product === 'cart') {
      clearCart();
    }
    populateProductSelect();
    renderOrderSummary();
  });
}
