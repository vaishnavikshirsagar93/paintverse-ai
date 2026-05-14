const filterButtons = document.querySelectorAll(".filter-btn");
let selectedCategory = "all";

/* PRODUCT FILTER */
function showProducts(category) {
  const allCards = document.querySelectorAll(".product-card");

  allCards.forEach((card) => {
    const cardCategory = card.getAttribute("data-category");

    if (category === "all" || cardCategory === category) {
      card.style.display = "";
    } else {
      card.style.display = "none";
    }
  });
}

function setActiveButton(category) {
  filterButtons.forEach((button) => {
    const buttonCategory = button.getAttribute("data-filter");

    if (buttonCategory === category) {
      button.classList.add("active");
    } else {
      button.classList.remove("active");
    }
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", function () {
    const category = this.getAttribute("data-filter");
    selectedCategory = category;
    showProducts(category);
    setActiveButton(category);
  });
});

function filterCategory(category) {
  selectedCategory = category;
  showProducts(category);
  setActiveButton(category);

  const productSection = document.getElementById("product-range");
  if (productSection) {
    productSection.scrollIntoView({
      behavior: "smooth"
    });
  }
}

window.filterCategory = filterCategory;

/* CART */
function addToCartFromButton(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existingProduct = cart.find(item => item.product_name === product.product_name);

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({
      product_name: product.product_name,
      category: product.category,
      price: product.price,
      image: product.image,
      finish: product.finish,
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  // Save selected product for calculator
  localStorage.setItem("selectedProduct", JSON.stringify({
    product_name: product.product_name,
    category: product.category,
    price: product.price,
    image: product.image,
    finish: product.finish
  }));

  alert(product.product_name + " added to cart!");
}

window.addToCartFromButton = addToCartFromButton;

/* PRODUCT DETAILS MODAL */
function openProductDetails(button) {
  const modal = document.getElementById("productModal");

  const name = button.getAttribute("data-name");
  const category = button.getAttribute("data-category");
  const description = button.getAttribute("data-description");
  const finish = button.getAttribute("data-finish");
  const image = button.getAttribute("data-image");
  const coverage = button.getAttribute("data-coverage");
  const size = button.getAttribute("data-size");
  const drying = button.getAttribute("data-drying");
  const rating = button.getAttribute("data-rating");
  const features = button.getAttribute("data-features").split(",");

  const originalPrice = parseFloat(button.getAttribute("data-original-price"));
  const discountPercent = parseFloat(button.getAttribute("data-discount"));
  const finalPrice = Math.round(
    originalPrice - (originalPrice * discountPercent / 100)
  );

  document.getElementById("modalName").innerText = name;
  document.getElementById("modalCategory").innerText = category;
  document.getElementById("modalDescription").innerText = description;
  document.getElementById("modalFinish").innerText = finish;
  document.getElementById("modalCoverage").innerText = coverage;
  document.getElementById("modalSize").innerText = size;
  document.getElementById("modalDrying").innerText = drying;
  document.getElementById("modalRating").innerText = rating;
  document.getElementById("modalImage").src = image;

  document.getElementById("modalOriginalPrice").innerText = `₹${originalPrice}`;
  document.getElementById("modalDiscount").innerText = `${discountPercent}% OFF`;
  document.getElementById("modalPrice").innerText = `₹${finalPrice}`;

  const featuresList = document.getElementById("modalFeatures");
  featuresList.innerHTML = "";

  features.forEach((feature) => {
    const li = document.createElement("li");
    li.innerText = feature.trim();
    featuresList.appendChild(li);
  });

  const modalAddToCart = document.getElementById("modalAddToCart");
  modalAddToCart.onclick = function () {
    addToCartFromButton({
      product_name: name,
      category: category,
      price: finalPrice,
      image: image,
      finish: finish
    });
  };

  modal.style.display = "flex";
}

window.openProductDetails = openProductDetails;

function closeProductModal() {
  const modal = document.getElementById("productModal");
  modal.style.display = "none";
}

window.closeProductModal = closeProductModal;

/* LOAD PRODUCTS FROM DATABASE */
async function loadProducts() {
  try {
    const response = await fetch("http://127.0.0.1:5000/products");
    const products = await response.json();

    const productGrid = document.getElementById("productGrid");
    if (!productGrid) return;

    const dynamicCards = productGrid.querySelectorAll(".dynamic-product");
    dynamicCards.forEach(card => card.remove());

    products.forEach(product => {
      const card = document.createElement("div");
      card.className = "product-card dynamic-product";
      card.setAttribute("data-category", String(product.category).toLowerCase());

      const price = parseFloat(product.price) || 0;
      const originalPrice = Math.round(price + (price * 0.15));
      const discount = Math.round(((originalPrice - price) / originalPrice) * 100);

      card.innerHTML = `
        <img src="${product.image || 'images/product1.jpg'}" alt="${product.product_name}">
        <div class="product-info">
          <h3>${product.product_name}</h3>
          <p>${product.finish || "Premium Finish"}</p>
          <div class="product-meta">
            <span>${product.category}</span>
            <strong>₹${price}</strong>
          </div>
          <div class="product-actions">
            <button
              class="btn small btn-primary"
              onclick="openProductDetails(this)"
              data-name="${product.product_name}"
              data-category="${product.category}"
              data-description="${product.finish || 'Premium quality product for your walls.'}"
              data-finish="${product.finish || 'Premium Finish'}"
              data-image="${product.image || 'images/product1.jpg'}"
              data-coverage="120-140 sq.ft/litre"
              data-size="1L, 4L, 10L, 20L"
              data-drying="45 minutes touch dry"
              data-rating="4.5"
              data-features="Premium quality, Smooth application, Durable finish, Stylish look"
              data-original-price="${originalPrice}"
              data-discount="${discount}">
              View
            </button>

            <button
              class="btn small btn-light add-cart-btn"
              data-name="${product.product_name}"
              data-category="${product.category}"
              data-price="${price}"
              data-image="${product.image || 'images/product1.jpg'}"
              data-finish="${product.finish || 'Premium Finish'}">
              Add to Cart
            </button>
          </div>
        </div>
      `;

      productGrid.prepend(card);
    });

    bindDynamicCartButtons();
    showProducts(selectedCategory);
    setActiveButton(selectedCategory);

  } catch (error) {
    console.error("Error loading products:", error);
  }
}

function bindDynamicCartButtons() {
  const buttons = document.querySelectorAll(".dynamic-product .add-cart-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", function () {
      addToCartFromButton({
        product_name: this.getAttribute("data-name"),
        category: this.getAttribute("data-category"),
        price: parseFloat(this.getAttribute("data-price")),
        image: this.getAttribute("data-image"),
        finish: this.getAttribute("data-finish")
      });
    });
  });
}

