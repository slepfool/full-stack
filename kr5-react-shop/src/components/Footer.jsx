import { Link } from 'react-router-dom';
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><Link className="footer-brand" to="/">ЭлектроМир.</Link><p>Учебный интернет-магазин электроники. Каталог техники для учёбы, работы и дома.</p></div>
        <div><h3>Покупателям</h3><Link to="/catalog">Каталог</Link><Link to="/cart">Корзина</Link><Link to="/order">Оформить заявку</Link></div>
        <div><h3>Контакты</h3><a href="tel:+78005550123">8 (800) 555-01-23</a><a href="mailto:info@electromir.example">info@electromir.example</a><span>Ежедневно, 9:00–21:00</span></div>
      </div>
      <div className="container footer-bottom">© 2026 ЭлектроМир. Учебный проект, все данные вымышлены.</div>
    </footer>
  );
}
