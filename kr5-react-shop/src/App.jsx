import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ShopProvider } from './context/ShopContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import OrderPage from './pages/OrderPage';
import NotFoundPage from './pages/NotFoundPage';

function AppShell() {
  return <><a className="skip-link" href="#main-content">Перейти к содержимому</a><Header /><div id="main-content"><Routes><Route path="/" element={<HomePage />} /><Route path="/catalog" element={<CatalogPage />} /><Route path="/catalog/:productId" element={<ProductPage />} /><Route path="/cart" element={<CartPage />} /><Route path="/order" element={<OrderPage />} /><Route path="*" element={<NotFoundPage />} /></Routes></div><Footer /></>;
}

export default function App() {
  return <BrowserRouter><ShopProvider><AppShell /></ShopProvider></BrowserRouter>;
}
