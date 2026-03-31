/* ============================================================
   ElecHub — app.js
   Electronic Components Store — All Interactive Logic
   ============================================================ */

'use strict';
// ---- GEMINI API KEY — điền key của bạn vào đây ----
window._aiApiKey = 'AIzaSyBcGRSDug5GzqjnNCqevsyzjckeeqATlrc';

// ============================================================
// DATABASE — localStorage-backed product store
// ============================================================

const DB_KEY      = 'elechub_products';
const DB_IMG_KEY  = 'elechub_images'; // productId -> base64 image

// ---- Local product images (cycled if more products than images) ----
const LOCAL_IMGS = [
  'image/img_1_1731987870070.jpg',
  'image/img_3_1731987907069.jpg',
  'image/img_4_1731987934131.jpg',
  'image/img_5_1731987948505.jpg',
  'image/img_6_1731987957667.jpg',
  'image/img_7_1731987967218.jpg',
  'image/img_8_1731987975601.jpg',
  'image/img_9_1731987983529.jpg',
];

function getProductImg(p) {
  // Admin-uploaded base64 takes priority
  const b64 = dbGetImage(p.id);
  if (b64) return b64;
  // Cycle through local images by product index
  const idx = (p.id - 1) % LOCAL_IMGS.length;
  return LOCAL_IMGS[idx];
}

const DEFAULT_PRODUCTS = [
  { id: 1,  name: 'Arduino Uno R3 — Most popular microcontroller board', price: 12.99, oldPrice: 21.99, icon: '🤖', badge: 'badge-sale', sold: '2.4K', soldNum: 2400, category: 'microcontroller', section: 'flash', rating: 4.8, reviews: 1240, desc: 'The Arduino Uno R3 is the classic 8-bit microcontroller board based on ATmega328P. Ideal for beginners and experienced makers alike. Features 14 digital I/O pins, 6 analog inputs, USB connectivity, and a 16 MHz crystal oscillator.', sku: 'ARD-UNO-R3', stock: 145 },
  { id: 2,  name: 'ESP32 DevKit V1 — Built-in WiFi + Bluetooth', price: 17.50, oldPrice: 26.00, icon: '📡', badge: 'badge-hot',  sold: '5.8K', soldNum: 5800, category: 'microcontroller', section: 'flash', rating: 4.9, reviews: 3200, desc: 'The ESP32 DevKit V1 packs a dual-core 240 MHz processor, 802.11 b/g/n WiFi, and Bluetooth 4.2 into a compact form. Perfect for IoT projects, smart home automation, and wireless sensor nodes.', sku: 'ESP32-DK-V1', stock: 320 },
  { id: 3,  name: 'LCD 1602 I2C — 16×2 Character Display Module', price: 6.99,  oldPrice: 9.40,  icon: '🖥️', badge: 'badge-sale', sold: '3.1K', soldNum: 3100, category: 'display',        section: 'flash', rating: 4.6, reviews: 890,  desc: 'Blue backlight 16×2 LCD with I2C backpack interface. Only requires 2 wires (SDA/SCL) to communicate. Adjustable contrast via on-board potentiometer. Compatible with all Arduino and ESP boards.', sku: 'LCD-1602-I2C', stock: 200 },
  { id: 4,  name: 'DHT22 — High-precision Temperature & Humidity Sensor', price: 8.99, oldPrice: 13.60, icon: '🌡️', badge: 'badge-new',  sold: '1.9K', soldNum: 1900, category: 'sensor',        section: 'flash', rating: 4.7, reviews: 670,  desc: 'The DHT22 (AM2302) delivers ±0.5°C temperature accuracy and ±2–5% humidity accuracy. Single-wire digital interface. Operating range: -40 to +80°C, 0–100% RH. Ideal for environmental monitoring projects.', sku: 'DHT22-AM2302', stock: 88 },
  { id: 5,  name: 'TP4056 Li-Ion Battery Charger Module with Protection', price: 2.40, oldPrice: 3.00,  icon: '🔋', badge: 'badge-sale', sold: '7.2K', soldNum: 7200, category: 'power',          section: 'flash', rating: 4.5, reviews: 2100, desc: 'Complete Li-Ion charging solution with over-charge, over-discharge, and short-circuit protection. Charges at 1A via micro-USB. Status LEDs for charge indication. Perfect for portable device projects.', sku: 'TP4056-MOD', stock: 500 },
  { id: 6,  name: 'SG90 9g Micro Servo Motor for Robotics Projects', price: 4.99,  oldPrice: 7.60,  icon: '⚙️', badge: 'badge-hot',  sold: '4.6K', soldNum: 4600, category: 'tools',          section: 'flash', rating: 4.4, reviews: 1560, desc: 'Lightweight 9g servo with 180° rotation range. Stall torque: 1.8 kg·cm at 4.8V. Speed: 0.1 sec/60° at 4.8V. Includes mounting hardware and 3 servo horns. Great for robotic arms, RC planes, and pan-tilt mounts.', sku: 'SERVO-SG90', stock: 230 },
  { id: 7,  name: 'Raspberry Pi 5 — 8GB RAM Latest Generation', price: 79.99, oldPrice: null,  icon: '🖨️', badge: 'badge-new',  sold: '320',  soldNum: 320,  category: 'microcontroller', section: 'new', rating: 5.0, reviews: 420,  desc: 'The most powerful Raspberry Pi yet. Quad-core Cortex-A76 processor at 2.4 GHz, 8GB LPDDR4X RAM, PCIe 2.0 connector, dual 4K display output, and significantly faster I/O. Runs full Linux desktop flawlessly.', sku: 'RPI5-8GB', stock: 42 },
  { id: 8,  name: 'OV5640 5MP Camera Module for ESP32-CAM', price: 18.99, oldPrice: 24.00, icon: '📷', badge: 'badge-new',  sold: '890',  soldNum: 890,  category: 'rf-module',       section: 'new', rating: 4.3, reviews: 310,  desc: '5 megapixel OV5640 CMOS image sensor with 24-pin FPC connector. Supports up to 2592×1944 resolution, auto-focus, and auto-exposure. Direct replacement for the stock OV2640 on ESP32-CAM boards with higher quality output.', sku: 'OV5640-CAM', stock: 65 },
  { id: 9,  name: 'WS2812B RGB LED Strip 60 LEDs/m IP67 Waterproof', price: 36.99, oldPrice: null,  icon: '🌈', badge: 'badge-new',  sold: '1.2K', soldNum: 1200, category: 'led',            section: 'new', rating: 4.8, reviews: 740,  desc: 'Individually addressable RGB LED strip with built-in WS2812B driver IC per LED. 60 LEDs/m on 5V. IP67 rated for outdoor use. 16 million colors, 256 brightness levels. Fully compatible with FastLED and Adafruit NeoPixel libraries.', sku: 'WS2812B-IP67-60', stock: 75 },
  { id: 10, name: 'DFPlayer Mini MP3 Module with 8Ω 3W Speaker', price: 8.40,  oldPrice: 11.60, icon: '🔊', badge: 'badge-new',  sold: '650',  soldNum: 650,  category: 'component',      section: 'new', rating: 4.2, reviews: 280,  desc: 'Compact MP3 player module supporting micro SD cards up to 32GB. FAT16/FAT32 file system. Built-in 3W amp for direct speaker drive. Controlled via UART serial. Supports MP3, WAV, WMA formats. Great for sound effects in projects.', sku: 'DFPLAYER-MINI', stock: 110 },
  { id: 11, name: 'STM32F103C8T6 Blue Pill — ARM Cortex-M3', price: 10.99, oldPrice: null,  icon: '🤖', badge: 'badge-new',  sold: '480',  soldNum: 480,  category: 'microcontroller', section: 'new', rating: 4.6, reviews: 390,  desc: 'The iconic "Blue Pill" development board with 72 MHz ARM Cortex-M3 core, 64KB flash, 20KB SRAM. Native USB support, 37 GPIO pins, 10 timers, 2 SPI, 3 UART, 2 I2C. Excellent choice for performance-sensitive embedded projects.', sku: 'STM32-BLUEPILL', stock: 95 },
  { id: 12, name: 'OLED 0.96" 128×64 SSD1306 I2C Display Module', price: 7.60,  oldPrice: 10.00, icon: '📱', badge: 'badge-new',  sold: '2.1K', soldNum: 2100, category: 'display',        section: 'new', rating: 4.7, reviews: 1100, desc: 'Ultra-compact 0.96" OLED display with 128×64 pixel resolution. Self-luminous — no backlight needed. SSD1306 driver via I2C (address 0x3C). Crisp contrast with wide viewing angle. 3.3V or 5V compatible. Great for status displays.', sku: 'OLED-096-I2C', stock: 180 },
];

