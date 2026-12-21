const ordersList = document.getElementById("orders-list");
const adminProductsList = document.getElementById("admin-products-list");
const addProductForm = document.getElementById("add-product-form");
const adminMsg = document.getElementById("admin-msg");

async function loadOrders() {
  ordersList.textContent = "Загрузка...";
  try {
    const res = await fetch("/api/orders");
    if (!res.ok) throw new Error("Server error");
    const orders = await res.json();
    ordersList.textContent = "";

    if (orders.length === 0) {
      ordersList.textContent = "Заказов пока нет.";
      return;
    }

    orders.forEach((order) => {
      const card = document.createElement("div");
      card.className = "feature-card";

      const title = document.createElement("h3");
      title.textContent = `#${order.id} — ${order.customer_name}`;

      const email = document.createElement("p");
      email.textContent = `Email: ${order.customer_email}`;

      const details = document.createElement("p");
      const dateStr = order.delivery_date ? order.delivery_date.split("T")[0] : "";
      details.textContent = `Дата доставки: ${dateStr} | Кол-во: ${order.item_qty}`;

      const notes = document.createElement("p");
      notes.textContent = `Пожелания: ${order.order_notes || "—"}`;

      card.append(title, email, details, notes);
      ordersList.appendChild(card);
    });
  } catch (err) {
    ordersList.textContent = "Ошибка загрузки заказов.";
    console.error(err);
  }
}

async function loadAdminProducts() {
  adminProductsList.textContent = "Загрузка...";
  try {
    const res = await fetch("/api/products");
    if (!res.ok) throw new Error("Server error");
    const items = await res.json();
    adminProductsList.textContent = "";

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "product-card";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;

      const body = document.createElement("div");
      body.className = "card-body";

      const title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = item.name;

      const price = document.createElement("p");
      price.className = "card-price";
      price.textContent = `${item.price.toLocaleString()} ₸`;

      const delBtn = document.createElement("button");
      delBtn.className = "btn-outline";
      delBtn.textContent = "Удалить";
      delBtn.addEventListener("click", async () => {
        try {
          const delRes = await fetch(`/api/products/${item.id}`, { method: "DELETE" });
          if (delRes.ok) {
            loadAdminProducts();
          }
        } catch (err) {
          console.error(err);
        }
      });

      body.append(title, price, delBtn);
      card.append(img, body);
      adminProductsList.appendChild(card);
    });
  } catch (err) {
    adminProductsList.textContent = "Ошибка загрузки товаров.";
    console.error(err);
  }
}

if (addProductForm) {
  addProductForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    adminMsg.textContent = "";

    const payload = {
      name: document.getElementById("p-name").value.trim(),
      category: document.getElementById("p-category").value,
      price: Number(document.getElementById("p-price").value),
      material: document.getElementById("p-material").value.trim(),
      description: document.getElementById("p-desc").value.trim(),
      image: document.getElementById("p-image").value.trim(),
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        adminMsg.style.color = "var(--error-color)";
        adminMsg.textContent = data.error || "Ошибка добавления.";
        return;
      }

      adminMsg.style.color = "var(--success-color)";
      adminMsg.textContent = `Товар "${data.name}" добавлен!`;
      addProductForm.reset();
      loadAdminProducts();
    } catch (err) {
      adminMsg.style.color = "var(--error-color)";
      adminMsg.textContent = "Ошибка соединения с сервером.";
      console.error(err);
    }
  });
}

loadOrders();
loadAdminProducts();