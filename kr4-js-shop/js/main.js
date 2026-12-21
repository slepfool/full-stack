'use strict';

// main.js — общая инициализация. Файл подключается на всех страницах,
// а какая именно страница открыта, определяется по атрибуту <body data-page="...">.
// Каждая init-функция сама проверяет, есть ли нужные ей элементы, поэтому ошибок на «чужих» страницах нет.

document.addEventListener('DOMContentLoaded', () => {
  // общее для всех страниц
  initTheme();
  initMobileMenu();
  initFiltersToggle();
  updateCartBadge();
  initModals();
  initForms();

  // специфичное для страницы
  switch (document.body.dataset.page) {
    case 'index':
      initIndexPage();
      break;
    case 'catalog':
      initCatalogPage();
      break;
    case 'product':
      initProductPage();
      break;
    case 'cart':
      initCartPage();
      break;
    case 'order':
      initOrderPage();
      break;
    default:
      break;
  }
});

// Корзина изменилась в другой вкладке — обновляем счётчик и страницы, которые её показывают
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEYS.cart && event.key !== STORAGE_KEYS.promo) return;
  updateCartBadge();
  if (document.body.dataset.page === 'cart') renderCartPage();
  if (document.body.dataset.page === 'order') {
    populateProductSelect();
    renderOrderSummary();
  }
});
