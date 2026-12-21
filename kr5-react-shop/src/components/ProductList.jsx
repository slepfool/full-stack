import ProductCard from './ProductCard';
export default function ProductList({ products, emptyTitle = 'Ничего не найдено', emptyText = 'Измените параметры поиска или фильтры.' }) {
  if (!products.length) return <div className="empty-state"><span className="empty-icon" aria-hidden="true">⌕</span><h2>{emptyTitle}</h2><p>{emptyText}</p></div>;
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
