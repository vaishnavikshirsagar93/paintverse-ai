document.addEventListener("DOMContentLoaded", function () {
  const contactForm = document.getElementById("contactForm");
  const formMessage = document.getElementById("formMessage");

  contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const queryType = document.getElementById("queryType").value;
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !phone || !queryType || !message) {
      showMessage("Please fill all fields.", "red");
      return;
    }

    const phonePattern = /^[6-9]\d{9}$/;
    if (!phonePattern.test(phone)) {
      showMessage("Enter valid 10-digit phone number.", "red");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name,
          email: email,
          phone: phone,
          query_type: queryType,
          message: message
        })
      });

      const data = await response.json();

      if (data.status === "success") {
        showMessage("Query submitted successfully!", "green");
        contactForm.reset();
      } else {
        showMessage("Something went wrong.", "red");
      }
    } catch (error) {
      showMessage("Server error. Please check backend.", "red");
    }
  });

  function showMessage(text, color) {
    formMessage.textContent = text;
    formMessage.style.color = color;
  }
});