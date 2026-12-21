// API-слой отделяет источник данных от React-компонентов.
// Сейчас используется JSON-файл в public; позднее URL можно заменить на backend API.
const PRODUCTS_URL = '/products.json';

async function requestProducts() {
  const response = await fetch(PRODUCTS_URL, {
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) {
    throw new Error(`Не удалось загрузить каталог (HTTP ${response.status}).`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Файл каталога имеет неверный формат.');
  }
  return data;
}

export async function getProducts() {
  return requestProducts();
}

export async function getProductById(productId) {
  const products = await requestProducts();
  return products.find((product) => String(product.id) === String(productId)) ?? null;
}
