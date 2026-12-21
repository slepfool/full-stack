'use strict';

// catalog.js — карточки товаров, поиск, фильтрация, сортировка, пагинация, пустое состояние.

const PAGE_SIZE = 6;

// Состояние каталога: всё, что выбрал пользователь
const catalogState = {
  query: '',
  category: 'all',
  maxPrice: 0, // 0 — без ограничения
  onlyAvailable: false,
  onlyFavorites: false,
  sort: 'popular',
  page: 1
};

// ---------- Карточка товара ----------

// Создаёт <li> с карточкой. Весь текст вставляется через textContent
function createProductCard(product) {
  const item = createEl('li', 'product-grid__item');
  const card = createEl('article', 'product-card');
  card.dataset.id = product.id;

  if (product.oldPrice) card.classList.add('product-card--discount');
  if (!product.isAvailable) card.classList.add('product-card--unavailable');

  if (product.badge && BADGES[product.badge]) {
    card.append(
      createEl('span', `product-card__badge product-card__badge--${product.badge}`, BADGES[product.badge])
    );
  }

  card.append(createFavoriteButton(product, 'product-card__fav'));
  card.append(buildPicture(product, '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw', 'product-card__image'));

  const body = createEl('div', 'product-card__body');

  const category = categories.find((entry) => entry.id === product.category);
  body.append(createEl('p', 'product-card__category', category ? category.label : ''));

  const title = createEl('h3', 'product-card__title');
  const titleLink = createEl('a', '', product.title);
  titleLink.href = `product.html?id=${product.id}`;
  title.append(titleLink);
  body.append(title);

  const rating = createEl('p', 'product-card__rating');
  const star = createEl('span', 'product-card__rating-star', '★');
  star.setAttribute('aria-hidden', 'true');
  rating.append(star, ` Рейтинг ${formatRating(product.rating)} из 5`);
  body.append(rating);

  body.append(createEl('p', 'product-card__description', product.description));

  const availability = createEl(
    'p',
    product.isAvailable ? 'product-card__availability' : 'product-card__availability product-card__availability--out',
    product.isAvailable ? 'В наличии' : 'Нет в наличии'
  );
  body.append(availability);

  const price = createEl('p', 'product-card__price', formatPrice(product.price));
  if (product.oldPrice) {
    price.append(' ', createEl('s', 'product-card__old-price', formatPrice(product.oldPrice)));
  }
  body.append(price);

  const actions = createEl('div', 'product-card__actions');

  const addButton = createEl('button', 'button button--small', 'В корзину');
  addButton.type = 'button';
  addButton.dataset.action = 'add-to-cart';
  addButton.dataset.id = product.id;
  addButton.disabled = !product.isAvailable;
  addButton.setAttribute('aria-label', `Добавить в корзину: ${product.title}`);

  const detailsLink = createEl('a', 'button button--outline button--small', 'Подробнее');
  detailsLink.href = `product.html?id=${product.id}`;
  detailsLink.setAttribute('aria-label', `Подробнее: ${product.title}`);

  const quickButton = createEl('button', 'product-card__quick', 'Быстрый просмотр');
  quickButton.type = 'button';
  quickButton.dataset.action = 'quick-view';
  quickButton.dataset.id = product.id;
  quickButton.setAttribute('aria-label', `Быстрый просмотр: ${product.title}`);

  actions.append(addButton, detailsLink, quickButton);
  body.append(actions);

  card.append(body);
  item.append(card);
  return item;
}

// Один обработчик на контейнер (делегирование): работает и для карточек, созданных позже
function handleProductAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const product = getProductById(button.dataset.id);
  if (!product) return;

  switch (button.dataset.action) {
    case 'add-to-cart':
      if (addToCart(product.id)) {
        showToast(`«${product.title}» добавлен в корзину`, 'success');
      } else {
        showToast(`Нельзя добавить больше ${MAX_QTY} шт. одного товара`, 'error');
      }
      break;

    case 'favorite': {
      const active = toggleFavorite(product.id);
      updateFavoriteButton(button, product, active);
      showToast(active ? `«${product.title}» в избранном` : `«${product.title}» убран из избранного`, 'info');
      // если включён фильтр «Только избранное», список нужно обновить
      if (catalogState.onlyFavorites && document.querySelector('#product-grid')) {
        renderCatalog();
      }
      break;
    }

    case 'quick-view':
      openProductModal(product);
      break;

    default:
      break;
  }
}

function bindProductActions(container) {
  if (container) {
    container.addEventListener('click', handleProductAction);
  }
}

