'use strict';

// data.js — данные магазина.
// Все файлы подключаются обычными <script defer>, поэтому константы ниже
// доступны во всех остальных скриптах проекта.

// Категории. Значение id совпадает со свойством category у товаров
// и со значениями radio-кнопок фильтра (фильтр строится из этого массива).
const categories = [
  { id: 'laptops', label: 'Ноутбуки' },
  { id: 'phones', label: 'Смартфоны' },
  { id: 'tablets', label: 'Планшеты' },
  { id: 'displays', label: 'Телевизоры и мониторы' },
  { id: 'accessories', label: 'Аксессуары' }
];

// Подписи бейджей (badge у товара: 'hit' | 'new' | 'sale' | null)
const BADGES = {
  hit: 'Хит',
  new: 'Новинка',
  sale: 'Скидка'
};

// Каталог: 11 товаров с единой структурой.
// id — уникальное число, price — число (не строка), isAvailable — boolean.
// image — базовое имя файлов в images/ (например, laptop-480.webp).
const products = [
  {
    id: 1,
    title: 'Ноутбук Nexus Pro 15',
    category: 'laptops',
    price: 79990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.8,
    badge: 'hit',
    image: 'laptop',
    description: 'Тонкий ноутбук с ярким IPS-экраном и быстрым SSD. Хватит и для учёбы, и для работы с графикой и кодом.',
    specs: {
      'Экран': '15,6″ IPS, 1920×1080, 144 Гц',
      'Процессор': '8 ядер, до 4,6 ГГц',
      'Память': '16 ГБ ОЗУ, SSD 512 ГБ',
      'Вес': '1,7 кг',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 2,
    title: 'Ноутбук Nexus Air 14',
    category: 'laptops',
    price: 64990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.6,
    badge: 'new',
    image: 'laptop2',
    description: 'Лёгкий ультрабук на каждый день: до 14 часов без зарядки и металлический корпус.',
    specs: {
      'Экран': '14″ IPS, 1920×1200, 60 Гц',
      'Процессор': '6 ядер, до 4,2 ГГц',
      'Память': '16 ГБ ОЗУ, SSD 512 ГБ',
      'Вес': '1,2 кг',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 3,
    title: 'Смартфон Aura X12',
    category: 'phones',
    price: 49990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.7,
    badge: 'new',
    image: 'phone',
    description: 'Флагманская камера 108 Мп, яркий AMOLED-экран и аккумулятор на два дня работы.',
    specs: {
      'Экран': '6,5″ AMOLED, 120 Гц',
      'Камера': '108 Мп + 12 Мп + 8 Мп',
      'Память': '8 ГБ ОЗУ, 256 ГБ',
      'Аккумулятор': '5000 мА·ч',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 4,
    title: 'Смартфон Aura Lite',
    category: 'phones',
    price: 24990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.4,
    badge: null,
    image: 'phone2',
    description: 'Доступный смартфон с большим экраном и надёжным аккумулятором для повседневных задач.',
    specs: {
      'Экран': '6,6″ IPS, 90 Гц',
      'Камера': '50 Мп + 2 Мп',
      'Память': '4 ГБ ОЗУ, 128 ГБ',
      'Аккумулятор': '5000 мА·ч',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 5,
    title: 'Планшет Tab Air 11',
    category: 'tablets',
    price: 34990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.5,
    badge: 'new',
    image: 'tablet',
    description: 'Планшет для учёбы и рисования: экран 120 Гц и поддержка стилуса.',
    specs: {
      'Экран': '11″ IPS, 2000×1200, 120 Гц',
      'Память': '8 ГБ ОЗУ, 128 ГБ',
      'Стилус': 'в комплекте',
      'Аккумулятор': '8000 мА·ч',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 6,
    title: 'Телевизор VisionOLED 55',
    category: 'displays',
    price: 89990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.9,
    badge: 'hit',
    image: 'tv',
    description: 'OLED-телевизор с идеальным чёрным, Smart TV и голосовым управлением.',
    specs: {
      'Диагональ': '55″',
      'Матрица': 'OLED, 4K, 120 Гц',
      'Smart TV': 'да, голосовой помощник',
      'Порты': '4× HDMI 2.1, 2× USB',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 7,
    title: 'Монитор ViewMax 27',
    category: 'displays',
    price: 21990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.5,
    badge: null,
    image: 'monitor',
    description: 'Монитор 27″ с точной цветопередачей для работы с текстом, кодом и графикой.',
    specs: {
      'Диагональ': '27″',
      'Матрица': 'IPS, 2560×1440, 75 Гц',
      'Порты': 'HDMI, DisplayPort, USB-C',
      'Подставка': 'регулировка высоты',
      'Гарантия': '36 месяцев'
    }
  },
  {
    id: 8,
    title: 'Наушники SoundMax ANC',
    category: 'accessories',
    price: 9990,
    oldPrice: 12990,
    isAvailable: true,
    rating: 4.6,
    badge: 'sale',
    image: 'headphones',
    description: 'Беспроводные наушники с активным шумоподавлением и временем работы до 40 часов.',
    specs: {
      'Тип': 'накладные, Bluetooth 5.3',
      'Шумоподавление': 'активное (ANC)',
      'Работа': 'до 40 часов',
      'Зарядка': 'USB-C, быстрая',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 9,
    title: 'Смарт-часы Pulse Watch 5',
    category: 'accessories',
    price: 9990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.3,
    badge: null,
    image: 'watch',
    description: 'Следят за пульсом и сном, показывают уведомления и строят маршруты по GPS.',
    specs: {
      'Экран': '1,4″ AMOLED',
      'Датчики': 'пульс, SpO₂, GPS',
      'Защита': 'водонепроницаемость 5 ATM',
      'Работа': 'до 10 дней',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 10,
    title: 'Колонка BoomBox Mini',
    category: 'accessories',
    price: 4990,
    oldPrice: null,
    isAvailable: false,
    rating: 4.2,
    badge: null,
    image: 'speaker',
    description: 'Компактная портативная колонка с мощным басом и защитой от брызг.',
    specs: {
      'Мощность': '20 Вт',
      'Подключение': 'Bluetooth 5.2, AUX',
      'Защита': 'IPX6',
      'Работа': 'до 12 часов',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 11,
    title: 'Клавиатура KeyPro K8',
    category: 'accessories',
    price: 5990,
    oldPrice: null,
    isAvailable: true,
    rating: 4.4,
    badge: null,
    image: 'keyboard',
    description: 'Механическая клавиатура с подсветкой и сменными переключателями.',
    specs: {
      'Тип': 'механическая, 87 клавиш',
      'Подсветка': 'RGB',
      'Подключение': 'USB-C, Bluetooth',
      'Раскладка': 'русская / английская',
      'Гарантия': '12 месяцев'
    }
  }
];
