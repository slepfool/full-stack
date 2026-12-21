import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import ProductList from '../components/ProductList';
import { categories } from '../data';
import { getCategoryLabel } from '../utils/productUtils';

export default function HomePage() {
  const { products, loading, loadError, reloadProducts } = useShop();
  const popular = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  return (
    <>
      <section className="hero-section"><div className="container hero-content"><div><span className="eyebrow">ТЕХНИКА ДЛЯ ТВОИХ ИДЕЙ</span><h1>Технологии, которые делают жизнь проще</h1><p>Подбирай электронику для работы, учёбы и отдыха. Всё нужное — в одном магазине.</p><div className="hero-actions"><Link className="button button--light" to="/catalog">Перейти в каталог</Link><Link className="hero-secondary" to="/order">Оставить заявку →</Link></div></div><img src="/images/hero-960.webp" srcSet="/images/hero-640.webp 640w, /images/hero-960.webp 960w, /images/hero-1280.webp 1280w" sizes="(max-width: 760px) 90vw, 48vw" alt="Подборка современной электроники" /></div></section>
      <section className="container benefits"><div><strong>✓</strong><span>Проверенные товары</span></div><div><strong>↗</strong><span>Помощь с выбором</span></div><div><strong>▣</strong><span>Удобная заявка</span></div><div><strong>⌂</strong><span>Доставка по адресу</span></div></section>
      <section className="container section"><div className="section-heading"><div><span className="eyebrow">ВЫБИРАЙ ПО ИНТЕРЕСАМ</span><h2>Категории товаров</h2></div><Link to="/catalog">Весь каталог →</Link></div><div className="category-grid">{categories.map((category, index) => <Link className="category-tile" to={`/catalog?category=${category.id}`} key={category.id}><span className="category-number">0{index + 1}</span><strong>{category.label}</strong><span>Смотреть товары →</span></Link>)}</div></section>
      <section className="section section-muted"><div className="container"><div className="section-heading"><div><span className="eyebrow">ПОПУЛЯРНЫЕ МОДЕЛИ</span><h2>Выбор покупателей</h2></div><Link to="/catalog">Все товары →</Link></div>{loading ? <p>Загружаем подборку…</p> : loadError ? <p className="inline-error">{loadError} <button className="text-button" onClick={reloadProducts}>Повторить</button></p> : <ProductList products={popular} />}</div></section>
      <section className="container section about-strip"><div><span className="eyebrow">ЭЛЕКТРОМИР</span><h2>Помогаем выбрать технику без лишней сложности</h2><p>В каталоге собраны ноутбуки, смартфоны, планшеты, дисплеи и аксессуары. Открой карточку, сравни характеристики и добавь подходящий товар в корзину.</p><Link className="button" to="/catalog">Подобрать технику</Link></div><div className="about-stat"><strong>11</strong><span>товаров в учебном каталоге</span><strong>5</strong><span>категорий электроники</span></div></section>
    </>
  );
}
