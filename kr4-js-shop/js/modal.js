'use strict';

// modal.js — модальные окна на нативном <dialog>:
//   #callback-modal — заказ звонка (открывается кнопками с data-modal-open="callback");
//   #product-modal  — быстрый просмотр товара (заполняется через DOM из массива products).
// Esc закрывает окно, фокус внутри окна «заперт», после закрытия возвращается на кнопку.

function initModals() {
  // Делегирование: открывающие кнопки могут появиться позже (например, на странице товара)
  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-modal-open]');
    if (opener) {
      const dialog = document.querySelector(`#${opener.dataset.modalOpen}-modal`);
      if (dialog) dialog.showModal();
      return;
    }

    const closer = event.target.closest('[data-modal-close]');
    if (closer) {
      const dialog = closer.closest('dialog');
      if (dialog) dialog.close();
    }
  });

  // Клик по затемнению (по самому <dialog>, а не по содержимому) закрывает окно
  document.querySelectorAll('dialog.modal').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  // «В корзину» внутри окна быстрого просмотра
  const productModal = document.querySelector('#product-modal');
  if (productModal) {
    productModal.addEventListener('click', handleProductAction);
  }
}

// Быстрый просмотр товара: содержимое строится из данных, без innerHTML
function openProductModal(product) {
  const dialog = document.querySelector('#product-modal');
  if (!dialog) return;

  const content = dialog.querySelector('.product-modal__content');
  content.replaceChildren();

  const layout = createEl('div', 'product-modal__layout');
  layout.append(buildPicture(product, '(max-width: 639px) 90vw, 340px', 'product-modal__image', false));

  const info = createEl('div', 'product-modal__info');

  const category = categories.find((entry) => entry.id === product.category);
  info.append(createEl('p', 'product-card__category', category ? category.label : ''));
  info.append(createEl('p', '', product.description));

  const specs = createEl('dl', 'product-modal__specs');
  Object.entries(product.specs).forEach(([name, value]) => {
    specs.append(createEl('dt', '', name), createEl('dd', '', value));
  });
  info.append(specs);

  const price = createEl('p', 'product-page__price', formatPrice(product.price));
  if (product.oldPrice) {
    price.append(' ', createEl('s', 'product-card__old-price', formatPrice(product.oldPrice)));
  }
  info.append(price);
  info.append(createEl(
    'p',
    product.isAvailable ? 'product-card__availability' : 'product-card__availability product-card__availability--out',
    product.isAvailable ? 'В наличии' : 'Нет в наличии'
  ));

  const actions = createEl('div', 'button-group');

  const addButton = createEl('button', 'button', 'В корзину');
  addButton.type = 'button';
  addButton.dataset.action = 'add-to-cart';
  addButton.dataset.id = product.id;
  addButton.disabled = !product.isAvailable;

  const moreLink = createEl('a', 'button button--outline', 'Страница товара');
  moreLink.href = `product.html?id=${product.id}`;

  actions.append(addButton, moreLink);
  info.append(actions);

  layout.append(info);
  content.append(layout);

  dialog.querySelector('#product-modal-title').textContent = product.title;
  dialog.showModal();
}