// ---- DB functions ----
function dbLoad() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function dbSave(data) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(data)); } catch(e) { console.warn('DB save failed', e); }
}

function dbLoadImages() {
  try {
    const raw = localStorage.getItem(DB_IMG_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function dbSaveImage(productId, base64) {
  try {
    const imgs = dbLoadImages();
    imgs[productId] = base64;
    localStorage.setItem(DB_IMG_KEY, JSON.stringify(imgs));
  } catch(e) { console.warn('Image save failed', e); }
}

function dbGetImage(productId) {
  const imgs = dbLoadImages();
  return imgs[productId] || null;
}

// ---- Init products from DB or defaults ----
let products = dbLoad() || DEFAULT_PRODUCTS;
if (!dbLoad()) dbSave(products); // seed on first run

// ---- Pending image for new product ----
let pendingImageBase64 = null;

let cart        = [];
let wishlist    = new Set();
let currentUser = null;
let users       = [{ username: 'admin', password: '123456', name: 'Admin User', isAdmin: true }];

// ============================================================
// UTILITIES
// ============================================================

function formatPrice(n) {
  if (!n && n !== 0) return '';
  return '$' + n.toFixed(2);
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || '💬'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

// ============================================================
// PRODUCT RENDERING
// ============================================================

function createProductCard(p, forScroll = false) {
  const discount  = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const badgeText = p.badge === 'badge-new' ? 'NEW' : p.badge === 'badge-hot' ? 'HOT' : `-${discount}%`;
  const badgeHtml = p.badge ? `<span class="badge ${p.badge}">${badgeText}</span>` : '';
  const wishlisted = wishlist.has(p.id) ? 'active' : '';
  const img = getProductImg(p);
  const imgHtml = `<img src="${img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">`;
  return `
    <div class="product-card" data-id="${p.id}" onclick="openProductPage(${p.id})">
      <div class="product-img">
        ${imgHtml}
        ${badgeHtml}
        <button class="wishlist-btn ${wishlisted}" onclick="toggleWishlist(event,${p.id})" title="Wishlist">♥</button>
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-price">
          <span class="price-current">${formatPrice(p.price)}</span>
          ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ''}
          ${discount ? `<span class="price-discount">-${discount}%</span>` : ''}
        </div>
      </div>
      <div class="product-footer">
        <span class="product-sold">Sold ${p.sold || '0'}</span>
        <button class="add-cart-btn" onclick="addToCart(event,${p.id})">+ Cart</button>
      </div>
    </div>`;
}

function renderScrollSection(containerId, section) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const items = products.filter(p => p.section === section);
  el.innerHTML = items.map(p => createProductCard(p, true)).join('');
  initDragScroll(el);
}

function renderAllProducts() {
  renderScrollSection('flashScroll', 'flash');
  renderScrollSection('newScroll', 'new');
  // Refresh all-products page if open
  if (document.getElementById('allProductsPage')?.style.display !== 'none') {
    apFilter();
  }
}

// ============================================================
// SCROLL BUTTONS
// ============================================================

function scrollProducts(id, dir) {
  const el = document.getElementById(id);
  if (el) el.scrollBy({ left: dir * 440, behavior: 'smooth' });
}

// ============================================================
// DRAG TO SCROLL (mouse)
// ============================================================

function initDragScroll(el) {
  let isDown = false, startX, scrollLeft;
  el.addEventListener('mousedown', e => {
    isDown = true;
    el.style.cursor = 'grabbing';
    startX    = e.pageX - el.offsetLeft;
    scrollLeft = el.scrollLeft;
  });
  el.addEventListener('mouseleave', () => { isDown = false; el.style.cursor = ''; });
  el.addEventListener('mouseup',    () => { isDown = false; el.style.cursor = ''; });
  el.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    el.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });
}

// ============================================================
// CART
// ============================================================

function addToCart(e, id) {
  e.stopPropagation();
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...p, qty: 1 });
  updateCartUI();
  showToast(`🛒 "${p.name.slice(0, 32)}..." added to cart`, 'success');
  const badge = document.getElementById('cartBadge');
  badge.style.transform = 'scale(1.5)';
  setTimeout(() => (badge.style.transform = ''), 200);
}

