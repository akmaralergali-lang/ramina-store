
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
// Extra Feature: FAQ Accordion
const faqAccordion = document.getElementById("faq-accordion");

if (faqAccordion) {
  const headers = faqAccordion.querySelectorAll(".accordion-header");
  headers.forEach((header) => {
    header.addEventListener("click", () => {
      const item = header.parentElement;
      item.classList.toggle("active");
    });
  });
}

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

// R4: Order form validation + sending to the server
const orderForm = document.getElementById("order-form");

if (orderForm) {
  const formError = document.getElementById("form-error");
  const submitBtn = orderForm.querySelector('button[type="submit"]');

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

    // Reset previous messages
    nameError.textContent = "";
    emailError.textContent = "";
    dateError.textContent = "";
    qtyError.textContent = "";
    successBanner.classList.add("hidden");
    formError.classList.add("hidden");

    let isValid = true;

    // 1. Name
    const nameVal = nameInput.value.trim();
    if (nameVal === "") {
      nameError.textContent = "Пожалуйста, введите ваше имя.";
      isValid = false;
    }

    // 2. Email
    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailVal)) {
      emailError.textContent = "Введите корректный email (например: name@mail.kz).";
      isValid = false;
    }

    // 3. Delivery date (local date, not UTC)
    const dateVal = dateInput.value;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (!dateVal || dateVal < today) {
      dateError.textContent = "Выберите дату доставки начиная с сегодняшнего дня.";
      isValid = false;
    }

    // 4. Quantity 1..10
    const qtyVal = Number(qtyInput.value);
    if (Number.isNaN(qtyVal) || qtyVal < 1 || qtyVal > 10) {
      qtyError.textContent = "Количество должно быть от 1 до 10.";
      isValid = false;
    }

    if (!isValid) return;

    // Data for the server
        const payload = {
      customer_name: nameVal,
      customer_email: emailVal,
      delivery_date: dateVal,
      item_qty: qtyVal,
      order_notes: notesInput.value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправка...";

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        formError.textContent = data.error || "Ошибка сервера. Попробуйте позже.";
        formError.classList.remove("hidden");
        return;
      }

      successBanner.textContent = `Спасибо, ${nameVal}! Ваш заказ успешно принят.`;
      successBanner.classList.remove("hidden");
      orderForm.reset();
      charCounter.textContent = "0/200";
      charCounter.classList.remove("warning");
    } catch (err) {
      formError.textContent = "Сервер не отвечает. Попробуйте позже.";
      formError.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Отправить заказ";
    }
  });
}
