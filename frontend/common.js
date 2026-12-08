// Shared code used by every page

const API = "/api";

// ---------- Cart (kept in the browser's localStorage) ----------

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || {};
  } catch {
    return {};      // if the saved cart is broken, start with an empty one
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(product, qty = 1) {
  const cart = getCart();
  const current = cart[product.id] ? cart[product.id].quantity : 0;
  cart[product.id] = {
    id: product.id,
    name: product.name,
    price: product.price,
    image_url: product.image_url,
    quantity: Math.min(current + qty, 10),   // same limit as the backend
  };
  saveCart(cart);
}

function cartCount() {
  return Object.values(getCart()).reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = cartCount();
}

// ---------- Logged-in user ----------

async function getMe() {
  const res = await fetch(`${API}/me`);
  return res.ok ? res.json() : null;   // null means "not logged in"
}

async function logout() {
  await fetch(`${API}/logout`, { method: "POST" });
  location.href = "index.html";
}

// ---------- Header (the same on every page) ----------

async function renderHeader() {
  // 3 rows: thin top bar, centred logo, centred menu with a cart icon
  document.querySelector("header").innerHTML = `
    <div class="topbar">
      <span>Free shipping on every order · <em>Cash on delivery</em> available</span>
      <span class="topbar-right">
        <span id="user-area"></span>
        <a href="cart.html">Shopping Cart (<span id="cart-count">0</span>)</a>
      </span>
    </div>
    <a href="index.html" class="logo">ShopEase</a>
    <nav class="menu">
      <a href="index.html">Home</a>
      <a href="index.html#shop">Shop</a>
      <a href="orders.html">My Orders</a>
      <a href="cart.html" class="cart-icon" aria-label="Cart">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
             stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>
             <path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/></svg>
      </a>
    </nav>`;
  renderFooter();
  updateCartCount();

  const me = await getMe();
  const area = document.getElementById("user-area");
  if (me) {
    area.innerHTML = `<a href="orders.html">My orders</a>
                      <span class="hello"></span>
                      <button id="logout-btn" class="link">Log out</button>`;
    area.querySelector(".hello").textContent = `Hi, ${me.name}`;   // textContent: always plain text
    document.getElementById("logout-btn").onclick = logout;
  } else {
    area.innerHTML = `<a href="login.html">Log in</a>`;
  }
  return me;
}

// ---------- Footer (added to the end of every page) ----------

function renderFooter() {
  if (document.querySelector("footer.site-footer")) return;   // only add it once
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="footer-inner">
      <div>
        <div class="logo">ShopEase</div>
        <p>© ${new Date().getFullYear()} ShopEase. A DevOps learning project.</p>
      </div>
      <div>
        <p>Runs on Docker · AWS EC2 · Nginx · PostgreSQL</p>
        <p>Served over HTTPS at shop.vybops.com</p>
      </div>
      <div class="footer-links">
        <a href="index.html#shop">Shop</a>
        <a href="orders.html">My orders</a>
        <a href="https://github.com/aseelibnashraf/ShopEase">GitHub</a>
      </div>
    </div>`;
  document.body.appendChild(footer);
}

// ---------- Small helpers ----------

// Turn text into safe HTML, so names like "<script>" show as text instead of running
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// 4998 -> "₹4,998" (Indian number format)
function rupees(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

// A small message that pops up for 2 seconds
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.remove("hidden");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toast.classList.add("hidden"), 2000);
}