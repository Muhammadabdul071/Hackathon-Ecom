// ===== cart.js =====
const CART_KEY = "mini_store_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    localStorage.removeItem(CART_KEY);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// === Render Cart ===
function renderCart() {
  const list = document.getElementById("cart-list");
  const totalEl = document.getElementById("cart-total");
  const cart = getCart();

  if (!cart.length) {
    if (list) list.innerHTML = `<p class="text-gray-600 text-center">Your cart is empty.</p>`;
    if (totalEl) totalEl.textContent = "0.00";
    updateCartBadge();
    return;
  }

  list.innerHTML = cart
    .map(
      (item) => `
      <div class="flex items-center gap-4 mb-4 border-b pb-4">
        <img src="${item.image}" alt="${item.title}" class="w-20 h-20 object-contain" />
        <div class="flex-1">
          <h6 class="font-semibold">${item.title}</h6>
          <p class="text-gray-600">$${item.price.toFixed(2)}</p>
        </div>
        <div class="flex items-center gap-2">
          <button class="btn-minus px-3 py-1 rounded bg-gray-200 text-sm" data-id="${item.id}">-</button>
          <span class="px-2">${item.qty}</span>
          <button class="btn-plus px-3 py-1 rounded bg-gray-200 text-sm" data-id="${item.id}">+</button>
          <button class="btn-del ml-3 px-3 py-1 rounded border text-sm" data-id="${item.id}">🗑️</button>
        </div>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".btn-plus").forEach((b) =>
    b.addEventListener("click", () => changeQty(b.dataset.id, 1))
  );
  document.querySelectorAll(".btn-minus").forEach((b) =>
    b.addEventListener("click", () => changeQty(b.dataset.id, -1))
  );
  document.querySelectorAll(".btn-del").forEach((b) =>
    b.addEventListener("click", () => removeItem(b.dataset.id))
  );

  updateTotal();
  updateCartBadge();
}

// === Change Qty ===
function changeQty(id, delta) {
  let cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);

  saveCart(cart);
  renderCart();
}

// === Remove Item ===
function removeItem(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
  renderCart();
}

// === Total ===
function updateTotal() {
  const totalEl = document.getElementById("cart-total");
  const total = getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
  if (totalEl) totalEl.textContent = total.toFixed(2);
}

// === Badge (shared) ===
function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;

  const cart = getCart();
  const count = cart.reduce((sum, i) => sum + (i.qty || 0), 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? "inline-block" : "none";
}

// === On load ===
document.addEventListener("DOMContentLoaded", () => {
  renderCart();
});
