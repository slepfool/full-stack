'use strict';

// ui.js — общие элементы интерфейса: мобильное меню, панель фильтров, тёмная тема.

// Кнопка раскрывает/скрывает панель (aria-expanded + класс is-open). Esc закрывает панель.
function setupToggle(button, panel, labels) {
  if (!button || !panel) return null;

  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    if (labels) button.textContent = open ? labels.close : labels.open;
  };

  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });

  return setOpen;
}

function initMobileMenu() {
  const button = document.querySelector('.site-header__toggle');
  const nav = document.querySelector('#site-nav');
  const setOpen = setupToggle(button, nav);

  if (nav && setOpen) {
    // клик по ссылке закрывает меню
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
  }
}

function initFiltersToggle() {
  setupToggle(
    document.querySelector('.filters__toggle'),
    document.querySelector('#filters-panel'),
    { open: 'Показать фильтры', close: 'Скрыть фильтры' }
  );
}

// Тёмная тема: атрибут data-theme на <html>, выбор сохраняется в localStorage.
// Начальное значение выставляет маленький скрипт в <head> (чтобы не было «мигания»).
function initTheme() {
  const button = document.querySelector('#theme-toggle');
  if (!button) return;

  const root = document.documentElement;
  const icon = button.querySelector('.theme-toggle__icon');

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  };

  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');

  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch (error) {
      // выбор просто не сохранится
    }
  });
}
