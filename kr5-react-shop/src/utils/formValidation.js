export function validateOrder(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.replace(/\D/g, '');

  if (name.length < 2) errors.name = 'Укажите имя (не менее двух символов).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Введите корректный e-mail.';
  if (phone.length < 10 || phone.length > 15) errors.phone = 'Введите корректный номер телефона.';
  if (!values.productId) errors.productId = 'Выберите товар.';
  if (!values.agree) errors.agree = 'Необходимо согласие на обработку данных.';

  return errors;
}
