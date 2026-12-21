// R1: Toggle burger menu across desktop, tablet & mobile and close on link click
const burgerBtn = document.getElementById("burger-btn");
const navMenu = document.getElementById("nav-menu");

if (burgerBtn && navMenu) {
  burgerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.toggle("open");
    burgerBtn.classList.toggle("active", isOpen);
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
  });

  const navLinks = navMenu.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      burgerBtn.classList.remove("active");
      burgerBtn.setAttribute("aria-expanded", "false");
    });
  });

  // Close burger menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!navMenu.contains(e.target) && !burgerBtn.contains(e.target)) {
      navMenu.classList.remove("open");
      burgerBtn.classList.remove("active");
      burgerBtn.setAttribute("aria-expanded", "false");
    }
  });
}

// R2: Dark / Light theme toggle saved in localStorage
const themeToggleBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("ramina-theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark-theme");
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    const isDark = document.body.classList.contains("dark-theme");
    localStorage.setItem("ramina-theme", isDark ? "dark" : "light");
  });
}

// Extra Feature: Update favourites counter in the header from localStorage
function updateFavCounter() {
  const favCountEl = document.getElementById("fav-count");
  if (!favCountEl) return;
  const savedFavs = JSON.parse(localStorage.getItem("ramina-favs")) || [];
  favCountEl.textContent = savedFavs.length;
}

updateFavCounter();

// Extra Feature: Scroll-to-top button
const scrollTopBtn = document.getElementById("scroll-top-btn");

if (scrollTopBtn) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
      scrollTopBtn.classList.remove("hidden");
    } else {
      scrollTopBtn.classList.add("hidden");
    }
  });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
