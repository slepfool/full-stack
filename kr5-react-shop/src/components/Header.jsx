import { NavLink } from 'react-router-dom';
import { useShop } from '../context/ShopContext';

export default function Header() {
  const { cartDetails, theme, toggleTheme } = useShop();
  const linkClass = ({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`;
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink className="brand" to="/" aria-label="ЭлектроМир — главная"><span>Электро</span>Мир<span className="brand-dot">.</span></NavLink>
        <nav className="main-nav" aria-label="Основная навигация">
          <NavLink className={linkClass} to="/" end>Главная</NavLink>
          <NavLink className={linkClass} to="/catalog">Каталог</NavLink>
          <NavLink className={linkClass} to="/order">Заявка</NavLink>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Переключить тему" aria-pressed={theme === 'dark'}>
            {theme === 'dark' ? '☀ Светлая' : '☾ Тёмная'}
          </button>
          <NavLink className="cart-link" to="/cart" aria-label={`Корзина, товаров: ${cartDetails.count}`}>
            <span aria-hidden="true">🛒</span> Корзина <span className="cart-badge">{cartDetails.count}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
