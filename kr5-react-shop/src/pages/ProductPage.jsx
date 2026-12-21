import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../api/productsApi';
import { useShop } from '../context/ShopContext';
import ProductList from '../components/ProductList';
import LoadingState from '../components/LoadingState';
import { formatPrice, getImageUrl, getCategoryLabel } from '../utils/productUtils';
import { categories } from '../data';

export default function ProductPage() {
  const { productId } = useParams();
  const { addToCart, favorites, toggleFavorite, products } = useShop();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setProduct(null);
    getProductById(productId).then((value) => { if (active) setProduct(value); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : 'Ошибка загрузки товара.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [productId]);

  if (loading) return <main className="container page-content"><LoadingState /></main>;
  if (error) return <main className="container page-content"><LoadingState error={error} onRetry={() => window.location.reload()} /></main>;
  if (!product) return <main className="container page-content"><div className="state-panel"><span className="eyebrow">ОШИБКА 404</span><h1>Товар не найден</h1><p>В каталоге нет товара с таким номером. Возможно, ссылка устарела.</p><Link className="button" to="/catalog">Вернуться в каталог</Link></div></main>;

  const favorite = favorites.includes(product.id);
  const similar = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);
  return <main className="container page-content">
    <div className="breadcrumbs"><Link to="/">Главная</Link><span>/</span><Link to="/catalog">Каталог</Link><span>/</span><span>{product.title}</span></div>
    <section className="product-detail">
      <div className="detail-gallery"><img src={getImageUrl(product.image, 960)} srcSet={`${getImageUrl(product.image, 480)} 480w, ${getImageUrl(product.image, 640)} 640w, ${getImageUrl(product.image, 960)} 960w`} sizes="(max-width: 760px) 100vw, 50vw" alt={product.title} /></div>
      <div className="detail-info"><span className="eyebrow">{getCategoryLabel(categories, product.category)}</span><h1>{product.title}</h1><div className="detail-rating"><span aria-hidden="true">★</span> {product.rating.toFixed(1)} / 5 <span className={product.isAvailable ? 'availability' : 'availability availability--out'}>{product.isAvailable ? 'В наличии' : 'Нет в наличии'}</span></div><p className="detail-price">{formatPrice(product.price)} {product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</p><p className="detail-description">{product.description}</p><div className="detail-actions"><button className="button" type="button" disabled={!product.isAvailable} onClick={() => addToCart(product.id)}>Добавить в корзину</button><button className={`button button--ghost${favorite ? ' is-favorite' : ''}`} type="button" onClick={() => toggleFavorite(product.id)}>{favorite ? '♥ В избранном' : '♡ В избранное'}</button><Link className="button button--light-outline" to={`/order?product=${product.id}`}>Оформить заявку</Link></div><div className="specification"><h2>Характеристики</h2><dl>{Object.entries(product.specs ?? {}).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></div></div>
    </section>
    <section className="section"><div className="section-heading"><div><span className="eyebrow">ЕЩЁ ИЗ КАТЕГОРИИ</span><h2>Похожие товары</h2></div><Link to={`/catalog?category=${product.category}`}>Все в категории →</Link></div><ProductList products={similar} emptyTitle="Похожих товаров пока нет" /></section>
  </main>;
}
