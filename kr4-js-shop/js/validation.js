'use strict';

// validation.js — валидация форм (order.html, contacts.html, модальное окно звонка).
// Форма помечается атрибутом data-form="order" | "contact" | "callback".
// Правило проверки поля задаётся атрибутом data-rule="name" | "email" | "phone" | "comment".
// Ошибки выводятся рядом с полем и в блок .form-status — без alert().

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\s'-]*$/;
const PHONE_CHARS_PATTERN = /^[+\d\s()-]+$/;
const COMMENT_MAX_LENGTH = 500;

function isFormField(element) {
  return element instanceof HTMLInputElement
    || element instanceof HTMLSelectElement
    || element instanceof HTMLTextAreaElement;
}

// Возвращает текст ошибки или пустую строку, если поле корректно
function getFieldError(field) {
  const isCheckbox = field.type === 'checkbox';
  const value = isCheckbox ? '' : field.value.trim();

  if (field.required) {
    if (isCheckbox && !field.checked) return 'Необходимо согласие на обработку данных.';
    if (field instanceof HTMLSelectElement && value === '') return 'Выберите значение из списка.';
    if (!isCheckbox && value === '') return 'Заполните это поле.';
  }
  if (isCheckbox || value === '') return '';

  switch (field.dataset.rule) {
    case 'name':
      if (value.length < 2) return 'Имя слишком короткое: минимум 2 символа.';
      if (!NAME_PATTERN.test(value)) return 'Имя может содержать только буквы, пробел и дефис.';
      return '';

    case 'email':
      return EMAIL_PATTERN.test(value) ? '' : 'Введите e-mail в формате name@example.com.';

    case 'phone': {
      if (!PHONE_CHARS_PATTERN.test(value)) {
        return 'Телефон может содержать только цифры, пробелы, скобки, дефис и «+».';
      }
      const digits = value.replace(/\D/g, '');
      const isRussian = digits.length === 11 && /^[78]/.test(digits);
      return isRussian || digits.length === 10
        ? ''
        : 'Введите телефон: 10 цифр или 11 цифр, начиная с 7 или 8.';
    }

    case 'comment':
      return value.length > COMMENT_MAX_LENGTH
        ? `Сообщение слишком длинное: максимум ${COMMENT_MAX_LENGTH} символов.`
        : '';

    default:
      return '';
  }
}

// ---------- Вывод ошибок ----------

function getErrorElement(field) {
  const errorId = `${field.id}-error`;
  let error = document.getElementById(errorId);
  if (!error) {
    error = createEl('p', 'order-form__error');
    error.id = errorId;
    const wrapper = field.closest('.order-form__field') || field.parentElement;
    wrapper.append(error);
  }
  return error;
}

