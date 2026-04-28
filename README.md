# Practices 19-23: Frontend & Backend Development

Полный проект, объединяющий практики 19-23 по фронтенд и бэкенд разработке.

## 📋 Содержание

- **Практика 19** (PostgreSQL): Реляционная СУБД для управления пользователями
- **Практика 20** (MongoDB/NoSQL): Документоориентированная БД (в проекте используется PostgreSQL)
- **Практика 21** (Redis): Кэширование с использованием in-memory хранилища
- **Практика 22** (Nginx): Балансировка нагрузки между backend-серверами
- **Практика 23** (Docker): Контейнеризация приложения

## 🚀 Быстрый старт (локально)

### Требования
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Nginx (для балансировки)

### 1) Запустить сервисы

```bash
# Проверить статус PostgreSQL и Redis
brew services list | grep -E 'postgresql@15|redis'

# Если не запущены, запустить
brew services start postgresql@15
brew services start redis
```

### 2) Создать БД и пользователя

```bash
createdb -U postgres -O demo_user demo_db
```

### 3) Установить зависимости

```bash
cd backend
npm install
```

### 4) Запустить backend'ы на разных портах

Окно 1:
```bash
cd backend
PORT=3000 SERVER_ID=backend-1 DATABASE_URL=postgres://demo_user:demo_pass@localhost:5432/demo_db REDIS_URL=redis://127.0.0.1:6379 node server.js
```

Окно 2:
```bash
cd backend
PORT=3001 SERVER_ID=backend-2 DATABASE_URL=postgres://demo_user:demo_pass@localhost:5432/demo_db REDIS_URL=redis://127.0.0.1:6379 node server.js
```

### 5) Nginx уже запущен локально на порту 8080

```bash
brew services start nginx
```

## ✅ Проверка функционала для преподавателя

### 1) Проверка Nginx (Практика 22)

```bash
# Nginx отвечает
curl -i http://localhost:8080/nginx
# Ожидаемый ответ: 200 OK - "nginx is working"
```

### 2) Проверка балансировки между backend'ами

```bash
# Первый запрос
curl -i http://localhost:8080/
# Смотри на X-Nginx-Upstream: 127.0.0.1:3000 и "server":"backend-1"

# Второй запрос
curl -i http://localhost:8080/
# Смотри на X-Nginx-Upstream: 127.0.0.1:3001 и "server":"backend-2"
```

### 3) CRUD операции с пользователями (Практика 19/20)

```bash
# Создание пользователя (PostgreSQL)
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Ivan","last_name":"Ivanov","age":20}'

# Получение пользователей
curl http://localhost:8080/api/users

# Обновление пользователя
curl -X PATCH http://localhost:8080/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"age":21}'

# Удаление пользователя
curl -X DELETE http://localhost:8080/api/users/1
```

### 4) Проверка Redis кэша (Практика 21)

```bash
# Первый запрос (из БД)
curl http://localhost:8080/api/users
# Ожидаемый ответ: "source":"server"

# Второй запрос (из кэша в течение 60 секунд)
curl http://localhost:8080/api/users
# Ожидаемый ответ: "source":"cache"
```

### 5) CRUD операции с товарами

```bash
# Создание товара
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":75000,"description":"Gaming"}'

# Получение товаров
curl http://localhost:8080/api/products

# Проверка кэша (повторный запрос за 10 минут будет из Redis)
curl http://localhost:8080/api/products
```

## 🐳 Запуск через Docker (Практика 23)

```bash
# При наличии интернета и скачанных образов
docker compose up --build
```

## 📁 Структура проекта

```
kontr4/
├── backend/
│   ├── server.js           # Node.js Express API с PostgreSQL и Redis
│   ├── Dockerfile          # Docker image для backend
│   ├── package.json        # Зависимости
│   └── .dockerignore
├── nginx/
│   └── nginx.conf          # Конфиг балансировщика нагрузки
├── docker-compose.yml      # Стек сервисов (Docker Compose)
├── practice_19.md          # Практика: PostgreSQL
├── practice_20.md          # Практика: MongoDB/NoSQL
├── practice_21.md          # Практика: Redis кэширование
├── practice_22.md          # Практика: Load Balancing
├── practice_23.md          # Практика: Docker контейнеризация
└── README.md               # Этот файл
```

## 🔑 Ключевые компоненты

### Backend (Node.js + Express)
- Sequelize ORM для работы с PostgreSQL
- Redis для кэширования
- CORS включен
- 2 модели: User и Product

### PostgreSQL
- БД: `demo_user:demo_pass@demo_db`
- Таблицы: `users`, `products`
- Timestamps: unix-seconds

### Redis
- Кэширование GET-запросов
- TTL: 60 сек для пользователей, 600 сек для товаров
- Автоматическое invalidation при CREATE/UPDATE/DELETE

### Nginx
- Reverse proxy на `localhost:8080`
- Load balancing: round-robin между backend-1 и backend-2
- max_fails=2, fail_timeout=30s для отказоустойчивости

## 📝 API endpoints

| Метод | Endpoint | Описание |
|-------|----------|---------|
| GET | `/` | Health check |
| GET | `/api/users` | Получить пользователей (с кэшем) |
| GET | `/api/users/:id` | Получить пользователя (с кэшем) |
| POST | `/api/users` | Создать пользователя |
| PATCH | `/api/users/:id` | Обновить пользователя |
| DELETE | `/api/users/:id` | Удалить пользователя |
| GET | `/api/products` | Получить товары (с кэшем) |
| GET | `/api/products/:id` | Получить товар (с кэшем) |
| POST | `/api/products` | Создать товар |

## 🧪 Примечания для защиты

- **Балансировка видна** через заголовок `X-Nginx-Upstream` и поле `server` в JSON
- **Кэш видна** через поле `source` ("server" или "cache")
- **PostgreSQL работает** благодаря Sequelize ORM и правильной строке подключения
- **Redis работает** если видишь поле `source: "cache"` на повторных запросах
- **Docker ready** — есть `docker-compose.yml` с полным стеком

## 👨‍💻 Контакты

Для вопросов по проекту см. практические задания в файлах `practice_*.md`.
