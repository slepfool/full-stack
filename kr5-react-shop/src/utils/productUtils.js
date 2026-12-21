export const formatPrice = (value) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);

export function getImageUrl(image, size = 640, extension = 'webp') {
  return `/images/${image}-${size}.${extension}`;
}

export function getCategoryLabel(categories, id) {
  return categories.find((category) => category.id === id)?.label ?? 'Другое';
}
