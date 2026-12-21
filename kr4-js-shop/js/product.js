'use strict';

// product.js — страница товара: product.html?id=3. Данные берутся из массива products.

function renderProductNotFound(view) {
  document.title = 'Товар не найден — ЭлектроМир';
  document.querySelector('#product-title').textContent = 'Товар не найден';
  document.querySelector('#breadcrumb-current').textContent = 'Товар не найден';

  view.replaceChildren();
  const box = createEl('div', 'empty-state');
  const text = createEl('p', 'empty-state__text', 'Такого товара нет в каталоге. Возможно, ссылка устарела.');
  const link = createEl('a', 'button', 'Перейти в каталог');
  link.href = 'catalog.html';
  box.append(text, link);
  view.append(box);

  const details = document.querySelector('#product-details');
  if (details) details.hidden = true;
  const similar = document.querySelector('#similar-section');
  if (similar) similar.hidden = true;
}

function renderProductSpecs(product) {
  const wrapper = document.querySelector('#product-specs');
  if (!wrapper) return;
  wrapper.replaceChildren();

  const table = createEl('table', 'spec-table spec-table--cards');
  table.append(createEl('caption', 'spec-table__caption', `Характеристики: ${product.title}`));

  const head = createEl('thead', 'spec-table__head');
  const headRow = createEl('tr');
  [['Параметр'], ['Значение']].forEach(([label]) => {
    const th = createEl('th', 'spec-table__th', label);
    th.scope = 'col';
    headRow.append(th);
  });
  head.append(headRow);

  const body = createEl('tbody');
  Object.entries(product.specs).forEach(([name, value]) => {
    const row = createEl('tr', 'spec-table__row');
    const th = createEl('th', 'spec-table__th spec-table__th--row', name);
    th.scope = 'row';
    row.append(th, createEl('td', 'spec-table__td', value));
    body.append(row);
  });

  table.append(head, body);
  wrapper.append(table);
}

function renderSimilarProducts(product) {
  const grid = document.querySelector('#similar-grid');
  if (!grid) return;

  // сначала товары той же категории, затем самые популярные остальные
  const sameCategory = products.filter((item) => item.category === product.category && item.id !== product.id);
  const others = sortProducts(products.filter((item) => item.category !== product.category), 'popular');
  [...sameCategory, ...others].slice(0, 3).forEach((item) => grid.append(createProductCard(item)));

  bindProductActions(grid);
}

function initProductPage() {
  const view = document.querySelector('#product-view');
  if (!view) return;

  const params = new URLSearchParams(window.location.search);
  const rawId = params.has('id') ? params.get('id') : '1';
  const product = /^\d+$/.test(rawId) ? getProductById(rawId) : null;

  if (!product) {
    renderProductNotFound(view);
    return;
  }

  document.title = `${product.title} — ЭлектроМир`;
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#breadcrumb-current').textContent = product.title;

  view.replaceChildren();

  // --- левая колонка: изображение ---
  const gallery = createEl('section', 'product-page__gallery');
  gallery.setAttribute('aria-label', 'Фото товара');
  if (product.badge && BADGES[product.badge]) {
    gallery.append(createEl('span', `product-card__badge product-card__badge--${product.badge}`, BADGES[product.badge]));
  }
  gallery.append(buildPicture(product, '(max-width: 899px) 100vw, 50vw', 'product-page__image', false));

  // --- правая колонка: информация ---
  const info = createEl('section', 'product-page__info');
  info.setAttribute('aria-label', 'Информация о товаре');

  const category = categories.find((entry) => entry.id === product.category);
  info.append(createEl('p', 'product-card__category', category ? category.label : ''));

  const rating = createEl('p', 'product-card__rating');
  const star = createEl('span', 'product-card__rating-star', '★');
  star.setAttribute('aria-hidden', 'true');
  rating.append(star, ` Рейтинг ${formatRating(product.rating)} из 5`);
  info.append(rating);

  info.append(createEl(
    'p',
    product.isAvailable ? 'product-page__status' : 'product-page__status product-page__status--out',
    product.isAvailable ? 'В наличии' : 'Нет в наличии'
  ));

  const price = createEl('p', 'product-page__price', formatPrice(product.price));
  if (product.oldPrice) {
    price.append(' ', createEl('s', 'product-card__old-price', formatPrice(product.oldPrice)));
  }
  info.append(price);
  info.append(createEl('p', '', product.description));

  const actions = createEl('div', 'button-group');

  const addButton = createEl('button', 'button button--accent', product.isAvailable ? 'Добавить в корзину' : 'Нет в наличии');
  addButton.type = 'button';
  addButton.dataset.action = 'add-to-cart';
  addButton.dataset.id = product.id;
  addButton.disabled = !product.isAvailable;

  const orderLink = createEl('a', 'button', 'Оставить заявку');
  orderLink.href = `order.html?product=${product.id}`;

  const favorite = createFavoriteButton(product, 'button button--outline', true);

  actions.append(addButton, orderLink, favorite);
  info.append(actions);

  view.append(gallery, info);

  renderProductSpecs(product);
  renderSimilarProducts(product);
  bindProductActions(view);
}
