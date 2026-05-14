document.addEventListener("DOMContentLoaded", function () {
    const loginForm = document.getElementById("loginForm");
    if (!loginForm) return;

    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        try {
            const response = await fetch("http://127.0.0.1:5000/admin-login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            console.log("Login response:", data);

            if (data.status === "success" && data.user) {
                const role = (data.user.role || "").toLowerCase().trim();

                // clear old data
                localStorage.clear();

                // store role
                localStorage.setItem("role", role);

                if (role === "admin") {
                    localStorage.setItem("admin", JSON.stringify(data.user));
                    window.location.href = "dashboard.html";   // admin
                } else {
                    localStorage.setItem("user", JSON.stringify(data.user));
                    window.location.href = "products.html";       // user
                }

            } else {
                alert(data.message || "Invalid login credentials");
            }

        } catch (error) {
            console.error("Login error:", error);
            alert("Server error");
        }
    });
});