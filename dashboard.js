let currentRole = "customer";
let ordersChartInstance = null;
let categoryChartInstance = null;

document.addEventListener("DOMContentLoaded", function () {
    const isAllowed = protectDashboard();
    if (!isAllowed) return;

    loadDashboardCounts();
    loadOrdersChart();
    loadProductsChart();
});

function protectDashboard() {
    const user = JSON.parse(localStorage.getItem("admin") || "null");
    const role = (localStorage.getItem("role") || "").toLowerCase().trim();

    console.log("Dashboard user:", user);
    console.log("Dashboard role:", role);

    if (!user || role !== "admin") {
        alert("Access denied. Admin only.");
        window.location.href = "admin-login.html";
        return false;
    }

    const adminNameElement = document.getElementById("adminName");
    if (adminNameElement) {
        adminNameElement.innerText = user.username || "Admin";
    }

    return true;
}

function logout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("admin");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        window.location.href = "index.html";
    }
}

async function loadDashboardCounts() {
    try {
        const usersRes = await fetch("http://127.0.0.1:5000/users");
        const usersData = await usersRes.json();

        const productsRes = await fetch("http://127.0.0.1:5000/products");
        const productsData = await productsRes.json();

        const ordersRes = await fetch("http://127.0.0.1:5000/orders");
        const ordersData = await ordersRes.json();

        document.getElementById("totalUsers").innerText =
            usersData.status === "success" && Array.isArray(usersData.data) ? usersData.data.length : 0;

        document.getElementById("totalProducts").innerText =
            Array.isArray(productsData) ? productsData.length : 0;

        document.getElementById("totalOrders").innerText =
            Array.isArray(ordersData) ? ordersData.length : 0;

        let totalRevenue = 0;
        if (Array.isArray(ordersData)) {
            ordersData.forEach(order => {
                totalRevenue += Number(order.total_amount || order.amount || order.total || 0);
            });
        }

        document.getElementById("totalRevenue").innerText = "₹" + totalRevenue;
    } catch (error) {
        console.error("Dashboard error:", error);
    }
}

async function loadOrdersChart() {
    try {
        const canvas = document.getElementById("ordersChart");
        if (!canvas) return;

        const res = await fetch("http://127.0.0.1:5000/orders");
        const data = await res.json();

        const labels = [];
        const values = [];

        if (Array.isArray(data) && data.length > 0) {
            data.forEach((order, index) => {
                labels.push("Order " + (index + 1));
                values.push(Number(order.total_amount || order.amount || order.total || 1));
            });
        } else {
            labels.push("No Orders");
            values.push(0);
        }

        if (ordersChartInstance) {
            ordersChartInstance.destroy();
        }

        const ctx = canvas.getContext("2d");
        ordersChartInstance = new Chart(ctx, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "Orders / Amount",
                    data: values,
                    backgroundColor: [
                        "#667eea",
                        "#764ba2",
                        "#00c9a7",
                        "#ff7b54",
                        "#36a2eb",
                        "#ff6384"
                    ],
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

    } catch (err) {
        console.error("Orders chart error:", err);
    }
}

async function loadProductsChart() {
    try {
        const res = await fetch("http://127.0.0.1:5000/products");
        const data = await res.json();

        if (!Array.isArray(data)) return;

        let interior = 0;
        let exterior = 0;
        let texture = 0;
        let wallpaper = 0;

        data.forEach(product => {
            let cat = String(product.category || "").toLowerCase().trim();

            if (cat === "interior") interior++;
            else if (cat === "exterior") exterior++;
            else if (cat === "texture") texture++;
            else if (cat === "wallpaper" || cat === "decor") wallpaper++;
        });

        const chartCanvas = document.getElementById("categoryChart");
        if (!chartCanvas) return;

        if (categoryChartInstance) {
            categoryChartInstance.destroy();
        }

        const ctx = chartCanvas.getContext("2d");
        categoryChartInstance = new Chart(ctx, {
            type: "pie",
            data: {
                labels: ["Interior", "Exterior", "Texture", "Wallpaper"],
                datasets: [{
                    data: [interior, exterior, texture, wallpaper],
                    backgroundColor: [
                        "#667eea",
                        "#00c9a7",
                        "#ff7b54",
                        "#f4b400"
                    ]
                }]
            }
        });

    } catch (err) {
        console.error("Products chart error:", err);
    }
}