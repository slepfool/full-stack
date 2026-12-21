'use strict';

// utils.js — небольшие общие функции: форматирование, localStorage, toast, картинки.

// Ключи localStorage собраны в одном месте
const STORAGE_KEYS = {
  cart: 'electromir:cart',
  promo: 'electromir:promo',
  favorites: 'electromir:favorites',
  theme: 'electromir:theme'
};

// 79990 -> «79 990 ₽» (неразрывный пробел перед знаком рубля)
function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU').format(value) + '\u00a0₽';
}

// Создаёт элемент, добавляет классы через classList и текст через textContent.
// Текст ВСЕГДА вставляется как текст (не как HTML), поэтому это безопасно.
function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.classList.add(...className.split(' '));
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// Чтение из localStorage с защитой: приватный режим, повреждённый JSON и т. п.
function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // хранилище недоступно — приложение продолжает работать без сохранения
  }
}

function removeStored(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    // ничего не делаем
  }
}

function getProductById(id) {
  return products.find((product) => product.id === Number(id));
}

// Склонение: pluralize(2, 'товар', 'товара', 'товаров') -> «товара»
function pluralize(number, one, few, many) {
  const mod10 = number % 10;
  const mod100 = number % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

// Короткое уведомление в углу экрана (вместо alert)
function showToast(message, type = 'info') {
  const region = document.querySelector('#toast-region');
  if (!region) return;

  const toast = createEl('div', `toast toast--${type}`, message);
  region.append(toast);

  // Показываем не больше трёх уведомлений одновременно
  while (region.children.length > 3) {
    region.firstElementChild.remove();
  }
  window.setTimeout(() => toast.remove(), 3500);
}

// <picture> с WebP и JPG-запасным вариантом + srcset/sizes (адаптивные изображения из КР №3)
function buildPicture(product, sizes, className, lazy = true) {
  const widths = [480, 640, 960];

  const picture = document.createElement('picture');

  const source = document.createElement('source');
  source.type = 'image/webp';
  source.srcset = widths.map((w) => `images/${product.image}-${w}.webp ${w}w`).join(', ');
  source.sizes = sizes;

  const img = document.createElement('img');
  img.src = `images/${product.image}-640.jpg`;
  img.srcset = widths.map((w) => `images/${product.image}-${w}.jpg ${w}w`).join(', ');
  img.sizes = sizes;
  img.alt = product.title;
  img.width = 400;
  img.height = 240;
  if (lazy) img.loading = 'lazy';
  if (className) img.classList.add(className);

  picture.append(source, img);
  return picture;
}

// Звёздочка и рейтинг: 4.8 -> «4,8»
function formatRating(value) {
  return value.toFixed(1).replace('.', ',');
}
