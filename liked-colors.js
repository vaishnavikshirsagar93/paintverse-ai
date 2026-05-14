document.addEventListener("DOMContentLoaded", function () {
    const container = document.getElementById("likedContainer");
    const likedShades = JSON.parse(localStorage.getItem("likedShades")) || [];

    if (!container) return;

    if (likedShades.length === 0) {
        container.innerHTML = "<p>No liked shades yet ❤️</p>";
        return;
    }

    container.innerHTML = "";

    likedShades.forEach((shade) => {
        const card = document.createElement("div");
        card.className = "liked-card";

        card.innerHTML = `
            <div class="color-block" style="background: ${shade.color}; min-height: 180px; border-bottom: 1px solid #eee;"></div>
            <div class="liked-info">
                <h3>${shade.name}</h3>
                <p>${shade.code}</p>
            </div>
        `;

        container.appendChild(card);
    });
});