// ---------- Поиск, фильтрация, сортировка ----------

function sortProducts(list, mode) {
  // сортируем КОПИЮ, чтобы не менять исходный массив products
  const copy = [...list];

  switch (mode) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price);
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    default: // 'popular': по рейтингу, при равенстве — по id
      return copy.sort((a, b) => b.rating - a.rating || a.id - b.id);
  }
}

function getFilteredProducts() {
  const query = catalogState.query.trim().toLowerCase();
  const favorites = catalogState.onlyFavorites ? getFavorites() : [];

  const filtered = products.filter((product) => {
    if (query && !product.title.toLowerCase().includes(query)) return false;
    if (catalogState.category !== 'all' && product.category !== catalogState.category) return false;
    if (catalogState.maxPrice > 0 && product.price > catalogState.maxPrice) return false;
    if (catalogState.onlyAvailable && !product.isAvailable) return false;
    if (catalogState.onlyFavorites && !favorites.includes(product.id)) return false;
    return true;
  });

  return sortProducts(filtered, catalogState.sort);
}

// ---------- Отрисовка ----------

function renderCatalog(options = {}) {
  const grid = document.querySelector('#product-grid');
  if (!grid) return;

  const countElement = document.querySelector('#catalog-count');
  const emptyElement = document.querySelector('#catalog-empty');

  const filtered = getFilteredProducts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  catalogState.page = Math.min(Math.max(1, catalogState.page), totalPages);

  const start = (catalogState.page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  // очищаем контейнер и выводим карточки текущей страницы
  grid.replaceChildren();
  pageItems.forEach((product) => grid.append(createProductCard(product)));

  grid.hidden = filtered.length === 0;
  emptyElement.hidden = filtered.length > 0;
  if (filtered.length === 0) {
    renderEmptyState(emptyElement);
  }

  let countText = `Найдено товаров: ${filtered.length}`;
  if (totalPages > 1) {
    countText += ` · страница ${catalogState.page} из ${totalPages}`;
  }
  countElement.textContent = countText;

  renderPagination(totalPages);

  if (options.scroll) {
    const heading = document.querySelector('#products-title');
    if (heading) heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Расширенное пустое состояние: пояснение, советы, быстрые категории и кнопка сброса
function renderEmptyState(container) {
  container.replaceChildren();

  const icon = createEl('span', 'empty-state__icon', '🔍');
  icon.setAttribute('aria-hidden', 'true');

  const title = createEl('h3', 'empty-state__title', 'Ничего не найдено');

  const query = catalogState.query.trim();
  const reason = query
    ? `По запросу «${query}» с выбранными фильтрами товаров нет.`
    : 'С выбранными фильтрами товаров нет.';
  const text = createEl('p', 'empty-state__text', reason);

  const tips = createEl('p', 'empty-state__text', 'Проверьте написание, уберите часть фильтров или выберите категорию:');

  const chips = createEl('ul', 'chips');
  categories.forEach((category) => {
    const chipItem = createEl('li');
    const chip = createEl('button', 'chip', category.label);
    chip.type = 'button';
    chip.dataset.category = category.id;
    chipItem.append(chip);
    chips.append(chipItem);
  });

  const reset = createEl('button', 'button', 'Сбросить фильтры');
  reset.type = 'button';
  reset.dataset.action = 'reset';

  container.append(icon, title, text, tips, chips, reset);
}

function renderPagination(totalPages) {
  const nav = document.querySelector('#pagination');
  if (!nav) return;

  const list = nav.querySelector('.pagination__list');
  list.replaceChildren();
  nav.hidden = totalPages <= 1;
  if (totalPages <= 1) return;

  const addButton = (label, page, options = {}) => {
    const item = createEl('li');
    const button = createEl('button', 'pagination__button', label);
    button.type = 'button';
    button.dataset.page = page;
    if (options.disabled) button.disabled = true;
    if (options.current) button.setAttribute('aria-current', 'page');
    if (options.ariaLabel) button.setAttribute('aria-label', options.ariaLabel);
    item.append(button);
    list.append(item);
  };

  addButton('Назад', catalogState.page - 1, { disabled: catalogState.page === 1 });
  for (let page = 1; page <= totalPages; page += 1) {
    addButton(String(page), page, {
      current: page === catalogState.page,
      ariaLabel: `Страница ${page}`
    });
  }
  addButton('Вперёд', catalogState.page + 1, { disabled: catalogState.page === totalPages });
}

// Радио-кнопки категорий строятся из массива categories, поэтому значения всегда совпадают с данными
function renderCategoryFilters() {
  const container = document.querySelector('#category-filters');
  if (!container) return;

  const options = [{ id: 'all', label: 'Все категории' }, ...categories];
  options.forEach((option) => {
    const label = createEl('label', 'filters__option');
    const input = createEl('input');
    input.type = 'radio';
    input.name = 'category';
    input.value = option.id;

    const count = option.id === 'all'
      ? products.length
      : products.filter((product) => product.category === option.id).length;

    label.append(input, ` ${option.label} `, createEl('span', 'filters__count', `(${count})`));
    container.append(label);
  });
}

// Выставляет значения элементов управления по состоянию (после сброса или перехода по ссылке)
function syncControls() {
  document.querySelector('#search-input').value = catalogState.query;
  document.querySelector('#sort-select').value = catalogState.sort;
  document.querySelector('#price-select').value = String(catalogState.maxPrice);
  document.querySelector('#only-available').checked = catalogState.onlyAvailable;
  document.querySelector('#only-favorites').checked = catalogState.onlyFavorites;
  document.querySelectorAll('#category-filters input').forEach((input) => {
    input.checked = input.value === catalogState.category;
  });
}

function resetFilters() {
  catalogState.query = '';
  catalogState.category = 'all';
  catalogState.maxPrice = 0;
  catalogState.onlyAvailable = false;
  catalogState.onlyFavorites = false;
  catalogState.sort = 'popular';
  catalogState.page = 1;
  syncControls();
  renderCatalog();
}

// ---------- Инициализация страниц ----------

function initCatalogPage() {
  const grid = document.querySelector('#product-grid');
  if (!grid) return;

  // начальные значения из адреса: catalog.html?category=laptops&q=ноутбук
  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get('category');
  if (categoryParam && categories.some((category) => category.id === categoryParam)) {
    catalogState.category = categoryParam;
  }
  catalogState.query = (params.get('q') || '').slice(0, 60);

  renderCategoryFilters();
  syncControls();

  // поиск реагирует на ввод (input), остальные элементы — на изменение (change)
  document.querySelector('#search-input').addEventListener('input', (event) => {
    catalogState.query = event.target.value;
    catalogState.page = 1;
    renderCatalog();
  });

  document.querySelector('#sort-select').addEventListener('change', (event) => {
    catalogState.sort = event.target.value;
    catalogState.page = 1;
    renderCatalog();
  });

  document.querySelector('#price-select').addEventListener('change', (event) => {
    catalogState.maxPrice = Number(event.target.value);
    catalogState.page = 1;
    renderCatalog();
  });

  document.querySelector('#only-available').addEventListener('change', (event) => {
    catalogState.onlyAvailable = event.target.checked;
    catalogState.page = 1;
    renderCatalog();
  });

  document.querySelector('#only-favorites').addEventListener('change', (event) => {
    catalogState.onlyFavorites = event.target.checked;
    catalogState.page = 1;
    renderCatalog();
  });

  document.querySelector('#category-filters').addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      catalogState.category = event.target.value;
      catalogState.page = 1;
      renderCatalog();
    }
  });

  // Enter в поле поиска не должен перезагружать страницу
  document.querySelector('#filters-form').addEventListener('submit', (event) => event.preventDefault());
  document.querySelector('#filters-reset').addEventListener('click', resetFilters);

  // кнопки внутри пустого состояния: сброс и быстрый выбор категории
  document.querySelector('#catalog-empty').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-category]');
    if (chip) {
      catalogState.query = '';
      catalogState.category = chip.dataset.category;
      catalogState.page = 1;
      syncControls();
      renderCatalog();
      return;
    }
    if (event.target.closest('[data-action="reset"]')) {
      resetFilters();
      document.querySelector('#search-input').focus();
    }
  });

  document.querySelector('#pagination').addEventListener('click', (event) => {
    const button = event.target.closest('[data-page]');
    if (!button || button.disabled) return;
    catalogState.page = Number(button.dataset.page);
    renderCatalog({ scroll: true });
  });

  bindProductActions(grid);
  renderCatalog();
}

// Главная: три самых популярных товара
function initIndexPage() {
  const grid = document.querySelector('#popular-grid');
  if (!grid) return;

  sortProducts(products.filter((product) => product.isAvailable), 'popular')
    .slice(0, 3)
    .forEach((product) => grid.append(createProductCard(product)));

  bindProductActions(grid);
}
