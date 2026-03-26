// ================= STORAGE =================
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function getWishlist() {
  return JSON.parse(localStorage.getItem("wishlist")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCounts();
}

function saveWishlist(wishlist) {
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  updateCounts();
}

// ================= COUNTS =================
function updateCounts() {
  const cartCount = document.getElementById("cart-count");
  const wishlistCount = document.getElementById("wishlist-count");

  if (cartCount) cartCount.textContent = getCart().length;
  if (wishlistCount) wishlistCount.textContent = getWishlist().length;
}

// ================= ADD =================
function addToCart(product) {
  let cart = getCart();
  cart.push(product);
  saveCart(cart);
  alert(product.name + " added to cart");
}

function addToWishlist(product) {
  let wishlist = getWishlist();
  wishlist.push(product);
  saveWishlist(wishlist);
  alert(product.name + " added to wishlist");
}

// ================= REMOVE =================
function removeFromCart(index) {
  let cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  displayCart();
}

function removeFromWishlist(index) {
  let wishlist = getWishlist();
  wishlist.splice(index, 1);
  saveWishlist(wishlist);
  displayWishlist();
}

// ================= MOVE =================
function moveToCart(index) {
  let wishlist = getWishlist();
  let cart = getCart();

  cart.push(wishlist[index]);
  wishlist.splice(index, 1);

  saveCart(cart);
  saveWishlist(wishlist);

  displayWishlist();
}

// ================= DISPLAY CART =================
function displayCart() {
  let cart = getCart();
  let container = document.getElementById("cart-items");
  let totalBox = document.getElementById("cart-total");

  if (!container) return;

  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your Cart is Empty</h3>
        <p class="text-muted">Add products from the products page.</p>
        <a href="products.html" class="btn btn-custom mt-3 px-4 py-2">Shop Now</a>
      </div>
    `;
    if (totalBox) totalBox.innerHTML = "";
    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    total += item.price;

    container.innerHTML += `
      <div class="item-box">
        <div class="row align-items-center">
          <div class="col-md-3 text-center">
            <img src="${item.image}" alt="${item.name}">
          </div>
          <div class="col-md-6">
            <h5>${item.name}</h5>
            <p class="text-muted mb-2">${item.category}</p>
            <h4 class="text-primary">₹${item.price.toLocaleString()}</h4>
          </div>
          <div class="col-md-3 text-md-end mt-3 mt-md-0">
            <button class="btn btn-danger" onclick="removeFromCart(${index})">Remove</button>
          </div>
        </div>
      </div>
    `;
  });

  if (totalBox) {
    totalBox.innerHTML = `
      <div class="item-box">
        <h4>Total: ₹${total.toLocaleString()}</h4>
        <button class="btn btn-custom mt-3 px-4 py-2">Proceed to Checkout</button>
      </div>
    `;
  }
}

// ================= DISPLAY WISHLIST =================
function displayWishlist() {
  let wishlist = getWishlist();
  let container = document.getElementById("wishlist-items");

  if (!container) return;

  container.innerHTML = "";

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your Wishlist is Empty</h3>
        <p class="text-muted">Save your favorite products here.</p>
        <a href="products.html" class="btn btn-custom mt-3 px-4 py-2">Browse Products</a>
      </div>
    `;
    return;
  }

  wishlist.forEach((item, index) => {
    container.innerHTML += `
      <div class="item-box">
        <div class="row align-items-center">
          <div class="col-md-3 text-center">
            <img src="${item.image}" alt="${item.name}">
          </div>
          <div class="col-md-6">
            <h5>${item.name}</h5>
            <p class="text-muted mb-2">${item.category}</p>
            <h4 class="text-primary">₹${item.price.toLocaleString()}</h4>
          </div>
          <div class="col-md-3 text-md-end mt-3 mt-md-0">
            <button class="btn btn-custom mb-2" onclick="moveToCart(${index})">Move to Cart</button>
            <br>
            <button class="btn btn-danger" onclick="removeFromWishlist(${index})">Remove</button>
          </div>
        </div>
      </div>
    `;
  });
}

// ================= FILTER PRODUCTS =================
const categoryLabels = {
  Mobile: 'Mobiles', Laptop: 'Laptops', Headphones: 'Headphones',
  Smartwatch: 'Smartwatches', Speaker: 'Speakers', Accessory: 'Accessories'
};

