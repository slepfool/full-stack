import { Link } from 'react-router-dom';
export default function NotFoundPage() {
  return <main className="container page-content"><div className="state-panel"><span className="error-code">404</span><h1>Страница не найдена</h1><p>Такого адреса нет. Возможно, страница была перемещена или ссылка указана неверно.</p><Link className="button" to="/">На главную</Link></div></main>;
}
