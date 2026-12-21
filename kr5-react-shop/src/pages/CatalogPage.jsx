import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import CatalogControls from '../components/CatalogControls';
import ProductList from '../components/ProductList';
import LoadingState from '../components/LoadingState';

const PAGE_SIZE = 6;
export default function CatalogPage() {
  const { products, loading, loadError, reloadProducts } = useShop();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(params.get('category') || 'all');
  const [sort, setSort] = useState('popular');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch = product.title.toLocaleLowerCase('ru').includes(search.trim().toLocaleLowerCase('ru'));
      const matchesCategory = category === 'all' || product.category === category;
      return matchesSearch && matchesCategory && (!onlyAvailable || product.isAvailable);
    });
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    if (sort === 'popular') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [products, search, category, sort, onlyAvailable]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const reset = () => { setSearch(''); setCategory('all'); setSort('popular'); setOnlyAvailable(false); setPage(1); setParams({}); };
  const changeCategory = (value) => { setCategory(value); setPage(1); setParams(value === 'all' ? {} : { category: value }); };

  return <main className="container page-content"><div className="page-title-row"><div><span className="eyebrow">МАГАЗИН ЭЛЕКТРОНИКИ</span><h1>Каталог товаров</h1><p>Найди нужную технику с помощью поиска и фильтров.</p></div><span className="catalog-total">{filtered.length} товаров</span></div>
    <CatalogControls search={search} setSearch={(value) => { setSearch(value); setPage(1); }} category={category} setCategory={changeCategory} sort={sort} setSort={(value) => { setSort(value); setPage(1); }} onlyAvailable={onlyAvailable} setOnlyAvailable={(value) => { setOnlyAvailable(value); setPage(1); }} onReset={reset} />
    {loading || loadError ? <LoadingState error={loadError} onRetry={reloadProducts} /> : <><div className="result-caption">Показано {visible.length} из {filtered.length} товаров</div><ProductList products={visible} />{filtered.length > PAGE_SIZE && <nav className="pagination" aria-label="Страницы каталога"><button className="button button--ghost" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>← Назад</button><span>Страница {page} из {pages}</span><button className="button button--ghost" disabled={page === pages} onClick={() => setPage((value) => value + 1)}>Вперёд →</button></nav>}</>}
  </main>;
}
