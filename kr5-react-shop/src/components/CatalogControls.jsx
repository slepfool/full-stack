import { categories } from '../data';
export default function CatalogControls({ search, setSearch, category, setCategory, sort, setSort, onlyAvailable, setOnlyAvailable, onReset }) {
  return (
    <section className="catalog-controls" aria-label="Поиск и фильтры каталога">
      <label className="control control--search"><span>Поиск по названию</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Например, ноутбук" /></label>
      <label className="control"><span>Категория</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">Все категории</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
      <label className="control"><span>Сортировка</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="popular">Сначала популярные</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="title">По названию</option></select></label>
      <label className="availability-filter"><input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} /> Только в наличии</label>
      <button className="button button--ghost" type="button" onClick={onReset}>Сбросить</button>
    </section>
  );
}
