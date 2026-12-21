# RAMINA — Интернет-магазин женской одежды

## 1. О проекте
«Ramina» — адаптивный веб-сайт авторской женской одежды из натуральных тканей (`index.html`, `catalog.html`, `order.html`). В финальной версии сайт подключён к серверу (Node.js + Express) и базе данных PostgreSQL: все товары загружаются из БД, заказы клиентов сохраняются в БД, а для управления каталогом и просмотра заявок добавлена скрытая админ-панель (`admin.html`).

## 2. Команда и распределение задач
* **3 участника** Frontend (`index.html`, `catalog.html`, `order.html`), стили (`css/styles.css`), адаптив
* **3 участника** Backend (`server.js`), база данных (`database/schema.sql`, `database/seed.sql`), админ-панель (`admin.html`, `js/admin.js`), документация

## 3. Таблица исправлений (Fixes)
| Feedback (what was wrong) | What we changed | File(s) |
| :--- | :--- | :--- |
| No mistakes in the Midterm feedback | — | — |

## 4. Как запустить проект на новом компьютере
1. Склонируйте репозиторий и перейдите в папку проекта:
   ```bash
   git clone <URL_ВАШЕГО_РЕПОЗИТОРИЯ>
   cd ramina-store