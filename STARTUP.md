# 🚀 Как запустить проект

## Преди начало

Убедитесь, что у вас установлены:
- Node.js (версия 14+)
- npm или yarn

## Установка зависимостей

```bash
npm install
```

## Компиляция SASS в CSS

### Одноразовая компиляция
```bash
npm run sass
```

### Автоматическая компиляция при изменениях
```bash
npm run sass:watch
```

Или напрямую через Sass:
```bash
sass --watch styles.scss:styles.css
```

## Просмотр в браузере

### Вариант 1: Простой файл
Откройте `index.html` в браузере (двойной клик или перетаскивание)

### Вариант 2: Live Server (рекомендуется)
Установите расширение Live Server в VS Code и нажмите "Go Live" 
или используйте командную строку:

```bash
npx live-server
```

### Вариант 3: Python сервер
```bash
python -m http.server 8000
```
Затем откройте http://localhost:8000

## Файлы проекта

- `index.html` - HTML разметка карточки товара
- `styles.scss` - SASS файл со стилями (исходный код)
- `styles.css` - Скомпилированный CSS (автоматически генерируется)
- `styles.css.map` - Source map для отладки
- `README.md` - Основная документация
- `SASS_DOCUMENTATION.md` - Подробная документация SASS

## Структура проекта

```
practic1.2/
├── .git/                    # Git репозиторий
├── node_modules/            # NPM зависимости
├── .gitignore              # Игнорируемые файлы
├── package.json            # NPM конфигурация
├── index.html              # HTML файл
├── styles.scss             # SASS исходник
├── styles.css              # Скомпилированный CSS
├── styles.css.map          # Source map
├── README.md               # Документация
├── SASS_DOCUMENTATION.md   # SASS документация
└── STARTUP.md              # Этот файл
```

## Решение проблем

### "sass: command not found"
Установите Sass глобально:
```bash
npm install -g sass
```

### CSS файл не обновляется
- Убедитесь, что вы используете `npm run sass:watch`
- Проверьте, что браузер не кеширует старые стили (Ctrl+Shift+Del)

### Изображение не загружается
Используйте онлайн изображение (как в текущем примере) или замените URL локальным путём

## Редактирование

1. Отредактируйте `styles.scss`
2. SASS автоматически скомпилируется в `styles.css`
3. Браузер перезагрузит страницу (с Live Server)
4. Вы увидите изменения

## Дополнительно

Для разработки рекомендуется использовать:
- VS Code с расширением "Live Server"
- VS Code с расширением "Live Sass Compiler"
- Инструменты разработчика браузера (F12)

---

Успехов в разработке! 🎉
