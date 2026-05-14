document.getElementById("forgotForm").addEventListener("submit", async function(e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const newPassword = document.getElementById("newPassword").value.trim();
  const message = document.getElementById("message");

  try {
    const response = await fetch("http://127.0.0.1:5000/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, newPassword })
    });

    const data = await response.json();

    if (response.ok) {
      message.style.color = "green";
      message.textContent = data.message;
    } else {
      message.style.color = "red";
      message.textContent = data.message || "Password reset failed";
    }
  } catch (error) {
    message.style.color = "red";
    message.textContent = "Server error";
    console.error(error);
  }
});