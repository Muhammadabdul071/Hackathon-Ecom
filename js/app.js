// js/app.js
const PRODUCT_API = "https://fakestoreapi.com/products";
const productListEl = document.getElementById("product-list");
const priceRangeEl = document.getElementById("priceRange");
const priceValueEl = document.getElementById("priceValue");
const loaderEl = document.getElementById("loader");

let allProducts = [];

// Fetch products and render
async function fetchProducts() {
  try {
    loaderEl.classList.remove("hidden");
    productListEl.classList.add("hidden");

    const res = await fetch(PRODUCT_API);
    allProducts = await res.json();
    renderProducts(allProducts);
  } catch (err) {
    console.error("Fetch error:", err);
    productListEl.innerHTML = `<p class="text-red-400 text-center">Failed to load products. Try again later.</p>`;
  } finally {
    loaderEl.classList.add("hidden");
    productListEl.classList.remove("hidden");
  }
}

// Render product cards (modern dark cards)
function renderProducts(products) {
  productListEl.innerHTML = products.map(p => `
    <div class="bg-[#111113] rounded-2xl shadow-md hover:shadow-xl transform hover:-translate-y-1 transition p-5 flex flex-col justify-between" 
         data-id="${p.id}" data-title="${escapeHtml(p.title)}" data-price="${p.price}" data-image="${p.image}">
      <div class="flex justify-center items-center h-48 mb-4">
        <img src="${p.image}" alt="${escapeHtml(p.title)}" class="h-full object-contain" onerror="this.onerror=null;this.src='assets/product-fallback.png'">
      </div>
      <div class="flex-1">
        <h4 class="text-gray-100 font-semibold mb-2 text-sm md:text-base line-clamp-2">${escapeHtml(p.title)}</h4>
        <p class="text-indigo-400 font-bold mb-4 text-lg">$${Number(p.price).toFixed(2)}</p>
      </div>
      <button class="add-to-cart-btn bg-indigo-500 hover:bg-indigo-600 text-white py-2 rounded-full w-full mt-2 shadow">🛒 Add to Cart</button>
    </div>
  `).join("");

  // attach handlers
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest("[data-id]");
      const product = {
        id: String(card.dataset.id),
        title: card.dataset.title,
        price: Number(card.dataset.price),
        image: card.dataset.image
      };
      addToCart(product);
    });
  });
}

// Add item to localStorage cart (key matches cart.js)
function addToCart(product) {
  if (!product || !product.id) return;
  const KEY = "mini_store_cart";
  const raw = localStorage.getItem(KEY);
  const cart = raw ? JSON.parse(raw) : [];

  const idx = cart.findIndex(i => String(i.id) === String(product.id));
  if (idx === -1) cart.push({ ...product, qty: 1 });
  else cart[idx].qty = (Number(cart[idx].qty) || 0) + 1;

  localStorage.setItem(KEY, JSON.stringify(cart));

  // Update badge via cart.js function (exists if cart.js loaded)
  if (typeof updateCartBadge === "function") updateCartBadge();
  else updateCartBadgeLocal();

  // small non-blocking toast
  showToast("Added to cart");
}

// Local fallback badge updater (in case cart.js didn't load)
function updateCartBadgeLocal() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const KEY = "mini_store_cart";
  const cart = JSON.parse(localStorage.getItem(KEY) || "[]");
  const count = cart.reduce((s, i) => s + (Number(i.qty) || 0), 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? "inline-block" : "none";
}

// Small toast
function showToast(text) {
  const t = document.createElement("div");
  t.textContent = text;
  t.className = "fixed bottom-6 right-6 bg-indigo-600 text-white px-4 py-2 rounded shadow";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1400);
}

// Price filter wiring
priceRangeEl?.addEventListener("input", () => {
  const max = Number(priceRangeEl.value || 1000);
  priceValueEl.textContent = `$${max}`;
  const filtered = allProducts.filter(p => Number(p.price) <= max);
  renderProducts(filtered);
});

// small helper
function escapeHtml(str='') {
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

// init
document.addEventListener("DOMContentLoaded", () => {
  fetchProducts();
  // ensure badge shows current cart size on load
  if (typeof updateCartBadge === "function") updateCartBadge(); else updateCartBadgeLocal();
});
