function loadCart() {
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const summarySubtotal = document.getElementById("summarySubtotal");
  const summaryDelivery = document.getElementById("summaryDelivery");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="empty-cart">
        <h3>Your cart is empty</h3>
        <p>Add products and shades to continue shopping.</p>
        <a href="products.html" class="shop-btn">Shop Now</a>
      </div>
    `;

    if (summarySubtotal) summarySubtotal.innerText = "₹0";
    if (summaryDelivery) summaryDelivery.innerText = "₹0";
    if (cartTotal) cartTotal.innerText = "₹0";
    return;
  }

  let total = 0;
  const deliveryCharge = 0;

  cart.forEach((item, index) => {
    const itemName = item.product_name || item.name || "Unnamed Item";
    const category = item.category || "Paint Product";
    const finish = item.finish || "Premium Finish";
    const shadeCode = item.code || "N/A";
    const shadeName = item.shadeName || item.shade_name || "";
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 1;
    const itemTotal = price * quantity;

    total += itemTotal;

    const cartCard = document.createElement("div");
    cartCard.className = "cart-card";

    const imagePart = item.color
      ? `<div class="cart-color-preview" style="background:${item.color};"></div>`
      : `<img src="${item.image || 'images/product1.jpg'}" alt="${itemName}">`;

    cartCard.innerHTML = `
      ${imagePart}

      <div class="cart-info">
        <h3>${itemName}</h3>
        <p><strong>Category:</strong> ${category}</p>
        <p><strong>Finish:</strong> ${finish}</p>
        <p><strong>Shade Code:</strong> ${shadeCode}</p>
        ${shadeName ? `<p><strong>Shade Name:</strong> ${shadeName}</p>` : ""}
        ${item.color ? `<p><strong>Selected Color:</strong> <span style="font-weight:600;">${item.color}</span></p>` : ""}

        <div class="price-text">₹${price}</div>

        <div class="qty-row">
          <button class="qty-btn" onclick="decreaseQty(${index})">−</button>
          <span class="qty-number">${quantity}</span>
          <button class="qty-btn" onclick="increaseQty(${index})">+</button>
        </div>

        <div class="action-row">
          <button class="remove-btn" onclick="removeFromCart(${index})">REMOVE</button>
          <button class="save-btn" onclick="saveForLater(${index})">SAVE FOR LATER</button>
        </div>

        <div class="item-total">Item Total: ₹${itemTotal}</div>
      </div>
    `;

    cartItemsContainer.appendChild(cartCard);
  });

  const finalTotal = total + deliveryCharge;

  if (summarySubtotal) summarySubtotal.innerText = `₹${total}`;
  if (summaryDelivery) summaryDelivery.innerText = deliveryCharge === 0 ? "Free" : `₹${deliveryCharge}`;
  if (cartTotal) cartTotal.innerText = `₹${finalTotal}`;

  localStorage.setItem("checkoutTotal", finalTotal);
}

/* ADD PRODUCT TO CART */
function addToCart(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const cartItem = {
    id: product.id || Date.now(),
    product_name: product.product_name || product.name || "Unnamed Item",
    category: product.category || "Paint Product",
    price: Number(product.price) || 0,
    quantity: Number(product.quantity) || 1,
    finish: product.finish || "Premium Finish",
    code: product.code || "",
    color: product.color || "",
    image: product.image || "images/product1.jpg"
  };

  cart.push(cartItem);
  localStorage.setItem("cart", JSON.stringify(cart));

  alert(`${cartItem.product_name} added to cart`);
  loadCart();
}

/* ADD SHADE TO CART */
function addShadeToCart(shade) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const shadeItem = {
    id: Date.now(),
    product_name: shade.product_name || shade.name || shade.shadeName || "Selected Shade",
    category: shade.category || "Color Shade",
    price: Number(shade.price) || 0,
    quantity: 1,
    finish: shade.finish || "Premium Finish",
    code: shade.code || "",
    color: shade.color || shade.hex || "",
    image: shade.image || ""
  };

  cart.push(shadeItem);
  localStorage.setItem("cart", JSON.stringify(cart));

  alert(`${shadeItem.product_name} added to cart`);
  loadCart();
}

function increaseQty(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart[index]) {
    cart[index].quantity = (Number(cart[index].quantity) || 1) + 1;
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function decreaseQty(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart[index]) {
    cart[index].quantity = (Number(cart[index].quantity) || 1) - 1;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function removeFromCart(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart[index]) {
    const removedItem = cart[index].product_name || cart[index].name || "Item";
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
    alert(`${removedItem} removed from cart.`);
  }
}

function saveForLater(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let savedItems = JSON.parse(localStorage.getItem("savedItems")) || [];

  if (cart[index]) {
    savedItems.push(cart[index]);
    cart.splice(index, 1);

    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("savedItems", JSON.stringify(savedItems));

    loadCart();
    alert("Item saved for later.");
  }
}

async function placeOrder() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const currentUser =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(localStorage.getItem("admin")) ||
    { id: 1 };

  let total = 0;

  cart.forEach(item => {
    total += (Number(item.price) || 0) * (Number(item.quantity) || 1);
  });

  const orderItems = cart.map(item => ({
    product_name: item.product_name || item.name || "Unnamed Item",
    category: item.category || "Paint Product",
    price: Number(item.price) || 0,
    quantity: Number(item.quantity) || 1,
    finish: item.finish || "Premium Finish",
    code: item.code || "",
    color: item.color || "",
    image: item.image || ""
  }));

  const orderData = {
    user_id: currentUser.id || 1,
    total_amount: total,
    order_status: "Placed",
    items: orderItems
  };

  try {
    const response = await fetch("http://127.0.0.1:5000/place-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(orderData)
    });

    let result = {};
    try {
      result = await response.json();
    } catch (e) {
      result = {};
    }

    if (response.ok) {
      alert("Order placed successfully!");
      localStorage.removeItem("cart");
      window.location.href = "orders.html";
    } else {
      alert(result.error || "Failed to place order.");
    }
  } catch (error) {
    console.error("Order error:", error);
    alert("Server error while placing order.");
  }
}

window.addToCart = addToCart;
window.addShadeToCart = addShadeToCart;
window.increaseQty = increaseQty;
window.decreaseQty = decreaseQty;
window.removeFromCart = removeFromCart;
window.saveForLater = saveForLater;
window.placeOrder = placeOrder;

document.addEventListener("DOMContentLoaded", function () {
  loadCart();

  const checkoutBtn = document.getElementById("checkoutBtn");

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      let cart = JSON.parse(localStorage.getItem("cart")) || [];

      if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
      }

      window.location.href = "checkout.html";
    });
  }
});