/* STATIC PRODUCT CART BUTTONS */
function bindStaticCartButtons() {
  const staticCards = document.querySelectorAll("#productGrid .product-card:not(.dynamic-product)");

  staticCards.forEach((card) => {
    const addBtn = card.querySelector(".btn-light");
    const viewBtn = card.querySelector(".btn-primary");

    if (addBtn && viewBtn) {
      addBtn.addEventListener("click", function () {
        addToCartFromButton({
          product_name: viewBtn.getAttribute("data-name"),
          category: viewBtn.getAttribute("data-category"),
          price: parseFloat(viewBtn.getAttribute("data-price")),
          image: viewBtn.getAttribute("data-image"),
          finish: viewBtn.getAttribute("data-finish")
        });
      });
    }
  });
}


/* Calculator */
function goToCalculator(product) {
  localStorage.setItem("selectedProduct", JSON.stringify(product));
  window.location.href = "calculator.html";
}

window.goToCalculator = goToCalculator;

/* PAGE LOAD */
document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("productModal");
  const closeBtn = document.querySelector(".close-btn");

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      closeProductModal();
    });
  }

  window.addEventListener("click", function (event) {
    if (event.target === modal) {
      closeProductModal();
    }
  });

  const params = new URLSearchParams(window.location.search);
  selectedCategory = params.get("category") || "all";

  const currentUser = JSON.parse(localStorage.getItem("admin"));
  if (currentUser && currentUser.role === "admin") {
    const adminBtnBox = document.getElementById("adminAddProductBtnBox");
    if (adminBtnBox) {
      adminBtnBox.style.display = "block";
    }
  }

  bindStaticCartButtons();
  loadProducts();

  const productSection = document.getElementById("product-range");
  if (productSection) {
    setTimeout(() => {
      productSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 200);
  }
});