const countdownContainer = document.getElementById("promo-countdown");

if (countdownContainer) {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 4);

  function updateCountdown() {
    const now = new Date().getTime();
    const diff = targetDate.getTime() - now;
    if (diff <= 0) return;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / 1000 / 60) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

const homeBestsellersGrid = document.getElementById("home-bestsellers");

async function loadHomeBestsellers() {
  if (!homeBestsellersGrid) return;
  homeBestsellersGrid.textContent = "Загрузка...";

  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Server error");
    const items = await response.json();
    homeBestsellersGrid.textContent = "";

    items.slice(0, 4).forEach((item) => {
      const card = document.createElement("article");
      card.className = "product-card";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;

      const body = document.createElement("div");
      body.className = "card-body";

      const category = document.createElement("span");
      category.className = "card-category";
      category.textContent = item.categoryLabel;

      const title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = item.name;

      const price = document.createElement("p");
      price.className = "card-price";
      price.textContent = `${item.price.toLocaleString()} ₸`;

      const link = document.createElement("a");
      link.href = "catalog.html";
      link.className = "btn-outline";
      link.style.textAlign = "center";
      link.style.textDecoration = "none";
      link.textContent = "Смотреть в каталоге";

      body.append(category, title, price, link);
      card.append(img, body);
      homeBestsellersGrid.appendChild(card);
    });
  } catch (err) {
    homeBestsellersGrid.textContent = "Не удалось загрузить товары. Проверьте, запущен ли сервер.";
    console.error(err);
  }
}

loadHomeBestsellers();

const accordionItems = document.querySelectorAll(".accordion-item");
accordionItems.forEach((item) => {
  const header = item.querySelector(".accordion-header");
  header.addEventListener("click", () => {
    const isActive = item.classList.contains("active");
    accordionItems.forEach((i) => i.classList.remove("active"));
    if (!isActive) item.classList.add("active");
  });
});

const notesInput = document.getElementById("order-notes");
const charCounter = document.getElementById("char-counter");

if (notesInput && charCounter) {
  notesInput.addEventListener("input", () => {
    const currentLen = notesInput.value.length;
    charCounter.textContent = `${currentLen}/200`;
    if (currentLen >= 180) {
      charCounter.classList.add("warning");
    } else {
      charCounter.classList.remove("warning");
    }
  });
}

const orderForm = document.getElementById("order-form");

if (orderForm) {
  orderForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    const dateInput = document.getElementById("delivery-date");
    const qtyInput = document.getElementById("item-qty");

    const nameError = document.getElementById("name-error");
    const emailError = document.getElementById("email-error");
    const dateError = document.getElementById("date-error");
    const qtyError = document.getElementById("qty-error");
    const successBanner = document.getElementById("form-success");

    nameError.textContent = "";
    emailError.textContent = "";
    dateError.textContent = "";
    qtyError.textContent = "";
    successBanner.classList.add("hidden");

    let isValid = true;

    const nameVal = nameInput.value.trim();
    if (nameVal === "") {
      nameError.textContent = "Пожалуйста, введите ваше имя.";
      isValid = false;
    }

    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailVal)) {
      emailError.textContent = "Введите корректный email (например: name@mail.kz).";
      isValid = false;
    }

    const dateVal = dateInput.value;
    const today = new Date().toISOString().split("T")[0];
    if (!dateVal || dateVal < today) {
      dateError.textContent = "Выберите дату доставки начиная с сегодняшнего дня.";
      isValid = false;
    }

    const qtyVal = Number(qtyInput.value);
    if (qtyVal < 1 || qtyVal > 10 || Number.isNaN(qtyVal)) {
      qtyError.textContent = "Количество должно быть от 1 до 10.";
      isValid = false;
    }

    if (isValid) {
      const notesVal = document.getElementById("order-notes").value.trim();
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer_name: nameVal,
            customer_email: emailVal,
            delivery_date: dateVal,
            item_qty: qtyVal,
            order_notes: notesVal,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          nameError.textContent = data.error || "Ошибка при отправке заказа.";
          return;
        }

        successBanner.textContent = `Спасибо, ${nameVal}! Ваш заказ #${data.id} успешно сохранён.`;
        successBanner.classList.remove("hidden");
        orderForm.reset();
        if (charCounter) {
          charCounter.textContent = "0/200";
          charCounter.classList.remove("warning");
        }
      } catch (err) {
        nameError.textContent = "Сервер не отвечает. Попробуйте позже.";
        console.error(err);
      }
    }
  });
}