// КР №3: минимальный JavaScript для доступных адаптивных элементов:
// 1) модальное окно <dialog>, 2) мобильное меню, 3) сворачиваемые фильтры каталога.
// Без JavaScript сайт остаётся рабочим: меню и фильтры показываются развёрнутыми (класс .js не ставится).

// --- Модальное окно ---
const dialog = document.querySelector('#quick-order-modal');
if (dialog) {
  document.querySelectorAll('[data-modal-open]').forEach((button) => {
    button.addEventListener('click', () => dialog.showModal());
  });
  document.querySelectorAll('[data-modal-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
  // Клик по затемнению закрывает окно; Esc закрывает его нативно, фокус возвращается на кнопку
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

// --- Универсальный переключатель: кнопка раскрывает/скрывает панель ---
function setupToggle(button, panel, labels) {
  if (!button || !panel) return;
  const set = (open) => {
    button.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    if (labels) button.firstChild.nodeValue = open ? labels.close : labels.open;
  };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  // Esc закрывает панель и возвращает фокус на кнопку
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      set(false);
      button.focus();
    }
  });
  return set;
}

// --- Мобильное меню ---
const navButton = document.querySelector('.site-header__toggle');
const nav = document.querySelector('#site-nav');
const setNav = setupToggle(navButton, nav);
if (nav && setNav) {
  // Клик по ссылке меню закрывает его (важно для якорных ссылок на той же странице)
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setNav(false);
  });
}

// --- Фильтры каталога ---
const filtersButton = document.querySelector('.filters__toggle');
const filtersPanel = document.querySelector('#filters-panel');
setupToggle(filtersButton, filtersPanel, { open: 'Показать фильтры', close: 'Скрыть фильтры' });
