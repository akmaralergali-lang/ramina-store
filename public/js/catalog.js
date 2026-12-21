const productsGrid = document.getElementById("products-grid");
const emptyMessage = document.getElementById("empty-message");
const searchInput = document.getElementById("search-input");
const filterBtns = document.querySelectorAll(".filter-btn");
const sortSelect = document.getElementById("sort-select");

const modal = document.getElementById("product-modal");
const modalClose = document.getElementById("modal-close");
const modalImg = document.getElementById("modal-img");
const modalCategory = document.getElementById("modal-category");
const modalTitle = document.getElementById("modal-title");
const modalPrice = document.getElementById("modal-price");
const modalDesc = document.getElementById("modal-desc");
const modalMaterial = document.getElementById("modal-material");

let allProducts = [];
let currentCategory = "all";
let searchQuery = "";
let currentSort = "default";

function toggleFavourite(productId) {
  let favs = JSON.parse(localStorage.getItem("ramina-favs")) || [];
  if (favs.includes(productId)) {
    favs = favs.filter((id) => id !== productId);
  } else {
    favs.push(productId);
  }
  localStorage.setItem("ramina-favs", JSON.stringify(favs));
  updateFavCounter();
  applyFiltersAndSort();
}

function openProductModal(product) {
  modalImg.src = product.image;
  modalImg.alt = product.name;
  modalCategory.textContent = product.categoryLabel;
  modalTitle.textContent = product.name;
  modalPrice.textContent = `${product.price.toLocaleString()} ₸`;
  modalDesc.textContent = product.description;
  modalMaterial.textContent = product.material;
  modal.classList.remove("hidden");
}

function closeProductModal() {
  modal.classList.add("hidden");
}

if (modalClose) {
  modalClose.addEventListener("click", closeProductModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeProductModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) {
      closeProductModal();
    }
  });
}

function renderCards(items) {
  productsGrid.textContent = "";
  const savedFavs = JSON.parse(localStorage.getItem("ramina-favs")) || [];

  if (items.length === 0) {
    emptyMessage.classList.remove("hidden");
    return;
  }

  emptyMessage.classList.add("hidden");

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.name;
    img.addEventListener("click", () => openProductModal(item));

    const body = document.createElement("div");
    body.className = "card-body";

    const category = document.createElement("span");
    category.className = "card-category";
    category.textContent = item.categoryLabel;

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = item.name;
    title.addEventListener("click", () => openProductModal(item));

    const price = document.createElement("p");
    price.className = "card-price";
    price.textContent = `${item.price.toLocaleString()} ₸`;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const detailsBtn = document.createElement("button");
    detailsBtn.className = "btn-outline";
    detailsBtn.textContent = "Подробнее";
    detailsBtn.addEventListener("click", () => openProductModal(item));

    const favBtn = document.createElement("button");
    const isSaved = savedFavs.includes(item.id);
    favBtn.className = isSaved ? "btn-fav saved" : "btn-fav";
    favBtn.textContent = isSaved ? "В избранном" : "Выбрать";
    favBtn.addEventListener("click", () => toggleFavourite(item.id));

    actions.append(detailsBtn, favBtn);
    body.append(category, title, price, actions);
    card.append(img, body);
    productsGrid.appendChild(card);
  });
}

function applyFiltersAndSort() {
  let filtered = allProducts.filter((item) => {
    const matchesCategory = currentCategory === "all" || item.category === currentCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (currentSort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentSort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  renderCards(filtered);
}

async function loadProducts() {
  if (!productsGrid) return;
  productsGrid.textContent = "Загрузка...";
  emptyMessage.classList.add("hidden");

  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("Не удалось загрузить каталог");
    allProducts = await response.json();
    applyFiltersAndSort();
  } catch (err) {
    productsGrid.textContent = "Ошибка соединения с сервером. Попробуйте обновить страницу позже.";
    console.error(err);
  }
}

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    applyFiltersAndSort();
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    applyFiltersAndSort();
  });
});

if (sortSelect) {
  sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    applyFiltersAndSort();
  });
}

loadProducts();