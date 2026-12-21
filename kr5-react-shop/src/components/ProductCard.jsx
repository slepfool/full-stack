import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { BADGES } from '../data';
import { formatPrice, getImageUrl } from '../utils/productUtils';

export default function ProductCard({ product }) {
  const { addToCart, favorites, toggleFavorite } = useShop();
  const favorite = favorites.includes(product.id);
  return (
    <article className={`product-card${!product.isAvailable ? ' product-card--unavailable' : ''}`}>
      {product.badge && <span className={`product-badge product-badge--${product.badge}`}>{BADGES[product.badge]}</span>}
      <button className={`favorite-button${favorite ? ' is-active' : ''}`} type="button" onClick={() => toggleFavorite(product.id)} aria-pressed={favorite} aria-label={favorite ? `Убрать ${product.title} из избранного` : `Добавить ${product.title} в избранное`}>{favorite ? '♥' : '♡'}</button>
      <Link to={`/catalog/${product.id}`} className="product-image-link" aria-label={`Подробнее: ${product.title}`}>
        <img className="product-image" src={getImageUrl(product.image, 640)} srcSet={`${getImageUrl(product.image, 480)} 480w, ${getImageUrl(product.image, 640)} 640w, ${getImageUrl(product.image, 960)} 960w`} sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 280px" alt={product.title} loading="lazy" />
      </Link>
      <div className="product-card-body">
        <div className="product-rating"><span aria-hidden="true">★</span> {product.rating.toFixed(1)} <span className={product.isAvailable ? 'availability' : 'availability availability--out'}>{product.isAvailable ? 'В наличии' : 'Нет в наличии'}</span></div>
        <h3><Link to={`/catalog/${product.id}`}>{product.title}</Link></h3>
        <p className="product-description">{product.description}</p>
        <div className="product-card-bottom"><div className="price-block"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div>
          <button className="button button--small" type="button" disabled={!product.isAvailable} onClick={() => addToCart(product.id)}>{product.isAvailable ? 'В корзину' : 'Нет в наличии'}</button>
        </div>
      </div>
    </article>
  );
}
