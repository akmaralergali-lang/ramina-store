# RAMINA — Интернет-магазин женской одежды

## 1. О проекте

«Ramina» — адаптивный веб-сайт авторской женской одежды из натуральных тканей (`index.html`, `catalog.html`, `order.html`). Сайт работает на сервере Node.js + Express и базе данных PostgreSQL: все товары загружаются из БД, заказы клиентов сохраняются в БД, а для управления каталогом и просмотра заказов есть скрытая админ-панель (`admin.html`, нет в меню сайта).

**Технологии:** HTML, CSS, JavaScript (без фреймворков), Node.js, Express, PostgreSQL (`pg`), `dotenv`.

## 2. Команда и распределение задач

Команда: **3 участника**. Каждый участник сделал свою страницу (HTML + JS), а серверную часть разделили между собой.

| Участник | Что сделал(а) | Файлы |
| :--- | :--- | :--- |
| Ергали Ақмарал | Главная страница: hero, акция с таймером, хиты продаж из БД | `public/index.html`, `public/js/order.js` (часть главной) |
| Талғат Данеля | Страница каталога: карточки из БД, поиск, фильтр, сортировка, избранное, окно «Подробнее» | `public/catalog.html`, `public/js/catalog.js` |
| Жұмабек Инабат | Страница заказа: форма с проверкой и отправкой на сервер, FAQ | `public/order.html`, `public/js/order.js` (форма) |
| Все вместе | Общие стили и адаптив, меню и тема, сервер, база данных, админ-панель, README | `public/css/styles.css`, `public/js/common.js`, `server.js`, `database/`, `public/admin.html`, `public/js/admin.js` |

> Перед отправкой замените «Имя Фамилия 1/2/3» на реальные имена и поправьте строку «Все вместе»: укажите, кто именно делал сервер, базу данных и админ-панель.

## 3. Таблица исправлений (Fixes)

| Feedback (what was wrong) | What we changed | File(s) |
| :--- | :--- | :--- |
| No mistakes in the Midterm feedback | — | — |

## 4. Как запустить проект на новом компьютере

Нужно установить: [Node.js](https://nodejs.org) (версия 18 или новее) и [PostgreSQL](https://www.postgresql.org/download/).

1. Склонируйте репозиторий и перейдите в папку проекта:

   ```bash
   git clone https://github.com/akmaralergali-lang/ramina-store.git
   cd ramina-store
   ```

2. Установите зависимости:

   ```bash
   npm install
   ```

3. Создайте файл `.env` из примера и впишите в него свой пароль от PostgreSQL:

   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows (cmd)
   copy .env.example .env
   ```

   Содержимое `.env`:

   ```
   PORT=3000
   DB_USER=postgres
   DB_PASSWORD=ваш_пароль
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=ramina_db
   ```

4. Создайте базу данных `ramina_db`:

   ```bash
   psql -U postgres -c "CREATE DATABASE ramina_db;"
   ```

5. Создайте таблицы и добавьте 10 товаров:

   ```bash
   psql -U postgres -d ramina_db -f database/schema.sql
   psql -U postgres -d ramina_db -f database/seed.sql
   ```

6. Запустите сервер:

   ```bash
   node server.js
   ```

   В терминале появится: `Server running at http://localhost:3000`.

7. Откройте сайт в браузере: **http://localhost:3000**
   Админ-панель: **http://localhost:3000/admin.html** (ссылки на неё в меню сайта нет).

## 5. API

Все маршруты отвечают в формате JSON.

| Метод | Маршрут | Что делает | Ответ |
| :--- | :--- | :--- | :--- |
| GET | `/api/products` | Возвращает все товары | 200 + массив |
| POST | `/api/products` | Добавляет товар (из админ-панели) | 201 / 400 |
| DELETE | `/api/products/:id` | Удаляет товар (из админ-панели) | 204 / 400 / 404 |
| POST | `/api/orders` | Сохраняет заказ из формы на сайте | 201 / 400 |
| GET | `/api/orders` | Возвращает все заказы (для админ-панели) | 200 + массив |

При ошибке сервера (например, база недоступна) любой маршрут возвращает статус `500` и JSON вида `{ "error": "..." }`. Подробности ошибки пишутся в терминал через `console.error`.

## 6. База данных: две таблицы

### Таблица `products` (товары)

| Поле | Тип | Правила |
| :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY |
| `name` | VARCHAR(120) | NOT NULL |
| `category` | VARCHAR(30) | NOT NULL, CHECK (`dress`, `suit`, `outerwear`) |
| `category_label` | VARCHAR(50) | NOT NULL (название категории для показа) |
| `price` | INTEGER | NOT NULL, CHECK (price > 0) |
| `material` | VARCHAR(150) | NOT NULL (состав ткани) |
| `description` | TEXT | NOT NULL |
| `image` | TEXT | NOT NULL (ссылка на изображение) |

### Таблица `orders` (заказы от посетителей)

| Поле | Тип | Правила |
| :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY |
| `customer_name` | VARCHAR(120) | NOT NULL |
| `customer_email` | VARCHAR(150) | NOT NULL |
| `delivery_date` | DATE | NOT NULL |
| `item_qty` | INTEGER | NOT NULL, CHECK (от 1 до 10) |
| `order_notes` | TEXT | можно пустое |
| `created_at` | TIMESTAMP | по умолчанию CURRENT_TIMESTAMP |

Файлы базы данных: `database/schema.sql` (создаёт таблицы), `database/seed.sql` (10 товаров).
