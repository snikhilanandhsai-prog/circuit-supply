const HOME_CART_KEY = "circuit-supply-cart";
const homeMoney = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const productGrid = document.querySelector("#home-product-grid");
const searchInput = document.querySelector("#product-search");
const categoryFilters = document.querySelector(".category-filters");
let activeCategory = "All";
let searchQuery = "";
let toastTimer;

function readHomeCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(HOME_CART_KEY));
    if (!Array.isArray(savedCart)) return [];

    return savedCart
      .filter((entry) => catalog.some((product) => product.id === entry.id))
      .map((entry) => ({
        id: entry.id,
        quantity: Number.isInteger(entry.quantity) ? Math.min(99, Math.max(1, entry.quantity)) : 1,
      }));
  } catch (error) {
    console.warn("Could not load the saved cart.", error);
    return [];
  }
}

let homeCart = readHomeCart();

function saveHomeCart() {
  try {
    localStorage.setItem(HOME_CART_KEY, JSON.stringify(homeCart));
  } catch (error) {
    console.warn("Could not save the cart.", error);
  }
}

function renderProducts() {
  const filteredProducts = catalog.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = filteredProducts.map((product) => {
    const tag = recommendations.find((item) => item.id === product.id)?.tag;
    return `
      <article class="home-product-card">
        <div class="home-product-image">
          <img src="${product.image}" alt="${product.alt}" loading="lazy" />
          ${tag ? `<span class="home-product-tag">${tag}</span>` : ""}
          <span class="home-product-category">${product.category}</span>
        </div>
        <div class="home-product-details">
          <div><h3>${product.name}</h3><p>${homeMoney.format(product.price)}</p></div>
          <button class="home-add-button" type="button" data-add-id="${product.id}" aria-label="Add ${product.name} to bag">+</button>
        </div>
      </article>`;
  }).join("");
  document.querySelector("#results-count").textContent = `${filteredProducts.length} ${filteredProducts.length === 1 ? "item" : "items"}`;
  document.querySelector("#no-results").hidden = filteredProducts.length > 0;
}

function updateBagCount() {
  document.querySelector("#header-count").textContent = homeCart.reduce((sum, item) => sum + item.quantity, 0);
}

function showHomeToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;

  activeCategory = button.dataset.filter;
  categoryFilters.querySelectorAll("button").forEach((filter) => {
    const isActive = filter === button;
    filter.classList.toggle("is-active", isActive);
    filter.setAttribute("aria-pressed", String(isActive));
  });
  renderProducts();
});

document.querySelector(".main-nav").addEventListener("click", (event) => {
  const link = event.target.closest("a[data-category]");
  if (!link) return;
  const filter = categoryFilters.querySelector(`[data-filter="${link.dataset.category}"]`);
  if (filter) filter.click();
});

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value.trim().toLowerCase();
  renderProducts();
});

document.querySelector("#search-trigger").addEventListener("click", () => {
  document.querySelector("#products").scrollIntoView({ behavior: "smooth" });
  searchInput.focus({ preventScroll: true });
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-add-id]");
  if (!button) return;

  const product = catalog.find((item) => item.id === button.dataset.addId);
  if (!product) return;
  const cartItem = homeCart.find((item) => item.id === product.id);
  if (cartItem) {
    if (cartItem.quantity >= 99) {
      showHomeToast("Maximum quantity reached for this item.");
      return;
    }
    cartItem.quantity += 1;
  } else {
    homeCart.push({ id: product.id, quantity: 1 });
  }
  saveHomeCart();
  updateBagCount();
  showHomeToast(`${product.name} added to your bag.`);
});

renderProducts();
updateBagCount();