function filterProducts(filterCategory, filterBrand) {
  const params = new URLSearchParams(window.location.search);
  const category = (filterCategory !== undefined) ? filterCategory : params.get('category');
  const brand    = (filterBrand   !== undefined) ? filterBrand   : params.get('brand');

  const cards      = document.querySelectorAll('.product-col');
  const grid       = document.getElementById('products-grid');
  const noProducts = document.getElementById('no-products');
  const title      = document.querySelector('.section-title');
  const subtitle   = document.querySelector('.section-subtitle');

  if (!cards.length) return;

  // Update active state on filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('btn-custom');
    btn.classList.add('btn-outline-custom');
  });
  const activeSelector = category
    ? `.filter-btn[data-category="${category}"]`
    : brand
    ? `.filter-btn[data-brand="${brand}"]`
    : '.filter-btn[data-filter="all"]';
  document.querySelectorAll(activeSelector).forEach(btn => {
    btn.classList.add('btn-custom');
    btn.classList.remove('btn-outline-custom');
  });

  // Show all
  if (!category && !brand) {
    const si = document.getElementById('search-input');
    if (si) si.value = '';
    cards.forEach(card => card.style.display = '');
    if (grid)       grid.style.display = '';
    if (noProducts) noProducts.style.display = 'none';
    if (title)      title.textContent = 'All Products';
    if (subtitle)   subtitle.textContent = 'Browse our featured electronics';
    return;
  }

  // Apply filter
  let visibleCount = 0;
  cards.forEach(card => {
    const matches = (category && card.dataset.category === category) ||
                    (brand    && card.dataset.brand    === brand);
    card.style.display = matches ? '' : 'none';
    if (matches) visibleCount++;
  });

  if (title)    title.textContent = category ? (categoryLabels[category] || category) : brand + ' Products';
  if (subtitle) subtitle.innerHTML = '<a href="products.html" class="text-primary">&larr; View All Products</a>';

  if (visibleCount === 0) {
    if (grid)       grid.style.display = 'none';
    if (noProducts) noProducts.style.display = '';
  } else {
    if (grid)       grid.style.display = '';
    if (noProducts) noProducts.style.display = 'none';
  }
}

// ================= SEARCH =================
function applySearch(query) {
  const cards      = document.querySelectorAll('.product-col');
  if (!cards.length) return;

  const grid       = document.getElementById('products-grid');
  const noProducts = document.getElementById('no-products');
  const title      = document.querySelector('.section-title');
  const subtitle   = document.querySelector('.section-subtitle');
  const q          = query.trim().toLowerCase();

  // Reset filter button highlight
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('btn-custom');
    btn.classList.add('btn-outline-custom');
  });

  // Empty query — show everything
  if (!q) {
    document.querySelectorAll('.filter-btn[data-filter="all"]').forEach(btn => {
      btn.classList.add('btn-custom');
      btn.classList.remove('btn-outline-custom');
    });
    cards.forEach(card => card.style.display = '');
    if (grid)       grid.style.display = '';
    if (noProducts) noProducts.style.display = 'none';
    if (title)      title.textContent = 'All Products';
    if (subtitle)   subtitle.textContent = 'Browse our featured electronics';
    return;
  }

  // Match against product name, brand, and category
  let visibleCount = 0;
  cards.forEach(card => {
    const name     = (card.querySelector('.product-title')?.textContent || '').toLowerCase();
    const brand    = (card.dataset.brand    || '').toLowerCase();
    const category = (card.dataset.category || '').toLowerCase();
    const matches  = name.includes(q) || brand.includes(q) || category.includes(q);
    card.style.display = matches ? '' : 'none';
    if (matches) visibleCount++;
  });

  if (title)    title.textContent = `Results for "${query.trim()}"`;
  if (subtitle) subtitle.innerHTML =
    `<span class="text-muted">${visibleCount} product${visibleCount !== 1 ? 's' : ''} found &nbsp;&middot;&nbsp; <a href="products.html" class="text-primary">Clear search</a></span>`;

  if (visibleCount === 0) {
    if (grid)       grid.style.display = 'none';
    if (noProducts) noProducts.style.display = '';
  } else {
    if (grid)       grid.style.display = '';
    if (noProducts) noProducts.style.display = 'none';
  }
}

function initSearch() {
  const searchInput = document.getElementById('search-input');
  const searchForm  = document.getElementById('search-form');
  if (!searchInput) return;

  // Only activate real-time search on the products page
  if (!document.querySelectorAll('.product-col').length) return;

  // If redirected from another page with ?search=query, apply it on load
  const params = new URLSearchParams(window.location.search);
  const query  = params.get('search');
  if (query) {
    searchInput.value = query;
    applySearch(query);
  }

  // Filter as the user types
  searchInput.addEventListener('input', () => applySearch(searchInput.value));

  // Prevent page reload on Enter; filter in place instead
  if (searchForm) {
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      applySearch(searchInput.value);
    });
  }
}

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
  updateCounts();
  displayCart();
  displayWishlist();
  filterProducts();
  initSearch();
});
