let products = [];
let activeCat = "all";
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

const grid = document.getElementById("productGrid");
const stats = document.getElementById("stats");
const search = document.getElementById("search");
const sort = document.getElementById("sort");
const chips = document.querySelectorAll(".chip");
const cartCount = document.getElementById("cartCount");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");
const modalImage = document.getElementById("modalImage");
const modalPrice = document.getElementById("modalPrice");
const modalDesc = document.getElementById("modalDesc");
const modalCategory = document.getElementById("modalCategory");
const addToCartBtn = document.getElementById("addToCart");
const cartPanel = document.getElementById("cartPanel");
const cartBtn = document.getElementById("cartBtn");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const themeToggle = document.getElementById("themeToggle");

function updateCartUI() {
  cartCount.textContent = cart.length;
  localStorage.setItem("cart", JSON.stringify(cart));

  cartItems.innerHTML = "";
  let total = 0;
  cart.forEach((item, idx) => {
    total += item.price;
    const li = document.createElement("li");
    li.innerHTML = `
      <img src="${item.image}" alt="${item.title}">
      <div class="info">
        <h4>${item.title}</h4>
        <p>$${item.price.toFixed(2)}</p>
      </div>
      <button data-idx="${idx}" class="btn small">✖</button>
    `;
    cartItems.appendChild(li);
  });
  cartTotal.textContent = total.toFixed(2);

  cartItems.querySelectorAll("button").forEach(btn =>
    btn.addEventListener("click", e => {
      const i = e.target.dataset.idx;
      cart.splice(i, 1);
      updateCartUI();
    })
  );
}

function renderProducts(list) {
  grid.innerHTML = "";
  if (!list.length) {
    stats.textContent = "No products found.";
    return;
  }
  stats.textContent = `${list.length} products`;

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.thumbnail}" alt="${p.title}">
      <div class="card-body">
        <h4>${p.title}</h4>
        <div class="price">$${p.price}</div>
        <button class="btn" data-id="${p.id}">View</button>
      </div>
    `;
    grid.appendChild(card);
  });

  document.querySelectorAll(".card .btn").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.dataset.id;
      const product = products.find(p => p.id == id);
      openModal(product);
    });
  });
}

function applyFilters() {
  const q = search.value.toLowerCase();
  let list = products.filter(p => activeCat === "all" || p.category === activeCat);
  if (q) list = list.filter(p => p.title.toLowerCase().includes(q));

  if (sort.value === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort.value === "price-desc") list.sort((a, b) => b.price - a.price);

  renderProducts(list);
}

function openModal(p) {
  modalTitle.textContent = p.title;
  modalImage.src = p.thumbnail;
  modalPrice.textContent = `$${p.price}`;
  modalDesc.textContent = p.description;
  modalCategory.textContent = `Category: ${p.category}`;
  addToCartBtn.onclick = () => {
    cart.push({ title: p.title, price: p.price, image: p.thumbnail });
    updateCartUI();
    modal.style.display = "none";
  };
  modal.style.display = "flex";
}

closeModal.addEventListener("click", () => (modal.style.display = "none"));
modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });
chips.forEach(c =>
  c.addEventListener("click", () => {
    chips.forEach(x => x.classList.remove("active"));
    c.classList.add("active");
    activeCat = c.dataset.cat;
    applyFilters();
  })
);
search.addEventListener("input", () => applyFilters());
sort.addEventListener("change", () => applyFilters());
cartBtn.addEventListener("click", () => cartPanel.classList.add("open"));
closeCart.addEventListener("click", () => cartPanel.classList.remove("open"));
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️ Light" : "🌙 Dark";
});

async function fetchProducts() {
  try {
    const res = await fetch("https://dummyjson.com/products?limit=20");
    const data = await res.json();
    products = data.products;
    applyFilters();
  } catch (err) {
    stats.textContent = "Failed to load products.";
    console.error(err);
  }
}
updateCartUI();
fetchProducts();