function updateCartUI() {
  const total = cart.reduce((s, x) => s + x.qty, 0);
  document.getElementById('cartBadge').textContent = total;
  const ap = document.getElementById('apCartCount');
  if (ap) ap.textContent = total;
  renderCartItems();
}

function renderCartItems() {
  const el     = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  if (!cart.length) {
    el.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <div style="font-weight:600;margin-bottom:6px;">Your cart is empty</div>
        <div style="font-size:12px;">Browse our products and add items to your cart</div>
      </div>`;
    footer.style.display = 'none';
    return;
  }
  footer.style.display = 'block';
  el.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-icon">${item.icon || '📦'}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${item.id},-1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id},1)">+</button>
          <button class="cart-remove" onclick="removeFromCart(${item.id})" style="margin-left:auto;" title="Remove">🗑️</button>
        </div>
      </div>
    </div>`).join('');
  const totalPrice = cart.reduce((s, x) => s + x.price * x.qty, 0);
  document.getElementById('cartTotalPrice').textContent = formatPrice(totalPrice);
}

function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  updateCartUI();
  showToast('🗑️ Item removed from cart', 'info');
}

function openCart() {
  document.getElementById('cartPanel').classList.add('open');
  document.getElementById('cartOverlay').style.display = 'block';
  renderCartItems();
}

function closeCart() {
  document.getElementById('cartPanel').classList.remove('open');
  document.getElementById('cartOverlay').style.display = 'none';
}

function checkout() {
  if (!currentUser) {
    closeCart();
    openModal('authModal');
    showToast('⚠️ Please sign in to complete your purchase', 'info');
    return;
  }
  showToast('🎉 Order placed successfully! Thank you for shopping at ElecHub.', 'success');
  cart = [];
  updateCartUI();
  closeCart();
}

// ============================================================
// WISHLIST
// ============================================================

function toggleWishlist(e, id) {
  e.stopPropagation();
  if (wishlist.has(id)) {
    wishlist.delete(id);
    showToast('💔 Removed from wishlist', 'info');
  } else {
    wishlist.add(id);
    showToast('❤️ Added to wishlist', 'success');
  }
  const c = document.getElementById('wishlistCount');
  c.textContent    = wishlist.size;
  c.style.display  = wishlist.size > 0 ? 'inline-flex' : 'none';
  renderAllProducts();
}

// ============================================================
// WISHLIST PANEL
// ============================================================
function openWishlist() {
  renderWishlistItems();
  document.getElementById('wishlistPanel').classList.add('open');
  document.getElementById('wishlistOverlay').style.display = 'block';
}

function closeWishlist() {
  document.getElementById('wishlistPanel').classList.remove('open');
  document.getElementById('wishlistOverlay').style.display = 'none';
}

