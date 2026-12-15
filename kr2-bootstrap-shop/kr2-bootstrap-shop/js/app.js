// Небольшой скрипт поверх Bootstrap: валидация форм и сообщения об успехе.
// Сами компоненты (navbar, modal, accordion, carousel, tabs, toast) работают
// через Bootstrap JS Bundle и data-атрибуты, без дополнительного кода.

document.querySelectorAll('form.needs-validation').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // отправки на сервер нет — это учебный проект

    if (!form.checkValidity()) {
      event.stopPropagation();
      form.classList.add('was-validated'); // Bootstrap подсветит ошибки
      return;
    }

    form.classList.remove('was-validated');
    form.reset();

    // Если форма в модальном окне — закрываем его
    const modalElement = form.closest('.modal');
    if (modalElement) {
      bootstrap.Modal.getInstance(modalElement)?.hide();
    }

    // Показываем toast об успешной отправке
    const toastElement = document.getElementById('successToast');
    if (toastElement) {
      bootstrap.Toast.getOrCreateInstance(toastElement).show();
    }

    // Показываем alert под формой, если он есть
    const successAlert = form.parentElement.querySelector('[data-success-alert]');
    if (successAlert) {
      successAlert.classList.remove('d-none');
    }
  });
});
