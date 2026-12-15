// Доступное открытие и закрытие модального окна заказа звонка.
const dialog = document.querySelector('#quick-order-modal');
const openButtons = document.querySelectorAll('[data-modal-open]');
const closeButtons = document.querySelectorAll('[data-modal-close]');
let lastTrigger = null;

if (dialog) {
  openButtons.forEach((button) => {
    button.addEventListener('click', () => {
      lastTrigger = button;
      dialog.showModal();
    });
  });

  closeButtons.forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });

  // Нативный <dialog> закрывается клавишей Escape; возвращаем фокус к кнопке.
  dialog.addEventListener('close', () => {
    if (lastTrigger) lastTrigger.focus();
  });

  // Закрытие по нажатию на затемнённую область вокруг окна.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