function renderWishlistItems() {
  const el = document.getElementById('wishlistItems');
  if (!wishlist.size) {
    el.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">❤️</div>
        <div style="font-weight:600;margin-bottom:6px;">Your wishlist is empty</div>
        <div style="font-size:12px;">Click the ♥ button on any product to save it here</div>
      </div>`;
    return;
  }
  const items = products.filter(p => wishlist.has(p.id));
  el.innerHTML = items.map(item => `
    <div class="cart-item">
      <div class="cart-item-icon">${item.icon || '📦'}</div>
      <div class="cart-item-info">
        <div class="cart-item-name" style="cursor:pointer;" onclick="closeWishlist();openProductPage(${item.id})">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)}</div>
        <div class="cart-item-qty" style="gap:8px;">
          <button class="add-cart-btn" style="font-size:11px;padding:4px 10px;" onclick="addToCartFromWishlist(${item.id})">🛒 Add to Cart</button>
          <button class="cart-remove" onclick="removeFromWishlist(${item.id})" title="Remove" style="margin-left:auto;">🗑️</button>
        </div>
      </div>
    </div>`).join('');
}

function addToCartFromWishlist(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...p, qty: 1 });
  updateCartUI();
  showToast(`🛒 "${p.name.slice(0, 32)}..." added to cart`, 'success');
}

function removeFromWishlist(id) {
  wishlist.delete(id);
  const c = document.getElementById('wishlistCount');
  c.textContent   = wishlist.size;
  c.style.display = wishlist.size > 0 ? 'inline-flex' : 'none';
  renderWishlistItems();
  renderAllProducts();
  showToast('💔 Removed from wishlist', 'info');
}

// ============================================================
// CATEGORY VIEW — opens inline below category row
// ============================================================

const CATEGORY_NAMES = {
  'microcontroller': '🤖 Microcontrollers',
  'sensor':          '📡 Sensors',
  'rf-module':       '📟 RF Modules',
  'power':           '🔋 Power & Battery',
  'display':         '🖥️ Displays',
  'component':       '⚡ Electronic Components',
  'connector':       '🔌 Connectors',
  'tools':           '🛠 Tools & Equipment',
  'kit':             '📚 Starter Kits',
  'led':             '💡 LEDs & Lighting',
  'audio':           '🔊 Audio Modules',
  'motor':           '⚙️ Motors & Actuators',
};

let activeCatKey = null;

function openCategoryView(e, cat) {
  if (e) e.preventDefault();
  activeCatKey = cat;

  // Highlight active cat card
  document.querySelectorAll('.cat-card').forEach(c => {
    c.classList.toggle('active', c.dataset.cat === cat);
  });

  const results  = products.filter(p => p.category === cat);
  const grid     = document.getElementById('catViewGrid');
  const titleEl  = document.getElementById('catViewTitle');
  const catView  = document.getElementById('catView');

  titleEl.textContent = (CATEGORY_NAMES[cat] || cat) + ` — ${results.length} products`;

  if (!results.length) {
    grid.innerHTML = `
      <div class="cat-no-products">
        <div class="no-icon">📭</div>
        <div>No products found in this category yet.</div>
        <div style="font-size:13px;margin-top:8px;">Check back soon or browse another category.</div>
      </div>`;
  } else {
    grid.innerHTML = results.map(p => createProductCard(p)).join('');
  }

  // Show panel with animation
  catView.style.display = 'block';
  catView.style.animation = 'none';
  catView.offsetHeight; // reflow
  catView.style.animation = '';

  // Scroll with offset to account for sticky header + nav
  setTimeout(() => {
    const el = document.getElementById('categories');
    const headerH = (document.querySelector('header')?.offsetHeight || 72)
                  + (document.querySelector('nav')?.offsetHeight || 46);
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  }, 80);
}

function closeCategoryView(e) {
  if (e) e.preventDefault();
  activeCatKey = null;
  document.getElementById('catView').style.display = 'none';
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
}

// ============================================================
// CATEGORY SCROLL — nav buttons
// ============================================================

function scrollCats(dir) {
  const el = document.getElementById('catScroll');
  if (el) el.scrollBy({ left: dir * 360, behavior: 'smooth' });
}

// Init drag scroll on cat-scroll
function initCatScroll() {
  const el = document.getElementById('catScroll');
  if (!el) return;
  initDragScroll(el);
}

// ============================================================
// SEARCH — update to use openCategoryView results inline
// ============================================================

function handleSearch(q) {
  const dropdown = document.getElementById('searchDropdown');
  if (!q.trim()) { dropdown.classList.remove('show'); return; }
  const results = products.filter(p => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  if (!results.length) {
    dropdown.innerHTML = `<div class="search-no-result">😔 No products found matching your search</div>`;
  } else {
    dropdown.innerHTML = results.map(p => `
      <div class="search-result-item" onclick="openProductDetail(${p.id});document.getElementById('searchDropdown').classList.remove('show');">
        <div class="search-result-icon">${p.icon}</div>
        <div style="flex:1;">
          <div class="search-result-name">${p.name}</div>
          <div class="search-result-price">${formatPrice(p.price)}</div>
        </div>
        <button style="background:linear-gradient(135deg,var(--accent),#0080ff);border:none;color:#000;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;" onclick="event.stopPropagation();addToCart(event,${p.id});document.getElementById('searchDropdown').classList.remove('show');">+ Cart</button>
      </div>`).join('');
  }
  dropdown.classList.add('show');
}

function doSearch() {
  const q = document.getElementById('searchInput').value.trim();
  document.getElementById('searchDropdown').classList.remove('show');
  if (!q) return;
  const results = products.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
  // show results in a temporary category view
  const grid    = document.getElementById('catViewGrid');
  const titleEl = document.getElementById('catViewTitle');
  const catView = document.getElementById('catView');
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
  titleEl.textContent = `🔍 Search: "${q}" — ${results.length} results`;
  grid.innerHTML = results.length
    ? results.map(p => createProductCard(p)).join('')
    : `<div class="cat-no-products"><div class="no-icon">🔍</div><div>No results for "${q}".</div></div>`;
  catView.style.display = 'block';
  setTimeout(() => {
    const el = document.getElementById('categories');
    const headerH = (document.querySelector('header')?.offsetHeight || 72)
                  + (document.querySelector('nav')?.offsetHeight || 46);
    const top = el.getBoundingClientRect().top + window.scrollY - headerH - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  }, 80);
}

// ============================================================
// PRODUCT PAGE — full-screen overlay (replaces modal)
// ============================================================

function openProductPage(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  const discount   = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const badgeText  = p.badge === 'badge-new' ? 'NEW' : p.badge === 'badge-hot' ? 'HOT' : `-${discount}%`;
  const badgeHtml  = p.badge ? `<span class="badge ${p.badge}" style="position:static;font-size:12px;">${badgeText}</span>` : '';
  const wishlisted = wishlist.has(p.id) ? 'active' : '';
  const inStock    = (p.stock || 0) > 0;
  const stockColor = p.stock > 50 ? 'var(--accent3)' : p.stock > 10 ? '#ffd700' : '#ff3b30';
  const catName    = CATEGORY_NAMES[p.category] || p.category || '—';
  const img        = getProductImg(p);
  const soldNum    = p.soldNum || parseInt(String(p.sold || '0').replace(/[^0-9]/g,'')) || 0;

  // Image display
  const imgSection = `<img src="${img}" alt="${p.name}" class="pdp-img-real">`;

  // Stock bar %
  const maxStock = (p.stock || 0) + soldNum;
  const stockPct = maxStock > 0 ? Math.round((p.stock / maxStock) * 100) : 0;

  document.getElementById('pdpBreadcrumb').textContent = `Home / ${catName.replace(/[^\w\s&]/g,'')} / ${p.name.slice(0,30)}...`;
  document.getElementById('pdpCartCount').textContent = cart.reduce((s,x)=>s+x.qty,0);

  document.getElementById('pdpBody').innerHTML = `
    <div class="pdp-container">
      <!-- Left: image -->
      <div class="pdp-left">
        <div class="pdp-img-wrap">
          ${imgSection}
          <div class="pdp-badge-row">${badgeHtml}</div>
        </div>
        <!-- Thumbnails placeholder (same image for now) -->
        <div class="pdp-thumbs"><img src="${img}" class="pdp-thumb active" alt=""></div>
      </div>

      <!-- Right: info -->
      <div class="pdp-right">
        <div class="pdp-cat-tag">${catName}</div>
        <h1 class="pdp-title">${p.name}</h1>

        <div class="pdp-rating-row">
          <span class="pd-stars">${'★'.repeat(Math.round(p.rating||4))}</span>
          <span style="font-size:14px;font-weight:700;color:var(--accent)">${(p.rating||4).toFixed(1)}</span>
          <span style="font-size:13px;color:var(--muted)">(${(p.reviews||0).toLocaleString()} reviews)</span>
        </div>

        <div class="pdp-price-block">
          <span class="pdp-price-main">${formatPrice(p.price)}</span>
          ${p.oldPrice ? `<span class="pdp-price-old">${formatPrice(p.oldPrice)}</span>` : ''}
          ${discount ? `<span class="pd-discount">-${discount}% OFF</span>` : ''}
        </div>

        <!-- Stats cards -->
        <div class="pdp-stats-grid">
          <div class="pdp-stat-card">
            <div class="pdp-stat-icon">🔥</div>
            <div class="pdp-stat-label">Sold</div>
            <div class="pdp-stat-val" style="color:var(--accent2)">${p.sold || '0'}</div>
          </div>
          <div class="pdp-stat-card">
            <div class="pdp-stat-icon">📦</div>
            <div class="pdp-stat-label">In Stock</div>
            <div class="pdp-stat-val" style="color:${stockColor}">${inStock ? p.stock : 0}</div>
          </div>
          <div class="pdp-stat-card">
            <div class="pdp-stat-icon">⭐</div>
            <div class="pdp-stat-label">Rating</div>
            <div class="pdp-stat-val" style="color:#ffd700">${(p.rating||4).toFixed(1)}/5</div>
          </div>
          <div class="pdp-stat-card">
            <div class="pdp-stat-icon">🏷️</div>
            <div class="pdp-stat-label">SKU</div>
            <div class="pdp-stat-val" style="font-size:11px">${p.sku || '—'}</div>
          </div>
        </div>

        <!-- Stock bar -->
        <div class="pdp-stock-bar-wrap">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:6px;">
            <span>Stock Status</span>
            <span style="color:${stockColor};font-weight:700;">${inStock ? `${p.stock} units left` : '❌ Out of Stock'}</span>
          </div>
          <div class="pdp-stock-track">
            <div class="pdp-stock-fill" style="width:${stockPct}%;background:${stockColor};"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:4px;">
            <span>Sold: ${soldNum.toLocaleString()}</span>
            <span>Total: ${maxStock.toLocaleString()}</span>
          </div>
        </div>

        ${p.desc ? `<div class="pdp-desc"><div class="pdp-desc-title">📋 Product Description</div><p>${p.desc}</p></div>` : ''}

        <div class="pdp-actions">
          <div class="pdp-qty-wrap">
            <button class="qty-btn" onclick="pdpQtyChange(-1)">−</button>
            <span class="qty-num" id="pdpQty">1</span>
            <button class="qty-btn" onclick="pdpQtyChange(1)">+</button>
          </div>
          <button class="pd-cart-btn" style="flex:1;" onclick="pdpAddToCart(${p.id})">
            🛒 Add to Cart — ${formatPrice(p.price)}
          </button>
          <button class="pd-wish-btn ${wishlisted}" id="pdWishBtn" onclick="toggleWishlist(event,${p.id});this.classList.toggle('active')" title="Wishlist">♥</button>
        </div>

        <div class="pdp-info-row">
          <span>🚚 Nationwide Shipping</span>
          <span>✅ 100% Genuine Parts</span>
          <span>↩️ 30-Day Returns</span>
        </div>
      </div>
    </div>`;

  // Show page
  document.getElementById('productPage').style.display = 'block';
  document.body.style.overflow = 'hidden';
  document.getElementById('productPage').scrollTop = 0;
}

function closeProductPage() {
  document.getElementById('productPage').style.display = 'none';
  document.body.style.overflow = '';
}

let pdpQty = 1;
function pdpQtyChange(delta) {
  pdpQty = Math.max(1, pdpQty + delta);
  const el = document.getElementById('pdpQty');
  if (el) el.textContent = pdpQty;
}

function pdpAddToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty += pdpQty;
  else cart.push({ ...p, qty: pdpQty });
  updateCartUI();
  document.getElementById('pdpCartCount').textContent = cart.reduce((s,x)=>s+x.qty,0);
  showToast(`🛒 Added ${pdpQty} × "${p.name.slice(0,28)}..."`, 'success');
  pdpQty = 1;
  const el = document.getElementById('pdpQty');
  if (el) el.textContent = 1;
  const badge = document.getElementById('cartBadge');
  badge.style.transform = 'scale(1.5)';
  setTimeout(() => (badge.style.transform = ''), 200);
}

// Keep old openProductDetail as alias (for search results etc.)
function openProductDetail(id) { openProductPage(id); }

// ============================================================
// MODALS
// ============================================================

function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
}

document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) closeModal(el.id); });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(el => closeModal(el.id));
  }
});

// ============================================================
// AUTH — LOGIN / REGISTER
// ============================================================

function switchTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('loginForm').style.display    = isLogin ? 'block' : 'none';
  document.getElementById('registerForm').style.display = isLogin ? 'none'  : 'block';
  document.getElementById('tabLogin').classList.toggle('active', isLogin);
  document.getElementById('tabRegister').classList.toggle('active', !isLogin);
  document.getElementById('authTitle').textContent = isLogin ? '⚡ Sign In' : '✨ Create Account';
  document.getElementById('authSub').textContent   = isLogin ? 'Welcome back to ElecHub!' : 'Join the ElecHub community today!';
}

function doLogin() {
  const u    = document.getElementById('loginUser').value.trim();
  const p    = document.getElementById('loginPass').value;
  const errEl = document.getElementById('loginError');
  const user  = users.find(x => (x.username === u || x.email === u) && x.password === p);
  if (!user) {
    errEl.classList.add('show');
    document.getElementById('loginPass').style.borderColor = '#ff3b30';
    return;
  }
  errEl.classList.remove('show');
  document.getElementById('loginPass').style.borderColor = '';
  currentUser = user;
  closeModal('authModal');
  updateAuthUI();
  showToast(`👋 Welcome back, ${user.name || user.username}!`, 'success');
  if (user.isAdmin) {
    document.getElementById('adminFab').classList.add('show');
    const lbl = document.getElementById('adminFabLabel');
    if (lbl) lbl.style.display = 'block';
  }
}

function doRegister() {
  const fn       = document.getElementById('regFirstName').value.trim();
  const ln       = document.getElementById('regLastName').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const pass     = document.getElementById('regPass').value;
  let valid = true;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById('emailError').classList.add('show'); valid = false;
  } else {
    document.getElementById('emailError').classList.remove('show');
  }
  if (pass.length < 6) {
    document.getElementById('passError').classList.add('show'); valid = false;
  } else {
    document.getElementById('passError').classList.remove('show');
  }
  if (!valid) return;

  const newUser = { username, password: pass, email, name: `${fn} ${ln}`.trim(), isAdmin: false };
  users.push(newUser);
  document.getElementById('regSuccess').classList.add('show');
  setTimeout(() => {
    document.getElementById('regSuccess').classList.remove('show');
    currentUser = newUser;
    closeModal('authModal');
    updateAuthUI();
    showToast(`🎉 Account created! Welcome, ${newUser.name}!`, 'success');
  }, 1500);
}

function updateAuthUI() {
  const el = document.getElementById('topbarAuth');
  const fab = document.getElementById('adminFab');
  const fabLabel = document.getElementById('adminFabLabel');
  if (currentUser) {
    el.innerHTML = `
      <span style="color:var(--text);">👤 ${currentUser.name || currentUser.username}</span>
      &nbsp;
      <a onclick="logout()" style="color:#ff3b30;cursor:pointer;">Sign Out</a>`;
    if (currentUser.isAdmin) {
      fab.classList.add('show');
      if (fabLabel) fabLabel.style.display = 'block';
    }
  } else {
    el.innerHTML = `
      <a onclick="openModal('authModal')">Register</a>
      <a onclick="openModal('authModal')" style="margin-left:0;">Sign In</a>`;
    fab.classList.remove('show');
    if (fabLabel) fabLabel.style.display = 'none';
  }
}

function logout() {
  currentUser = null;
  updateAuthUI();
  showToast('👋 You have been signed out', 'info');
}

// ============================================================
// IMAGE UPLOAD HANDLER
// ============================================================

function handleImageUpload(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('❌ Image too large (max 5MB)', 'error'); return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    pendingImageBase64 = e.target.result;
    const thumb = document.getElementById('imgPreviewThumb');
    const area  = document.getElementById('imgUploadArea');
    thumb.src = pendingImageBase64;
    thumb.style.display = 'block';
    area.querySelector('.img-upload-icon').textContent = '✅';
    area.querySelector('.img-upload-text').textContent = file.name;
  };
  reader.readAsDataURL(file);
}

// ============================================================
// ADD PRODUCT (Admin)
// ============================================================

let previewTimeout;
['pName','pPrice','pOldPrice','pIcon','pSold'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => {
    clearTimeout(previewTimeout);
    previewTimeout = setTimeout(updatePreview, 200);
  });
});
const _pBadge = document.getElementById('pBadge');
if (_pBadge) _pBadge.addEventListener('change', updatePreview);
const _pCat = document.getElementById('pCategory');
if (_pCat) _pCat.addEventListener('change', updatePreview);

function updatePreview() {
  const name     = document.getElementById('pName').value     || 'Product Name';
  const price    = parseFloat(document.getElementById('pPrice').value)    || 0;
  const oldPrice = parseFloat(document.getElementById('pOldPrice').value) || 0;
  const icon     = document.getElementById('pIcon').value     || '📦';
  const badge    = document.getElementById('pBadge').value;
  const sold     = document.getElementById('pSold').value     || '0';
  const discount = oldPrice && price ? Math.round((1 - price / oldPrice) * 100) : 0;
  const badgeText = badge === 'badge-new' ? 'NEW' : badge === 'badge-hot' ? 'HOT' : `-${discount}%`;
  const badgeHtml = badge ? `<span class="badge ${badge}" style="position:absolute;top:10px;left:10px;">${badgeText}</span>` : '';

  document.getElementById('productPreview').innerHTML = `
    <div class="product-card" style="pointer-events:none;">
      <div class="product-img"><span style="font-size:44px;">${icon}</span>${badgeHtml}</div>
      <div class="product-body">
        <div class="product-name">${name}</div>
        <div class="product-price">
          <span class="price-current">${formatPrice(price) || '$0.00'}</span>
          ${oldPrice ? `<span class="price-old">${formatPrice(oldPrice)}</span>` : ''}
        </div>
      </div>
      <div class="product-footer">
        <span class="product-sold">Sold ${sold}</span>
        <button class="add-cart-btn" style="pointer-events:none;">+ Cart</button>
      </div>
    </div>`;
}

function doAddProduct() {
  const name = document.getElementById('pName').value.trim();
  const price = parseFloat(document.getElementById('pPrice').value);
  if (!name) { document.getElementById('pNameError').classList.add('show'); return; }
  document.getElementById('pNameError').classList.remove('show');

  const newId = Date.now();
  const soldVal = document.getElementById('pSold').value || '0';
  const newProduct = {
    id:       newId,
    name,
    price:    price || 0,
    oldPrice: parseFloat(document.getElementById('pOldPrice').value) || null,
    icon:     document.getElementById('pIcon').value     || '📦',
    badge:    document.getElementById('pBadge').value,
    sold:     soldVal,
    soldNum:  parseInt(soldVal.replace(/[^0-9]/g,'')) || 0,
    category: document.getElementById('pCategory').value,
    section:  'new',
    desc:     document.getElementById('pDesc').value.trim(),
    stock:    parseInt(document.getElementById('pStock').value) || 0,
    sku:      document.getElementById('pSku').value.trim() || `PROD-${newId.toString().slice(-5)}`,
    rating:   4.5,
    reviews:  0,
  };

  // Save image if uploaded
  if (pendingImageBase64) {
    dbSaveImage(newId, pendingImageBase64);
    pendingImageBase64 = null;
  }

  products.unshift(newProduct);
  dbSave(products);  // persist to localStorage
  renderAllProducts();
  closeModal('addProductModal');
  showToast(`✅ "${name.slice(0, 30)}..." has been added to catalog!`, 'success');

  // Reset form
  ['pName','pPrice','pOldPrice','pIcon','pSold','pDesc','pStock','pSku'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('pBadge').value    = '';
  document.getElementById('productPreview').innerHTML = '';
  const thumb = document.getElementById('imgPreviewThumb');
  thumb.src = ''; thumb.style.display = 'none';
  const area = document.getElementById('imgUploadArea');
  area.querySelector('.img-upload-icon').textContent = '📷';
  area.querySelector('.img-upload-text').textContent = 'Click to upload image';

  setTimeout(() => document.getElementById('newProducts').scrollIntoView({ behavior: 'smooth' }), 400);
}

// ============================================================
// ALL PRODUCTS PAGE
// ============================================================

let _apSection = '';

function openAllProducts(section, e) {
  if (e) e.preventDefault();
  _apSection = section || '';
  // Reset filters
  document.getElementById('apSearch').value    = '';
  document.getElementById('apCategory').value  = '';
  document.getElementById('apSort').value      = 'default';
  document.getElementById('apBadge').value     = '';

  apFilter();

  const page = document.getElementById('allProductsPage');
  page.style.display = 'block';
  page.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  document.getElementById('apCartCount').textContent = cart.reduce((s,x)=>s+x.qty,0);
}

function closeAllProducts() {
  document.getElementById('allProductsPage').style.display = 'none';
  document.body.style.overflow = '';
}

function apFilter() {
  const q    = (document.getElementById('apSearch').value   || '').toLowerCase();
  const cat  = document.getElementById('apCategory').value;
  const sort = document.getElementById('apSort').value;
  const badge= document.getElementById('apBadge').value;

  let list = products.filter(p => {
    const matchSection = !_apSection || p.section === _apSection;
    const matchQ      = !q   || p.name.toLowerCase().includes(q) || (p.desc||'').toLowerCase().includes(q) || (p.sku||'').toLowerCase().includes(q);
    const matchCat    = !cat || p.category === cat;
    const matchBadge  = !badge || p.badge === badge;
    return matchSection && matchQ && matchCat && matchBadge;
  });

  // Sort
  if (sort === 'price-asc')  list = list.sort((a,b) => a.price - b.price);
  if (sort === 'price-desc') list = list.sort((a,b) => b.price - a.price);
  if (sort === 'sold')       list = list.sort((a,b) => (b.soldNum||0) - (a.soldNum||0));
  if (sort === 'rating')     list = list.sort((a,b) => (b.rating||0) - (a.rating||0));
  if (sort === 'newest')     list = list.sort((a,b) => b.id - a.id);

  const grid  = document.getElementById('apGrid');
  const empty = document.getElementById('apEmpty');
  const count = document.getElementById('apResultCount');

  count.textContent = `${list.length} product${list.length !== 1 ? 's' : ''}`;

  if (!list.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
  } else {
    grid.innerHTML = list.map(p => createProductCard(p)).join('');
    empty.style.display = 'none';
  }
}

// ============================================================
// COUNTDOWN TIMER
// ============================================================

function updateCountdown() {
  const now = new Date();
  const end = new Date(); end.setHours(23, 59, 59, 0);
  let diff = Math.max(0, Math.floor((end - now) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  document.getElementById('hours').textContent = String(h).padStart(2, '0');
  document.getElementById('mins').textContent  = String(m).padStart(2, '0');
  document.getElementById('secs').textContent  = String(s).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ============================================================
// STATS COUNTER ANIMATION
// ============================================================

function animateCounters() {
  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let cur = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      cur = Math.min(cur + step, target);
      if (cur >= target) clearInterval(timer);
      el.textContent = cur >= 1000 ? Math.round(cur / 1000) + 'K+' : Math.round(cur);
    }, 16);
  });
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { animateCounters(); statsObserver.disconnect(); }
  });
}, { threshold: 0.5 });
const _statsBar = document.querySelector('.stats-bar');
if (_statsBar) statsObserver.observe(_statsBar);

// ============================================================
// NAV ACTIVE STATE
// ============================================================

function setActiveNav(el) {
  document.querySelectorAll('.nav-list a').forEach(a => a.classList.remove('active'));
  el.classList.add('active');
}

// ============================================================
// INIT
// ============================================================

renderAllProducts();
updateCartUI();
initCatScroll();

// Close search dropdown on outside click
document.addEventListener('click', e => {
  if (!e.target.closest('.search-bar-wrap')) {
    document.getElementById('searchDropdown').classList.remove('show');
  }
});

// ============================================================
// AI SUPPORT — GEMINI API (Free tier)
// ============================================================
 
var aiOpen = false;
var aiHistory = []; // {role, parts:[{text}]}
 
const AI_SYSTEM = `You are ElecHub's friendly AI support assistant for an electronics components store.
The store sells: Arduino, ESP32, Raspberry Pi, sensors, RF modules, displays, power modules, LEDs, connectors, tools, and starter kits.
Help customers find products, answer technical questions about electronics/microcontrollers, explain shipping (nationwide, same-day in major cities), return policy (30 days), and warranty.
Keep answers concise, friendly, and technical when needed. Use emojis sparingly.
If asked about a specific product not in the store, suggest the closest alternative we carry.`;
 
function toggleAiPanel() {
  aiOpen = !aiOpen;
  document.getElementById('aiPanel').classList.toggle('open', aiOpen);
  if (aiOpen) setTimeout(() => document.getElementById('aiInput').focus(), 300);
}
 
function sendChip(btn) {
  const text = btn.textContent.replace(/^[^\w]+/, '').trim();
  document.getElementById('aiInput').value = text;
  sendAiMessage();
}
 
async function sendAiMessage() {
  const input = document.getElementById('aiInput');
  const msg = input.value.trim();
  if (!msg) return;
 
  if (!window._aiApiKey) { appendMsg('bot', '⚠️ Chưa cấu hình API key.'); return; }
 
  input.value = '';
  input.style.height = 'auto';
 
  appendMsg('user', msg);
  aiHistory.push({ role: 'user', parts: [{ text: msg }] });
 
  const btn = document.getElementById('aiSendBtn');
  btn.disabled = true;
  const typingId = showTyping();
 
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${window._aiApiKey}`;
 
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: AI_SYSTEM }] },
        contents: aiHistory,
        generationConfig: { maxOutputTokens: 800, temperature: 0.7 }
      })
    });
 
    const data = await res.json();
 
    if (data.error) {
      removeTyping(typingId);
      appendMsg('bot', `⚠️ Lỗi: ${data.error.message}`);
      btn.disabled = false;
      return;
    }
 
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Xin lỗi, không lấy được phản hồi.';
    removeTyping(typingId);
    appendMsg('bot', reply);
    aiHistory.push({ role: 'model', parts: [{ text: reply }] });
 
  } catch (err) {
    removeTyping(typingId);
    appendMsg('bot', '⚠️ Lỗi kết nối. Kiểm tra lại internet và thử lại nhé.');
  }
 
  btn.disabled = false;
  input.focus();
}
 
function appendMsg(role, text) {
  const container = document.getElementById('aiMessages');
  const div = document.createElement('div');
  div.className = `ai-msg ${role}`;
  // Convert markdown bold **text** and newlines
  const html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  div.innerHTML = `
    <div class="ai-msg-avatar">${role === 'bot' ? '🤖' : '👤'}</div>
    <div class="ai-bubble">${html}</div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}
 
function showTyping() {
  const container = document.getElementById('aiMessages');
  const id = 'typing-' + Date.now();
  const div = document.createElement('div');
  div.className = 'ai-msg bot'; div.id = id;
  div.innerHTML = `<div class="ai-msg-avatar">🤖</div><div class="ai-bubble"><div class="ai-typing"><span></span><span></span><span></span></div></div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return id;
}
 
function removeTyping(id) { document.getElementById(id)?.remove(); }
 
