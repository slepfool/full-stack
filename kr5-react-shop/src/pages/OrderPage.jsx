import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FormField from '../components/FormField';
import { useShop } from '../context/ShopContext';
import { validateOrder } from '../utils/formValidation';
import { formatPrice } from '../utils/productUtils';

const initialValues = { name: '', email: '', phone: '', productId: '', comment: '', agree: false };
export default function OrderPage() {
  const { products, cartDetails, clearCart } = useShop();
  const [params] = useSearchParams();
  const [values, setValues] = useState(() => ({ ...initialValues, productId: params.get('product') || (cartDetails.items[0]?.id ? String(cartDetails.items[0].id) : '') }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const selectedProduct = useMemo(() => products.find((item) => String(item.id) === values.productId), [products, values.productId]);
  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setSubmitted(false);
  };
  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validateOrder(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const firstInvalid = Object.keys(nextErrors)[0];
      document.getElementById(firstInvalid)?.focus();
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
    // В учебном проекте имитируется подготовка заявки, данные не отправляются на сервер.
    if (values.productId === 'cart') clearCart();
  };
  return <main className="container page-content narrow-page"><div className="page-title-row"><div><span className="eyebrow">ПОКУПКА В ЭЛЕКТРОМИРЕ</span><h1>Оформление заявки</h1><p>Оставьте контактные данные — заявка будет подготовлена в демонстрационном режиме.</p></div></div>
    {submitted && <div className="form-success" role="status"><strong>Заявка успешно подготовлена!</strong><p>Спасибо, {values.name}. Это демонстрация: данные не отправлялись на сервер.</p></div>}
    <form className="order-form" onSubmit={submit} noValidate>
      <FormField id="name" label="Ваше имя" error={errors.name}><input id="name" name="name" value={values.name} onChange={update} autoComplete="name" placeholder="Марат" aria-invalid={Boolean(errors.name)} /></FormField>
      <FormField id="email" label="E-mail" error={errors.email}><input id="email" name="email" type="email" value={values.email} onChange={update} autoComplete="email" placeholder="name@example.com" aria-invalid={Boolean(errors.email)} /></FormField>
      <FormField id="phone" label="Телефон" error={errors.phone} hint="Можно указать номер с кодом страны."><input id="phone" name="phone" type="tel" value={values.phone} onChange={update} autoComplete="tel" placeholder="+7 (900) 000-00-00" aria-invalid={Boolean(errors.phone)} /></FormField>
      <FormField id="productId" label="Товар" error={errors.productId}><select id="productId" name="productId" value={values.productId} onChange={update} aria-invalid={Boolean(errors.productId)}><option value="">Выберите товар</option>{cartDetails.items.length > 0 && <option value="cart">Все товары из корзины ({cartDetails.count} шт., {formatPrice(cartDetails.total)})</option>}{products.map((product) => <option value={product.id} key={product.id} disabled={!product.isAvailable}>{product.title} — {formatPrice(product.price)}</option>)}</select></FormField>
      <FormField id="comment" label="Комментарий"><textarea id="comment" name="comment" rows="4" value={values.comment} onChange={update} placeholder="Удобное время для связи, пожелания…" /></FormField>
      <div className="checkbox-field"><input id="agree" name="agree" type="checkbox" checked={values.agree} onChange={update} aria-invalid={Boolean(errors.agree)} /><label htmlFor="agree">Согласен на обработку персональных данных</label>{errors.agree && <small className="field-error">{errors.agree}</small>}</div>
      <button className="button button--block" type="submit">Подготовить заявку</button>
      <p className="form-disclaimer">* Обязательные поля. Форма работает локально и не передаёт информацию внешним сервисам.</p>
      {selectedProduct && <p className="selected-product">Выбран товар: <strong>{selectedProduct.title}</strong></p>}
    </form>
    <p className="back-link"><Link to="/catalog">← Вернуться в каталог</Link></p>
  </main>;
}
