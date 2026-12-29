const CART_STORAGE_KEY = "circuit-supply-cart";
const CHECKOUT_COUPON_KEY = "circuit-supply-coupon";
const FREE_SHIPPING_THRESHOLD = 2500;
const SHIPPING_FEE = 99;
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const checkoutForm = document.querySelector("#checkout-form");
const checkoutContent = document.querySelector("#checkout-content");
const emptyCheckout = document.querySelector("#empty-checkout");
const confirmation = document.querySelector("#order-confirmation");

function readCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(savedCart)) return [];

    return savedCart
      .filter((entry) => catalog.some((product) => product.id === entry.id))
      .map((entry) => ({
        ...catalog.find((product) => product.id === entry.id),
        quantity: Number.isInteger(entry.quantity) ? Math.min(99, Math.max(1, entry.quantity)) : 1,
      }));
  } catch (error) {
    console.error("Could not read the cart for checkout.", error);
    return [];
  }
}

function readDiscount() {
  try {
    return localStorage.getItem(CHECKOUT_COUPON_KEY) === "SAVE10";
  } catch (error) {
    console.error("Could not read the saved discount.", error);
    return false;
  }
}

const items = readCart();
const itemCount = items.reduce((count, item) => count + item.quantity, 0);
const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
const discount = readDiscount() && subtotal > 0 ? Math.round(subtotal * 0.1) : 0;
const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
const total = subtotal - discount + shipping;

function renderOrder() {
  document.querySelector("#checkout-items").innerHTML = items.map((item) => `
    <div class="checkout-order-item">
      <div class="checkout-product-image"><img src="${item.image}" alt="" /></div>
      <div class="checkout-product-copy"><strong>${item.name}</strong><span>Qty ${item.quantity}</span></div>
      <strong class="checkout-product-price">${money.format(item.price * item.quantity)}</strong>
    </div>`).join("");
  document.querySelector("#checkout-item-count").textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  document.querySelector("#checkout-subtotal").textContent = money.format(subtotal);
  document.querySelector("#checkout-discount-row").hidden = discount === 0;
  document.querySelector("#checkout-discount").textContent = `−${money.format(discount)}`;
  document.querySelector("#checkout-shipping").textContent = shipping === 0 && subtotal > 0 ? "Free" : money.format(shipping);
  document.querySelector("#checkout-total").textContent = money.format(total);
  document.querySelector("#place-order-total").textContent = money.format(total);

  if (items.length === 0) {
    checkoutContent.hidden = true;
    emptyCheckout.hidden = false;
  }
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (items.length === 0 || !checkoutForm.reportValidity()) return;

  const formData = new FormData(checkoutForm);
  const orderNumber = `CS-${Date.now().toString().slice(-7)}`;
  document.querySelector("#confirmation-name").textContent = formData.get("fullName").trim();
  document.querySelector("#confirmation-email").textContent = formData.get("email").trim();
  document.querySelector("#confirmation-number").textContent = orderNumber;

  try {
    localStorage.setItem(CART_STORAGE_KEY, "[]");
    localStorage.removeItem(CHECKOUT_COUPON_KEY);
  } catch (error) {
    console.error("Could not clear the demo order from local storage.", error);
  }

  checkoutContent.hidden = true;
  confirmation.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

renderOrder();
