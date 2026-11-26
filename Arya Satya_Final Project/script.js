/* ============================================================
   KALA. — script.js
   Ringkas: helper, event delegation, transisi tema halus
============================================================ */

/* ---------- HELPERS ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID');
const store = {
  get: (k, fallback) => JSON.parse(localStorage.getItem(k)) ?? fallback,
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
};

/* ---------- DATA PRODUK ---------- */
const products = [
  { id: 1, name: 'Es Kopi Susu',    category: 'kopi',     price: 22000, desc: 'Espresso + susu segar + gula aren.',   img: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80' },
  { id: 2, name: 'Cappuccino',      category: 'kopi',     price: 25000, desc: 'Espresso dengan foam susu lembut.',     img: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&q=80' },
  { id: 3, name: 'Americano',       category: 'kopi',     price: 20000, desc: 'Espresso + air, pahit yang jujur.',     img: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&q=80' },
  { id: 4, name: 'Matcha Latte',    category: 'non-kopi', price: 24000, desc: 'Matcha Jepang + susu creamy.',          img: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=600&q=80' },
  { id: 5, name: 'Cokelat Panas',   category: 'non-kopi', price: 23000, desc: 'Cokelat Belgia dengan marshmallow.',    img: 'https://images.unsplash.com/photo-1517578239113-b03992dcdd25?w=600&q=80' },
  { id: 6, name: 'Croissant Butter', category: 'makanan', price: 18000, desc: 'Renyah di luar, lembut di dalam.',      img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80' },
  { id: 7, name: 'Banana Bread',    category: 'makanan',  price: 17000, desc: 'Pisang manis alami, panggang hangat.',  img: 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=600&q=80' },
  { id: 8, name: 'Cheese Cake',     category: 'makanan',  price: 28000, desc: 'Lembut dengan topping keju.',           img: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80' }
];

/* ---------- STATE ---------- */
let cart = store.get('kala-cart', []);

/* ============================================================
   1. NIGHT MODE — dengan transisi halus & tidak merusak layout
============================================================ */
const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('kala-theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
if (themeToggle) {
  themeToggle.innerHTML = savedTheme === 'dark'
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
}

themeToggle?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';

  // Tambahkan class transisi ke body HANYA SAAT ganti tema
  document.body.classList.add('theme-transition');

  // Gunakan View Transitions API jika browser mendukung
  if (document.startViewTransition) {
    document.startViewTransition(() => {
      document.documentElement.setAttribute('data-theme', next);
    });
  } else {
    document.documentElement.setAttribute('data-theme', next);
  }

  localStorage.setItem('kala-theme', next);
  themeToggle.innerHTML = next === 'dark'
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';

  // Hapus class transisi setelah 600ms agar animasi hover kembali instan
  setTimeout(() => {
    document.body.classList.remove('theme-transition');
  }, 600);
});

/* ============================================================
   2. HAMBURGER MENU
============================================================ */
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');
hamburger?.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks?.querySelectorAll('a').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

/* ============================================================
   3. NAVBAR ACTIVE STATE (Otomatis berdasarkan halaman)
============================================================ */
const navItems = $$('.nav-links a');
const currentPath = location.pathname.split('/').pop() || 'index.html';
const currentHash = location.hash;

navItems.forEach(link => {
  const href = link.getAttribute('href');
  const [path, hash] = href.split('#');
  const linkPath = path || 'index.html';

  const pathMatch = linkPath === currentPath || (currentPath === '' && linkPath === 'index.html');
  const hashMatch = hash ? `#${hash}` === currentHash : !currentHash;

  if (pathMatch && hashMatch) {
    link.classList.add('active');
  } else if (pathMatch && !hash && !currentHash) {
    link.classList.add('active');
  } else {
    link.classList.remove('active');
  }
});

// Update active saat link diklik (untuk halaman yang sama / smooth scroll)
navItems.forEach(link => {
  link.addEventListener('click', () => {
    navItems.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

/* ============================================================
   4. RENDER PRODUK & FILTER
============================================================ */
const productGrid = $('#productGrid');
const filterButtons = $('#filterButtons');

function renderProducts(filter = 'all') {
  if (!productGrid) return;
  const list = filter === 'all' ? products : products.filter(p => p.category === filter);
  productGrid.innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-img" style="background-image:url('${p.img}')"></div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-foot">
          <span class="price">${rupiah(p.price)}</span>
          <button class="add-btn" data-id="${p.id}">
            <i class="fa-solid fa-plus"></i> Tambah
          </button>
        </div>
      </div>
    </article>
  `).join('');
}

// Event delegation untuk tombol tambah
productGrid?.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-btn');
  if (btn) addToCart(Number(btn.dataset.id));
});

filterButtons?.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  filterButtons.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(btn.dataset.filter);
});

/* ============================================================
   5. CART
============================================================ */
const cartPanel = $('#cartPanel');
const cartOverlay = $('#cartOverlay');
const cartItemsEl = $('#cartItems');
const cartTotalEl = $('#cartTotal');
const cartCountEl = $('#cartCount');

const openCart = () => { cartPanel?.classList.add('open'); cartOverlay?.classList.add('show'); };
const closeCart = () => { cartPanel?.classList.remove('open'); cartOverlay?.classList.remove('show'); };

$('#cartBtn')?.addEventListener('click', openCart);
$('#closeCart')?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

function saveCart() {
  store.set('kala-cart', cart);
  updateCartUI();
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...p, qty: 1 });
  saveCart();
  openCart();
}

function updateCartUI() {
  if (!cartItemsEl) return;

  cartItemsEl.innerHTML = cart.length === 0
    ? '<p class="empty-cart">Keranjang masih kosong.</p>'
    : cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <small>${rupiah(item.price)} × ${item.qty}</small>
          </div>
          <div class="qty-controls">
            <button data-action="minus" data-id="${item.id}">−</button>
            <span>${item.qty}</span>
            <button data-action="plus" data-id="${item.id}">+</button>
          </div>
          <button class="remove-btn" data-action="remove" data-id="${item.id}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `).join('');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  if (cartTotalEl) cartTotalEl.textContent = rupiah(total);
  if (cartCountEl) cartCountEl.textContent = count;
}

// Event delegation untuk qty & remove
cartItemsEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === 'plus') {
    const item = cart.find(i => i.id === id);
    if (item) item.qty += 1;
  } else if (action === 'minus') {
    const item = cart.find(i => i.id === id);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    }
  } else if (action === 'remove') {
    cart = cart.filter(i => i.id !== id);
  }
  saveCart();
});

$('#checkoutBtn')?.addEventListener('click', () => {
  if (cart.length === 0) return alert('Keranjang masih kosong 😊');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  alert(`Terima kasih! Total pesanan: ${rupiah(total)}\nPesananmu akan segera kami siapkan.`);
  cart = [];
  saveCart();
  closeCart();
});

/* ============================================================
   6. STATUS BUKA OTOMATIS
============================================================ */
const statusBuka = $('#statusBuka');
if (statusBuka) {
  const now = new Date();
  const hour = now.getHours();
  const isWeekend = [0, 6].includes(now.getDay());
  const open = isWeekend ? 9 : 8;
  const close = isWeekend ? 23 : 22;
  const isOpen = hour >= open && hour < close;

  statusBuka.innerHTML = isOpen
    ? '<i class="fa-solid fa-circle"></i> Buka sekarang'
    : '<i class="fa-solid fa-circle"></i> Tutup';
  statusBuka.classList.add(isOpen ? 'buka' : 'tutup');
}

/* ============================================================
   7. FORM VALIDASI
============================================================ */
const contactForm = $('#contactForm');
if (contactForm) {
  const formSuccess = $('#formSuccess');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    ['name', 'email', 'message'].forEach(id => {
      const input = $(`#${id}`);
      const error = $(`.error-msg[data-for="${id}"]`);
      let msg = '';

      if (!input.value.trim()) msg = 'Wajib diisi.';
      else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) msg = 'Format email tidak valid.';
      else if (id === 'message' && input.value.trim().length < 10) msg = 'Pesan minimal 10 karakter.';

      if (msg) { valid = false; input.classList.add('invalid'); if (error) error.textContent = msg; }
      else { input.classList.remove('invalid'); if (error) error.textContent = ''; }
    });

    if (valid) {
      formSuccess.textContent = '✅ Pesan berhasil dikirim! Kami akan segera membalas.';
      contactForm.reset();
      setTimeout(() => { formSuccess.textContent = ''; }, 4000);
    }
  });
}

/* ---------- INIT ---------- */
renderProducts();
updateCartUI();