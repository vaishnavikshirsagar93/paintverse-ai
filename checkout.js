/* LOAD CHECKOUT ITEMS */
function loadCheckoutItems() {
  const checkoutItems = document.getElementById("checkoutItems");
  const checkoutTotal = document.getElementById("checkoutTotal");

  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  checkoutItems.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
    checkoutTotal.textContent = "0";
    return;
  }

  cart.forEach(item => {
    const itemName = item.product_name || item.name || "Unnamed Item";
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 1;
    const itemTotal = price * quantity;

    total += itemTotal;

    const div = document.createElement("div");
    div.className = "checkout-item";

    div.innerHTML = `
      <h4>${itemName}</h4>
      <p>Quantity: ${quantity}</p>
      <p>Price: ₹${price}</p>
      <p>Total: ₹${itemTotal}</p>
    `;

    checkoutItems.appendChild(div);
  });

  checkoutTotal.textContent = total;
  localStorage.setItem("checkoutTotal", total);
}

/* SAVE ORDER */
async function saveOrder(cart, total, customerData) {
  const currentUser =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(localStorage.getItem("admin")) ||
    { id: 1 };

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
    order_status: customerData.paymentMethod === "Razorpay" ? "Paid" : "Placed",
    payment_method: customerData.paymentMethod,
    payment_status: customerData.payment_status || "Pending",
    customer_name: customerData.name,
    phone: customerData.phone,
    address: customerData.address,
    city: customerData.city,
    pincode: customerData.pincode,
    razorpay_payment_id: customerData.razorpay_payment_id || "",
    razorpay_order_id: customerData.razorpay_order_id || "",
    items: orderItems
  };

  const response = await fetch("http://127.0.0.1:5000/place-order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(orderData)
  });

  const result = await response.json();

  if (response.ok) {
    alert("Order placed successfully!");
    localStorage.removeItem("cart");
    localStorage.removeItem("checkoutTotal");
    window.location.href = "orders.html";
  } else {
    alert(result.error || "Order failed");
  }
}

/* PLACE ORDER FROM CHECKOUT */
document.addEventListener("DOMContentLoaded", function () {

  loadCheckoutItems();

  const form = document.getElementById("checkoutForm");

  form.addEventListener("submit", async function(e) {
    e.preventDefault();

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();
    const pincode = document.getElementById("pincode").value.trim();

    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    let total = 0;
    cart.forEach(item => {
      total += (Number(item.price) || 0) * (Number(item.quantity) || 1);
    });

    const customerData = {
      name,
      phone,
      address,
      city,
      pincode,
      paymentMethod
    };

    try {

      /* CASH ON DELIVERY */
   if (paymentMethod === "COD") {
  customerData.paymentMethod = "COD";
  customerData.payment_status = "Pending";

  await saveOrder(cart, total, customerData);
} else {

  const response = await fetch("http://127.0.0.1:5000/create-razorpay-order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ amount: total })
  });

  const data = await response.json();

  if (data.status !== "success") {
    alert(data.message || "Payment order creation failed");
    return;
  }

  const options = {
    key: data.key,                  
    amount: data.order.amount,      
    currency: "INR",
    name: "ColorVista",
    description: "Paint Product Order",
    order_id: data.order.id,        
    

    handler: async function (paymentResponse) {
      customerData.paymentMethod = "Razorpay";
      customerData.payment_status = "Paid";
      customerData.razorpay_payment_id = paymentResponse.razorpay_payment_id;
      customerData.razorpay_order_id = paymentResponse.razorpay_order_id;

      await saveOrder(cart, total, customerData);
    },

    modal: {
    ondismiss: function () {
    alert("Payment cancelled");

    customerData.paymentMethod = "Razorpay";
    customerData.payment_status = "Cancelled";
  }
},

    prefill: {
      name: name,
      contact: phone
    },

    theme: {
      color: "#5f2c82"
    }
  };

  const rzp = new Razorpay(options);

  rzp.on("payment.failed", function (response) {
  alert("Payment failed. Please try again.");
  console.log(response.error);
});
  rzp.open();
}

    } catch (error) {
      console.error("Checkout error:", error);
      alert("Server error while placing order");
    }
  });

});