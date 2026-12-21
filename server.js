require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const CATEGORY_LABELS = {
  dress: "Платье",
  suit: "Костюм",
  outerwear: "Верхняя одежда",
};

// 1. GET /api/products
app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, category, category_label AS "categoryLabel", price, material, description, image FROM products ORDER BY id ASC'
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: "Ошибка сервера при загрузке товаров" });
  }
});

// 2. POST /api/products
app.post("/api/products", async (req, res) => {
  try {
    const { name, category, price, material, description, image } = req.body;
    const numPrice = Number(price);

    if (!name || typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "Название товара обязательно" });
    }
    if (!CATEGORY_LABELS[category]) {
      return res.status(400).json({ error: "Выберите корректную категорию (dress, suit, outerwear)" });
    }
    if (!Number.isInteger(numPrice) || numPrice <= 0) {
      return res.status(400).json({ error: "Цена должна быть положительным целым числом" });
    }
    if (!material || material.trim() === "") {
      return res.status(400).json({ error: "Укажите состав ткани" });
    }
    if (!description || description.trim() === "") {
      return res.status(400).json({ error: "Добавьте описание товара" });
    }
    if (!image || image.trim() === "") {
      return res.status(400).json({ error: "Укажите ссылку на изображение" });
    }

    const result = await pool.query(
      `INSERT INTO products (name, category, category_label, price, material, description, image)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, category, category_label AS "categoryLabel", price, material, description, image`,
      [name.trim(), category, CATEGORY_LABELS[category], numPrice, material.trim(), description.trim(), image.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error adding product:", err);
    res.status(500).json({ error: "Ошибка сервера при добавлении товара" });
  }
});

// 3. DELETE /api/products/:id
app.delete("/api/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Некорректный ID товара" });
    }

    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Товар не найден" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ error: "Ошибка сервера при удалении товара" });
  }
});

// 4. POST /api/orders
app.post("/api/orders", async (req, res) => {
  try {
    const { customer_name, customer_email, delivery_date, item_qty, order_notes } = req.body;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const today = new Date().toISOString().split("T")[0];
    const qty = Number(item_qty);

    if (!customer_name || typeof customer_name !== "string" || customer_name.trim() === "") {
      return res.status(400).json({ error: "Пожалуйста, введите ваше имя." });
    }
    if (!customer_email || !emailPattern.test(customer_email.trim())) {
      return res.status(400).json({ error: "Введите корректный email." });
    }
    if (!delivery_date || delivery_date < today) {
      return res.status(400).json({ error: "Выберите дату доставки начиная с сегодняшнего дня." });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return res.status(400).json({ error: "Количество должно быть от 1 до 10." });
    }

    const notes = typeof order_notes === "string" ? order_notes.trim().slice(0, 200) : "";

    const result = await pool.query(
      `INSERT INTO orders (customer_name, customer_email, delivery_date, item_qty, order_notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, customer_name, customer_email, delivery_date, item_qty, order_notes, created_at`,
      [customer_name.trim(), customer_email.trim(), delivery_date, qty, notes]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error saving order:", err);
    res.status(500).json({ error: "Ошибка сервера при сохранении заказа" });
  }
});

// 5. GET /api/orders
app.get("/api/orders", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, customer_name, customer_email, delivery_date, item_qty, order_notes, created_at FROM orders ORDER BY created_at DESC"
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching orders:", err);
    res.status(500).json({ error: "Ошибка сервера при загрузке заказов" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});