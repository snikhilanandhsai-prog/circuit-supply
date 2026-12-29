const FREE_SHIPPING_THRESHOLD = 2500;
const SHIPPING_FEE = 99;
const STORAGE_KEY = "circuit-supply-cart";
const COUPON_STORAGE_KEY = "circuit-supply-coupon";
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const itemContainer = document.querySelector("#cart-items");
const recommendationGrid = document.querySelector("#recommendation-grid");
const toast = document.querySelector("#toast");
let toastTimer;
let discountApplied = loadDiscount();

function loadDiscount() {
  try {
    return localStorage.getItem(COUPON_STORAGE_KEY) === "SAVE10";
  } catch (error) {
    console.warn("Could not load the saved discount.", error);
    return false;
  }
}

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(savedCart)) return [];

    return savedCart
      .filter((item) => catalog.some((product) => product.id === item.id))
      .map((item) => ({
        id: item.id,
        quantity: Number.isInteger(item.quantity) ? Math.min(99, Math.max(1, item.quantity)) : 1,
      }));
  } catch (error) {
    console.warn("Could not load the saved cart.", error);
    return [];
  }
}

let cart = loadCart();

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.warn("Could not save the cart.", error);
  }
}

function getCartDetails() {
  const items = cart.map((entry) => ({
    ...catalog.find((product) => product.id === entry.id),
    quantity: entry.quantity,
  }));
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return { items, count, subtotal, discount, shipping, total: subtotal - discount + shipping };
}

function renderItems(items) {
  if (items.length === 0) {
    itemContainer.innerHTML = `
      <div class="empty-cart">
        <span class="empty-cart-icon" aria-hidden="true">⌑</span>
        <h2>Your bag is taking a breather</h2>
        <p>Find something good to bring home below.</p>
      </div>`;
    return;
  }

  itemContainer.innerHTML = items.map((item) => `
    <article class="cart-item">
      <div class="product-cell">
        <div class="product-image"><img src="${item.image}" alt="${item.alt}" /></div>
        <div class="product-info">
          <p class="product-category">${item.category}</p>
          <h2 class="product-name">${item.name}</h2>
          <p class="product-variant">${item.variant}</p>
          <button class="remove-button" type="button" data-action="remove" data-id="${item.id}" aria-label="Remove ${item.name}">Remove</button>
        </div>
      </div>
      <div class="quantity-control" aria-label="Quantity for ${item.name}">
        <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button>
        <output>${item.quantity}</output>
        <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
      </div>
      <div class="item-total">${money.format(item.price * item.quantity)}</div>
    </article>`).join("");
}

function renderRecommendations() {
  recommendationGrid.innerHTML = recommendations.map((item) => `
    <article class="recommendation-card">
      <div class="recommendation-image">
        <img src="${item.image}" alt="${item.alt}" loading="lazy" />
        <span class="recommendation-tag">${item.tag}</span>
      </div>
      <div class="recommendation-details">
        <div>
          <h3>${item.name}</h3>
          <p>${money.format(item.price)}</p>
        </div>
        <button class="add-button" type="button" data-action="add" data-id="${item.id}" aria-label="Add ${item.name} to cart">+</button>
      </div>
    </article>`).join("");
}

function renderCart() {
  const details = getCartDetails();
  renderItems(details.items);
  document.querySelector("#header-count").textContent = details.count;
  document.querySelector("#heading-count").textContent = `(${details.count})`;
  document.querySelector("#summary-count").textContent = `${details.count} ${details.count === 1 ? "item" : "items"}`;
  document.querySelector("#subtotal").textContent = money.format(details.subtotal);
  document.querySelector("#shipping-cost").textContent = details.shipping === 0 && details.subtotal > 0
    ? "Free"
    : details.subtotal === 0 ? "—" : money.format(details.shipping);
  document.querySelector("#discount-row").hidden = details.discount === 0;
  document.querySelector("#discount-amount").textContent = `−${money.format(details.discount)}`;
  document.querySelector("#total").innerHTML = `${money.format(details.total)} <small>INR</small>`;
  document.querySelector("#shipping-copy").innerHTML = details.subtotal >= FREE_SHIPPING_THRESHOLD
    ? "You unlocked <strong>free shipping!</strong>"
    : details.subtotal === 0
      ? "Add an item to start your order."
      : `You're <strong>${money.format(FREE_SHIPPING_THRESHOLD - details.subtotal)} away</strong> from free shipping.`;
  document.querySelector("#shipping-progress").style.width = `${Math.min(100, details.subtotal / FREE_SHIPPING_THRESHOLD * 100)}%`;
  document.querySelector("#checkout-button").disabled = details.count === 0;
  saveCart();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

itemContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  if (action === "remove") {
    cart = cart.filter((entry) => entry.id !== id);
    showToast("Item removed from your bag.");
  } else if (action === "increase" && item.quantity < 99) {
    item.quantity += 1;
  } else if (action === "decrease") {
    item.quantity -= 1;
    if (item.quantity < 1) cart = cart.filter((entry) => entry.id !== id);
  }

  renderCart();
});

recommendationGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action='add']");
  if (!button) return;

  const recommended = recommendations.find((item) => item.id === button.dataset.id);
  if (!recommended) return;
  const item = cart.find((entry) => entry.id === recommended.id);
  if (item) {
    item.quantity = Math.min(99, item.quantity + 1);
  } else {
    cart.push({ id: recommended.id, quantity: 1 });
  }
  renderCart();
  showToast(`${recommended.name} added to your bag.`);
});

document.querySelector("#coupon-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#coupon");
  const message = document.querySelector("#coupon-message");
  if (input.value.trim().toUpperCase() !== "SAVE10") {
    message.textContent = "That code didn't work. Try SAVE10.";
    message.classList.add("is-error");
    return;
  }
  if (getCartDetails().subtotal === 0) {
    message.textContent = "Add an item before applying a code.";
    message.classList.add("is-error");
    return;
  }
  discountApplied = true;
  try {
    localStorage.setItem(COUPON_STORAGE_KEY, "SAVE10");
  } catch (error) {
    console.warn("Could not save the discount.", error);
  }
  message.textContent = "Nice! 10% off has been applied.";
  message.classList.remove("is-error");
  input.value = "";
  renderCart();
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  if (cart.length > 0) window.location.href = "checkout.html";
});

renderRecommendations();
renderCart();
