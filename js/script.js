// Book search and category filter.
const searchInput = document.querySelector("#book-search");
const categoryFilter = document.querySelector("#category-filter");
const bookCards = [...document.querySelectorAll(".book-card")];
const emptyState = document.querySelector("#empty-state");
const collectionTitle = document.querySelector("#collection-title");

// Update the page heading according to the selected category.
function updateCollectionTitle() {
  if (!collectionTitle || !categoryFilter) return;

  const selectedOption =
    categoryFilter.options[categoryFilter.selectedIndex];

  if (categoryFilter.value === "all") {
    collectionTitle.textContent = "Explore Books";
  } else {
    collectionTitle.textContent = selectedOption.text;
  }
}

// Filter books and update the heading.
function filterBooks() {
  const term = (searchInput?.value || "").toLowerCase().trim();
  const category = categoryFilter?.value || "all";
  let visible = 0;

  bookCards.forEach((card) => {
    const matchesTerm = (card.dataset.title || "")
      .toLowerCase()
      .includes(term);

    const matchesCategory =
      category === "all" || card.dataset.category === category;

    const show = matchesTerm && matchesCategory;

    card.hidden = !show;

    if (show) visible++;
  });

  if (emptyState) {
    emptyState.hidden = visible !== 0;
  }

  updateCollectionTitle();
}

// Listen for search and category changes.
searchInput?.addEventListener("input", filterBooks);
categoryFilter?.addEventListener("change", filterBooks);

// Read the selected category from the URL.
const requestedCategory = new URLSearchParams(
  window.location.search
).get("category");

if (requestedCategory && categoryFilter) {
  const validCategory = [...categoryFilter.options].some(
    (option) => option.value === requestedCategory
  );

  if (validCategory) {
    categoryFilter.value = requestedCategory;
  }
}

// Apply the initial filter and heading.
filterBooks();

// CART 
const cartStatus = document.querySelector("#cart-status");
const cartPopup = document.querySelector("#cart-popup");
const cartToggle = document.querySelector("#cart-toggle");
const closeCart = document.querySelector("#close-cart");
const cartPopupItems = document.querySelector("#cart-popup-items");
const cartCount = document.querySelector("#cart-count");
const cartPopupTotal = document.querySelector("#cart-popup-total");
const clearCartButton = document.querySelector("#clear-cart");

// Get saved cart items from localStorage
function getCartItems() {
  return JSON.parse(localStorage.getItem("bookworldCart")) || [];
}

// Save cart items
function saveCartItems(cart) {
  localStorage.setItem("bookworldCart", JSON.stringify(cart));
  renderCartPopup();
}

// Update cart display
function renderCartPopup() {
  const cart = getCartItems();

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (cartStatus) {
    cartStatus.innerHTML = `
      <i class="fa-solid fa-bag-shopping"></i>
      Your cart: ${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}
    `;
  }

 if (cartPopupTotal) {
  cartPopupTotal.textContent =
    `Rs. ${totalPrice.toLocaleString("en-LK")}`;
}

  if (!cartPopupItems) return;

  if (cart.length === 0) {
    cartPopupItems.innerHTML =
      '<p class="empty-cart-message">Your cart is currently empty.</p>';
    return;
  }

  cartPopupItems.innerHTML = cart.map((item, index) => `
    <div class="cart-popup-item">
      <img src="${item.image}" alt="">

      <div class="cart-item-details">
        <h4>${item.title}</h4>
        <p>Rs. ${Number(item.price).toLocaleString("en-LK")}</p>

        <div class="cart-item-controls">
          <button type="button" data-action="decrease" data-index="${index}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-index="${index}">+</button>
        </div>
      </div>

      <button
        type="button"
        class="remove-cart-item"
        data-action="remove"
        data-index="${index}"
        aria-label="Remove item"
      >
        <i class="fa-solid fa-trash"></i>
      </button>
    </div>
  `).join("");
}

// Add a book to the cart
document.querySelectorAll(".add-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".book-card");

    if (!card) return;

    const title = card.dataset.title ||
      card.querySelector("h2")?.textContent.trim();

    const image = card.querySelector("img")?.getAttribute("src");

    const priceText = card.querySelector(".book-card-bottom strong")
      ?.textContent || "";

   const price = Number(priceText.replace(/\D/g, ""));

    if (!title || !image || !Number.isFinite(price)) {
      alert("Unable to add this item. Please check its product details.");
      return;
    }

    const cart = getCartItems();

    const existingItem = cart.find(
      (item) => item.title === title
    );

    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({
        title,
        image,
        price,
        quantity: 1
      });
    }

    saveCartItems(cart);

    button.textContent = "Added ✓";
    button.disabled = true;

    setTimeout(() => {
      button.textContent = "Add to Cart";
      button.disabled = false;
    }, 1000);
  });
});

// Open cart popup
cartToggle?.addEventListener("click", () => {
  cartPopup?.classList.toggle("active");
  renderCartPopup();
});

// Also support an existing cart-status link/button
cartStatus?.addEventListener("click", (event) => {
  if (cartPopup) {
    event.preventDefault();
    cartPopup.classList.toggle("active");
    renderCartPopup();
  }
});

// Close popup
closeCart?.addEventListener("click", () => {
  cartPopup?.classList.remove("active");
});

// Close popup only when clicking outside the cart
document.addEventListener("click", (event) => {
  if (!cartPopup) return;

  const clickedInsidePopup = cartPopup.contains(event.target);
  const clickedCartToggle = cartToggle?.contains(event.target);
  const clickedCartStatus = cartStatus?.contains(event.target);

  if (
    !clickedInsidePopup &&
    !clickedCartToggle &&
    !clickedCartStatus
  ) {
    cartPopup.classList.remove("active");
  }
});

// Increase, decrease or remove cart items
cartPopupItems?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const cart = getCartItems();
  const index = Number(button.dataset.index);
  const action = button.dataset.action;

  if (!cart[index]) return;

  if (action === "increase") {
    cart[index].quantity++;
  }

  if (action === "decrease") {
    cart[index].quantity--;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }

  if (action === "remove") {
    cart.splice(index, 1);
  }

  saveCartItems(cart);
});

// Clear the cart
clearCartButton?.addEventListener("click", () => {
  saveCartItems([]);
});

// Load saved cart when page opens
renderCartPopup();




