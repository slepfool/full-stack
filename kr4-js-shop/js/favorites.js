'use strict';

// favorites.js — «Избранное». В localStorage хранится массив id товаров.

function getFavorites() {
  const stored = loadJSON(STORAGE_KEYS.favorites, []);
  if (!Array.isArray(stored)) return [];
  // оставляем только существующие товары (данные в localStorage могли быть испорчены)
  return stored.filter((id) => Number.isInteger(id) && getProductById(id));
}

function isFavorite(id) {
  return getFavorites().includes(Number(id));
}

// Переключает товар в избранном, возвращает true, если теперь он в избранном
function toggleFavorite(id) {
  const favorites = getFavorites();
  const productId = Number(id);
  const index = favorites.indexOf(productId);

  if (index === -1) {
    favorites.push(productId);
  } else {
    favorites.splice(index, 1);
  }
  saveJSON(STORAGE_KEYS.favorites, favorites);
  return index === -1;
}

// Кнопка-сердечко. withLabel = true — с текстом (страница товара)
function createFavoriteButton(product, className, withLabel = false) {
  const button = createEl('button', className);
  button.type = 'button';
  button.dataset.action = 'favorite';
  button.dataset.id = product.id;

  button.append(createEl('span', 'fav-icon'));
  if (withLabel) {
    button.append(createEl('span', 'fav-label'));
  }
  updateFavoriteButton(button, product, isFavorite(product.id));
  return button;
}

// Обновляет внешний вид и доступные подписи кнопки
function updateFavoriteButton(button, product, active) {
  button.setAttribute('aria-pressed', String(active));

  const icon = button.querySelector('.fav-icon');
  if (icon) {
    icon.textContent = active ? '♥' : '♡';
    icon.setAttribute('aria-hidden', 'true');
  }

  const label = button.querySelector('.fav-label');
  if (label) {
    label.textContent = active ? 'В избранном' : 'В избранное';
  } else {
    // кнопка только с иконкой: доступное имя задаём через aria-label
    button.setAttribute(
      'aria-label',
      (active ? 'Убрать из избранного: ' : 'Добавить в избранное: ') + product.title
    );
  }
}
