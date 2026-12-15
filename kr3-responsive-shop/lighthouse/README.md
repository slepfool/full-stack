# Создание Lighthouse-отчёта

После запуска сайта локально (`python -m http.server 8000`) выполните проверку в Google Chrome:

1. Откройте `http://localhost:8000/index.html`.
2. Откройте DevTools (`F12`) → вкладка **Lighthouse**.
3. Выберите режим **Navigation** и категорию **Accessibility**.
4. Нажмите **Analyze page load** и сохраните отчёт в эту папку.
5. Повторите проверку для `catalog.html` и `order.html`.

В качестве итогового файла можно сохранить полный HTML-отчёт `accessibility-report.html` либо скриншот результата `accessibility-report.png`. В этой папке пока находится только инструкция: сюда нужно поместить реальный результат проверки, полученный в браузере.
