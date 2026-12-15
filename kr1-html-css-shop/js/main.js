// Минимальная логика: открытие и закрытие модального окна <dialog>
const dialog = document.querySelector('#quick-order-modal');
const openButtons = document.querySelectorAll('[data-modal-open]');
const closeButtons = document.querySelectorAll('[data-modal-close]');

if (dialog) {
  openButtons.forEach((button) => button.addEventListener('click', () => dialog.showModal()));
  closeButtons.forEach((button) => button.addEventListener('click', () => dialog.close()));
  // Закрытие по клику на затемнённую область (backdrop)
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