function showFieldError(field, message) {
  const error = getErrorElement(field);
  error.textContent = message; // текст, а не HTML
  error.hidden = false;
  field.setAttribute('aria-invalid', 'true');

  // добавляем id ошибки к aria-describedby, сохраняя уже существующие подсказки
  const describedBy = (field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
  if (!describedBy.includes(error.id)) describedBy.push(error.id);
  field.setAttribute('aria-describedby', describedBy.join(' '));
}

function clearFieldError(field) {
  const error = document.getElementById(`${field.id}-error`);
  if (error) {
    error.textContent = '';
    error.hidden = true;
  }
  field.removeAttribute('aria-invalid');

  const describedBy = (field.getAttribute('aria-describedby') || '')
    .split(' ')
    .filter((id) => id && id !== `${field.id}-error`);
  if (describedBy.length > 0) {
    field.setAttribute('aria-describedby', describedBy.join(' '));
  } else {
    field.removeAttribute('aria-describedby');
  }
}

// Проверяет одно поле и показывает/скрывает ошибку. Возвращает true, если поле корректно
function validateField(field) {
  const message = getFieldError(field);
  if (message) {
    showFieldError(field, message);
    return false;
  }
  clearFieldError(field);
  return true;
}

// Проверяет все поля формы, возвращает массив некорректных полей
function validateForm(form) {
  const invalid = [];
  form.querySelectorAll('input, select, textarea').forEach((field) => {
    if (!validateField(field)) invalid.push(field);
  });
  return invalid;
}

// ---------- Сообщения формы ----------

function getStatusElement(form) {
  let status = form.querySelector('.form-status');
  if (!status) {
    status = createEl('div', 'form-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const actions = form.querySelector('.order-form__actions') || form.lastElementChild;
    form.insertBefore(status, actions);
  }
  return status;
}

function showStatus(form, message, type) {
  const status = getStatusElement(form);
  status.textContent = message;
  status.classList.remove('form-status--success', 'form-status--error');
  status.classList.add(`form-status--${type}`);
}

function clearStatus(form) {
  const status = form.querySelector('.form-status');
  if (!status) return;
  status.textContent = '';
  status.classList.remove('form-status--success', 'form-status--error');
}

function clearAllErrors(form) {
  form.querySelectorAll('input, select, textarea').forEach(clearFieldError);
}

// ---------- Отправка (имитация) ----------

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function buildSuccessMessage(type, values) {
  const name = values.name || 'друг';
  switch (type) {
    case 'order': {
      const orderNumber = Math.floor(1000 + Math.random() * 9000);
      return `Спасибо, ${name}! Заявка №${orderNumber} подготовлена. Менеджер свяжется с вами по телефону ${values.phone}. (Учебный проект: данные никуда не отправляются.)`;
    }
    case 'callback':
      return `Спасибо, ${name}! Мы перезвоним вам по номеру ${values.phone}.`;
    default:
      return `Спасибо, ${name}! Сообщение подготовлено. (Учебный проект: данные никуда не отправляются.)`;
  }
}

async function handleFormSubmit(event, form) {
  event.preventDefault(); // страница не перезагружается

  if (form.dataset.sending === 'true') return;
  clearStatus(form);

  const invalidFields = validateForm(form);
  if (invalidFields.length > 0) {
    const count = invalidFields.length;
    showStatus(
      form,
      `Форма не отправлена: исправьте ${count} ${pluralize(count, 'ошибку', 'ошибки', 'ошибок')}.`,
      'error'
    );
    invalidFields[0].focus();
    return;
  }

  // имитация отправки: кнопка блокируется на время «запроса»
  const submitButton = form.querySelector('[type="submit"]');
  const originalLabel = submitButton.textContent;
  form.dataset.sending = 'true';
  form.setAttribute('aria-busy', 'true');
  submitButton.disabled = true;
  submitButton.textContent = 'Отправка…';

  await wait(900);

  const values = Object.fromEntries(new FormData(form));
  const type = form.dataset.form;

  form.reset(); // событие reset очищает ошибки и прошлые сообщения
  submitButton.disabled = false;
  submitButton.textContent = originalLabel;
  form.removeAttribute('aria-busy');
  delete form.dataset.sending;

  showStatus(form, buildSuccessMessage(type, values), 'success');
  showToast('Заявка подготовлена', 'success');

  // своё событие: страницы (например, order.js) могут на него отреагировать
  form.dispatchEvent(new CustomEvent('formsuccess', { bubbles: true, detail: { type, values } }));

  // форма в модальном окне закрывается сама
  const dialog = form.closest('dialog');
  if (dialog) {
    await wait(1800);
    dialog.close();
    clearStatus(form);
  }
}

function setupForm(form) {
  form.noValidate = true; // отключаем встроенные всплывающие подсказки браузера

  form.addEventListener('submit', (event) => handleFormSubmit(event, form));

  // после первой ошибки поле перепроверяется на лету
  form.addEventListener('input', (event) => {
    const field = event.target;
    if (isFormField(field) && field.getAttribute('aria-invalid') === 'true') {
      validateField(field);
    }
  });

  // когда пользователь покидает поле или меняет значение списка/флажка — проверяем его
  form.addEventListener('change', (event) => {
    if (isFormField(event.target)) validateField(event.target);
  });

  // кнопка «Очистить» и form.reset(): убираем ошибки и сообщения
  form.addEventListener('reset', () => {
    clearAllErrors(form);
    clearStatus(form);
  });
}

function initForms() {
  document.querySelectorAll('form[data-form]').forEach(setupForm);
}
