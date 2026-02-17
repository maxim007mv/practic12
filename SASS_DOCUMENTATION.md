# Документация по SASS функциям в проекте

## Использованные переменные

### Цветовые переменные
```scss
$primary-color: #3498db;        // Основной синий цвет для кнопок
$secondary-color: #2ecc71;      // Зелёный цвет для вторичных кнопок
$accent-color: #e74c3c;         // Красный акцентный цвет
$dark-gray: #2c3e50;            // Тёмный серый для заголовков
$light-gray: #ecf0f1;           // Светлый серый для фона
$text-dark: #333;               // Тёмный цвет текста
$text-light: #666;              // Светлый цвет текста
$background: #f8f9fa;           // Фон страницы
```

### Размеры и параметры
```scss
$border-radius: 12px;           // Скругление углов для карточек
$shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);    // Маленькая тень
$shadow-md: 0 4px 16px rgba(0, 0, 0, 0.15);  // Средняя тень
$shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.2);   // Большая тень
$font-size-base: 16px;          // Базовый размер шрифта
$font-size-lg: 20px;            // Крупный размер (заголовки)
$font-size-xl: 28px;            // Большой размер (main заголовок)
$transition-fast: 0.2s ease;    // Быстрый переход
$transition-normal: 0.3s ease;  // Нормальный переход
```

## Использованные миксины

### 1. button-base - Базовые стили кнопок
```scss
@mixin button-base($bg-color, $text-color: white, $hover-darken: 10%) {
    padding: 12px 24px;
    background-color: $bg-color;
    color: $text-color;
    border: none;
    border-radius: 8px;
    font-size: $font-size-base;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-normal;
    box-shadow: $shadow-sm;
    
    &:hover {
        background-color: darken($bg-color, $hover-darken);
        box-shadow: $shadow-md;
        transform: translateY(-2px);
    }
    
    &:active {
        transform: translateY(0);
        box-shadow: $shadow-sm;
    }
}
```

**Использование:**
```scss
.btn--primary {
    @include button-base($primary-color);
}

.btn--secondary {
    @include button-base($secondary-color, white, 12%);
}
```

### 2. flex-center - Гибкий контейнер
```scss
@mixin flex-center($direction: row, $gap: 0) {
    display: flex;
    flex-direction: $direction;
    align-items: center;
    justify-content: center;
    gap: $gap;
}
```

**Использование:**
```scss
.product-card__actions {
    @include flex-center(row, 12px);
}
```

### 3. text-truncate - Обрезка текста
```scss
@mixin text-truncate($lines: 1) {
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: $lines;
    -webkit-box-orient: vertical;
}
```

**Использование:**
```scss
.product-card__description {
    @include text-truncate(3); // 3 строки максимум
}
```

## Вложенность селекторов (Nesting)

Используется BEM методология с вложенностью SASS:

```scss
.product-card {
    // Основные свойства
    padding: 16px;
    
    // Модифицированные селекторы
    &__image {
        // Стили для блока image
    }
    
    &__content {
        // Стили для контента
    }
    
    &__title {
        // Стили для заголовка
    }
    
    // Модификатор
    &--accent {
        border: 2px solid $primary-color;
    }
    
    // Состояния
    &:hover {
        box-shadow: $shadow-lg;
    }
}
```

## SASS функции и операции

### Функция darken()
Затемняет цвет на указанный процент:
```scss
background-color: darken($primary-color, 10%);  // На 10% темнее
```

### Математические операции
SASS позволяет выполнять простые вычисления:
```scss
padding: 12px 24px;  // 12px сверху/снизу, 24px слева/справа
margin-bottom: 20px;
```

### Интерполяция переменных
Использование переменных в селекторах и значениях:
```scss
font-size: $font-size-base;
color: $primary-color;
```

## Преимущества данной реализации

1. **DRY принцип** - одна переменная используется во всём проекте
2. **Легко поддерживать** - изменение цвета в одном месте
3. **Масштабируемость** - легко добавлять новые компоненты
4. **Читаемость** - понятная структура с вложенностью
5. **Переиспользование** - миксины экономят код
6. **Мобильная адаптивность** - медиа запросы в конце

## Компиляция

Этот SASS код компилируется в стандартный CSS:

```bash
sass styles.scss styles.css
```

Результат - полностью рабочий CSS без каких-либо зависимостей.
