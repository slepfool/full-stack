import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { formatPrice, getImageUrl } from '../utils/productUtils';

export default function CartPage() {
  const { cartDetails, updateQuantity, removeFromCart, clearCart, promo, applyPromo, clearPromo } = useShop();
  const [promoInput, setPromoInput] = useState(promo);
  const [promoMessage, setPromoMessage] = useState('');
  const [promoError, setPromoError] = useState(false);
  const submitPromo = (event) => {
    event.preventDefault();
    if (applyPromo(promoInput)) { setPromoMessage(`Промокод ${promoInput.trim().toUpperCase()} применён.`); setPromoError(false); }
    else { setPromoMessage('Такого промокода нет. Попробуйте ELECTRO10 или STUDENT5.'); setPromoError(true); }
  };
  return <main className="container page-content"><div className="page-title-row"><div><span className="eyebrow">ВАШ ВЫБОР</span><h1>Корзина</h1><p>Проверьте товары и количество перед оформлением заявки.</p></div><span className="catalog-total">{cartDetails.count} шт.</span></div>
    {!cartDetails.items.length ? <div className="empty-state cart-empty"><span className="empty-icon" aria-hidden="true">🛒</span><h2>Корзина пока пуста</h2><p>Добавьте понравившиеся товары из каталога — здесь появится ваш заказ.</p><Link className="button" to="/catalog">Перейти в каталог</Link></div> : <div className="cart-layout"><section><ul className="cart-items">{cartDetails.items.map((item) => <li className="cart-item" key={item.id}><img src={getImageUrl(item.image, 480)} alt="" /><div className="cart-item-info"><Link to={`/catalog/${item.id}`}><strong>{item.title}</strong></Link><span>{formatPrice(item.price)} за шт.</span></div><div className="quantity-control"><button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Уменьшить количество ${item.title}`}>−</button><output aria-label="Количество">{item.quantity}</output><button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= 10} aria-label={`Увеличить количество ${item.title}`}>+</button></div><strong className="line-total">{formatPrice(item.lineTotal)}</strong><button className="remove-button" type="button" onClick={() => removeFromCart(item.id)} aria-label={`Удалить ${item.title}`}>Удалить</button></li>)}</ul><button className="text-button clear-cart" type="button" onClick={clearCart}>Очистить корзину</button></section>
      <aside className="cart-summary"><h2>Ваш заказ</h2><div className="summary-row"><span>Товары ({cartDetails.count})</span><strong>{formatPrice(cartDetails.subtotal)}</strong></div><div className="summary-row"><span>Скидка</span><strong className="discount-value">−{formatPrice(cartDetails.discount)}</strong></div><form className="promo-form" onSubmit={submitPromo}><label htmlFor="promo-code">Промокод</label><div><input id="promo-code" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="ELECTRO10" /><button className="button button--small" type="submit">Применить</button></div></form>{promoMessage && <p className={promoError ? 'promo-message promo-message--error' : 'promo-message'} role="status">{promoMessage}</p>}{promo && <button className="text-button" type="button" onClick={() => { clearPromo(); setPromoInput(''); setPromoMessage('Промокод удалён.'); }}>Удалить промокод</button>}<div className="summary-total"><span>Итого</span><strong>{formatPrice(cartDetails.total)}</strong></div><Link className="button button--block" to="/order">Оформить заявку</Link><p className="summary-note">Это учебный проект: заказ не отправляется на сервер.</p></aside></div>}
  </main>;
}
