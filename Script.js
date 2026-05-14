// ================= Sign-Up =================
document.addEventListener("DOMContentLoaded", function () {
    const signupForm = document.getElementById("signupForm");
    if (!signupForm) return;

    signupForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        try {
            const response = await fetch("http://127.0.0.1:5000/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (data.status === "success") {
                alert("Signup successful");
                window.location.href = "admin-login.html";
            } else {
                alert(data.message || "Signup failed");
            }
        } catch (error) {
            console.error("Signup error:", error);
            alert("Something went wrong");
        }
    });
});

function toggleChatbot() {
  const chatbotBox = document.getElementById("chatbotBox");

  if (chatbotBox.style.display === "block") {
    chatbotBox.style.display = "none";
  } else {
    chatbotBox.style.display = "block";
  }
}

function quickQuestion(question) {
  document.getElementById("userInput").value = question;
  sendMessage();
}

function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();

  if (message === "") {
    return;
  }

  addMessage(message, "user-message");
  input.value = "";

  showTyping();

  fetch("http://127.0.0.1:5000/chatbot", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: message })
  })
    .then(response => {
      if (!response.ok) {
        throw new Error("Backend error");
      }
      return response.json();
    })
    .then(data => {
      removeTyping();
      addMessage(data.reply, "bot-message");
    })
    .catch(error => {
      removeTyping();
      console.log("Chatbot Error:", error);
      addMessage("Sorry, chatbot service is not available right now.", "bot-message");
    });
}

function addMessage(text, className) {
  const chatMessages = document.getElementById("chatMessages");

  const messageDiv = document.createElement("div");
  messageDiv.className = className;
  messageDiv.textContent = text;

  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTyping() {
  const chatMessages = document.getElementById("chatMessages");

  const typingDiv = document.createElement("div");
  typingDiv.className = "bot-message typing";
  typingDiv.id = "typingMessage";
  typingDiv.textContent = "PaintVerse AI Assistant is typing...";

  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTyping() {
  const typingMessage = document.getElementById("typingMessage");

  if (typingMessage) {
    typingMessage.remove();
  }
}

document.addEventListener("keydown", function (event) {
  const chatbotBox = document.getElementById("chatbotBox");

  if (
    event.key === "Enter" &&
    chatbotBox &&
    chatbotBox.style.display === "block"
  ) {
    sendMessage();
  }
});