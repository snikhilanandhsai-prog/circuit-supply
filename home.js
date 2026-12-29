const HOME_CART_KEY = "circuit-supply-cart";
const SAVED_ITEMS_KEY = "circuit-supply-saved";
const homeMoney = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const productGrid = document.querySelector("#home-product-grid");
const searchInput = document.querySelector("#product-search");
const categoryFilters = document.querySelector(".category-filters");
const productSort = document.querySelector("#product-sort");
let activeCategory = "All";
let searchQuery = "";
let sortOrder = "featured";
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

function readSavedItems() {
  try {
    const savedItems = JSON.parse(localStorage.getItem(SAVED_ITEMS_KEY));
    if (!Array.isArray(savedItems)) return [];
    return savedItems.filter((id) => catalog.some((product) => product.id === id));
  } catch (error) {
    console.warn("Could not load saved products.", error);
    return [];
  }
}

let savedItems = readSavedItems();

function saveSavedItems() {
  try {
    localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(savedItems));
  } catch (error) {
    console.warn("Could not save favorite products.", error);
  }
}

function saveHomeCart() {
  try {
    localStorage.setItem(HOME_CART_KEY, JSON.stringify(homeCart));
  } catch (error) {
    console.warn("Could not save the cart.", error);
  }
}

function renderProducts() {
  const filteredProducts = catalog.filter((product) => {
    const matchesCategory = activeCategory === "All"
      || (activeCategory === "Favorites" ? savedItems.includes(product.id) : product.category === activeCategory);
    const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (sortOrder === "price-low") filteredProducts.sort((a, b) => a.price - b.price);
  if (sortOrder === "price-high") filteredProducts.sort((a, b) => b.price - a.price);
  if (sortOrder === "name") filteredProducts.sort((a, b) => a.name.localeCompare(b.name));

  productGrid.innerHTML = filteredProducts.map((product) => {
    const tag = recommendations.find((item) => item.id === product.id)?.tag;
    const isSaved = savedItems.includes(product.id);
    return `
      <article class="home-product-card">
        <div class="home-product-image">
          <img src="${product.image}" alt="${product.alt}" loading="lazy" />
          ${tag ? `<span class="home-product-tag">${tag}</span>` : ""}
          <span class="home-product-category">${product.category}</span>
          <button class="home-favorite-button${isSaved ? " is-saved" : ""}" type="button" data-favorite-id="${product.id}" aria-label="${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} favorites" aria-pressed="${isSaved}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z"></path></svg>
          </button>
        </div>
        <div class="home-product-details">
          <div><h3>${product.name}</h3><p>${homeMoney.format(product.price)}</p></div>
          <button class="home-add-button" type="button" data-add-id="${product.id}" aria-label="Add ${product.name} to bag"><span aria-hidden="true">+</span><span>Add</span></button>
        </div>
      </article>`;
  }).join("");
  document.querySelector("#results-count").textContent = `${filteredProducts.length} ${filteredProducts.length === 1 ? "item" : "items"}`;
  const noResults = document.querySelector("#no-results");
  noResults.textContent = activeCategory === "Favorites" && savedItems.length === 0
    ? "No saved items yet. Tap a heart on a product to keep it here."
    : "No matches yet. Try another search.";
  noResults.hidden = filteredProducts.length > 0;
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

function animateAddToBag(product, button) {
  const bag = document.querySelector(".bag-button");
  const image = button.closest(".home-product-card")?.querySelector(".home-product-image img");
  if (!bag || !image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const start = image.getBoundingClientRect();
  const destination = bag.getBoundingClientRect();
  const startX = start.left + start.width / 2;
  const startY = start.top + start.height / 2;
  const endX = destination.left + destination.width / 2;
  const endY = destination.top + destination.height / 2;
  const flyer = document.createElement("img");
  flyer.className = "flying-product";
  flyer.src = product.image;
  flyer.alt = "";
  flyer.style.left = `${startX - 28}px`;
  flyer.style.top = `${startY - 28}px`;
  document.body.append(flyer);

  const animation = flyer.animate([
    { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
    { transform: `translate(${endX - startX}px, ${endY - startY}px) scale(.16) rotate(22deg)`, opacity: .25 },
  ], { duration: 720, easing: "cubic-bezier(.2,.8,.25,1)", fill: "forwards" });
  animation.onfinish = () => flyer.remove();

  bag.classList.remove("bag-is-added");
  void bag.offsetWidth;
  bag.classList.add("bag-is-added");
  window.setTimeout(() => bag.classList.remove("bag-is-added"), 650);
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

productSort.addEventListener("change", () => {
  sortOrder = productSort.value;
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
  const favoriteButton = event.target.closest("button[data-favorite-id]");
  if (favoriteButton) {
    const id = favoriteButton.dataset.favoriteId;
    savedItems = savedItems.includes(id)
      ? savedItems.filter((savedId) => savedId !== id)
      : [...savedItems, id];
    saveSavedItems();
    renderProducts();
    showHomeToast(savedItems.includes(id) ? "Saved to your favorites." : "Removed from your favorites.");
    return;
  }

  const button = event.target.closest("button[data-add-id]");
  if (!button) return;

  const product = catalog.find((item) => item.id === button.dataset.addId);
  if (!product) return;
  const cartItem = homeCart.find((item) => item.id === product.id);
  if (cartItem && cartItem.quantity >= 99) {
    showHomeToast("Maximum quantity reached for this item.");
    return;
  }

  animateAddToBag(product, button);
  button.classList.add("is-added");
  window.setTimeout(() => button.classList.remove("is-added"), 550);
  if (cartItem) {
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
