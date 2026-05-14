function getAllColorCards() {
  return document.querySelectorAll(".color-card");
}

function updateShadeCount() {
  const cards = getAllColorCards();
  const visibleCards = Array.from(cards).filter(card => card.style.display !== "none");
  const countElement = document.getElementById("shadeCount");
  const noResultsMessage = document.getElementById("noResultsMessage");

  if (countElement) {
    countElement.textContent = `Showing ${visibleCards.length} shade${visibleCards.length !== 1 ? "s" : ""}`;
  }

  if (noResultsMessage) {
    noResultsMessage.style.display = visibleCards.length === 0 ? "block" : "none";
  }
}

function updateSectionVisibility() {
  const sections = document.querySelectorAll(".shade-section");

  sections.forEach(section => {
    const visibleCards = Array.from(section.querySelectorAll(".color-card"))
      .filter(card => card.style.display !== "none");

    section.style.display = visibleCards.length > 0 ? "block" : "none";
  });
}

function filterColors(type, button) {
  const cards = getAllColorCards();
  const buttons = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("colorSearch");
  const searchValue = searchInput ? searchInput.value.toLowerCase() : "";

  buttons.forEach(btn => btn.classList.remove("active"));
  if (button) button.classList.add("active");

  cards.forEach(card => {
    const cardName = (card.getAttribute("data-name") || "").toLowerCase();
    const matchesSearch = cardName.includes(searchValue);
    const matchesType = type === "all" || card.classList.contains(type);

    if (matchesType && matchesSearch) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });

  updateSectionVisibility();
  updateShadeCount();
}

function searchColors() {
  const activeButton = document.querySelector(".filter-btn.active");
  let currentType = "all";

  if (activeButton) {
    currentType = activeButton.textContent.toLowerCase();
  }

  if (currentType.includes("warm")) currentType = "warm";
  else if (currentType.includes("cool")) currentType = "cool";
  else if (currentType.includes("neutral")) currentType = "neutral";
  else if (currentType.includes("premium")) currentType = "premium";
  else currentType = "all";

  filterColors(currentType, activeButton);
}

/* POPUP + CART + LIKE */

const popupOverlay = document.getElementById("shadePopupOverlay");
const popupColorPreview = document.getElementById("popupColorPreview");
const popupShadeName = document.getElementById("popupShadeName");
const popupShadeCode = document.getElementById("popupShadeCode");
const closePopupBtn = document.getElementById("closePopup");
const popupCartBtn = document.getElementById("popupCartBtn");
const popupLikeBtn = document.getElementById("popupLikeBtn");

let selectedShade = null;
let likedShades = JSON.parse(localStorage.getItem("likedShades")) || [];

function openShadePopupFromData(name, code, color) {
  selectedShade = {
    name: name || "Unknown Shade",
    code: code || "No Code",
    color: color || "#cccccc",
    quantity: 1
  };

  if (popupShadeName) popupShadeName.textContent = selectedShade.name;
  if (popupShadeCode) popupShadeCode.textContent = selectedShade.code;
  if (popupColorPreview) popupColorPreview.style.background = selectedShade.color;

  const isLiked = likedShades.some(
    item => item.name === selectedShade.name && item.code === selectedShade.code
  );

  if (popupLikeBtn) {
    if (isLiked) {
      popupLikeBtn.classList.add("liked");
      popupLikeBtn.innerHTML = "♥";
    } else {
      popupLikeBtn.classList.remove("liked");
      popupLikeBtn.innerHTML = "♡";
    }
  }

  if (popupOverlay) {
    popupOverlay.classList.add("active");
  }
}

function openShadePopup(card) {
  const shadeName = card.getAttribute("data-name") || "Unknown Shade";
  const shadeCode = card.getAttribute("data-code") || "No Code";
  let shadeColor = card.getAttribute("data-color");

  if (!shadeColor) {
    const block = card.querySelector(".color-block");
    if (block) {
      shadeColor = block.style.background;
    }
  }

  shadeColor = shadeColor || "#cccccc";

  openShadePopupFromData(shadeName, shadeCode, shadeColor);
}

function closeShadePopup() {
  if (popupOverlay) {
    popupOverlay.classList.remove("active");
  }
}

function addToCart() {
  if (!selectedShade) return;

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existingIndex = cart.findIndex(
    item => item.name === selectedShade.name && item.code === selectedShade.code
  );

  if (existingIndex !== -1) {
    cart[existingIndex].quantity += 1;
  } else {
    cart.push({
      name: selectedShade.name,
      code: selectedShade.code,
      color: selectedShade.color,
      price: 250, 
      image: "images/color-default.png", 
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(selectedShade.name + " added to cart!");
}

function toggleLike() {
  if (!selectedShade) return;

  let likedShades = JSON.parse(localStorage.getItem("likedShades")) || [];

  const exists = likedShades.find(
    item => item.name === selectedShade.name && item.code === selectedShade.code
  );

  if (exists) {
    likedShades = likedShades.filter(
      item => !(item.name === selectedShade.name && item.code === selectedShade.code)
    );

    if (popupLikeBtn) {
      popupLikeBtn.classList.remove("liked");
      popupLikeBtn.innerHTML = "♡";
    }
  } else {
    likedShades.push({
      name: selectedShade.name,
      code: selectedShade.code,
      color: selectedShade.color,
      image: selectedShade.image || "images/color-default.png"
    });

    if (popupLikeBtn) {
      popupLikeBtn.classList.add("liked");
      popupLikeBtn.innerHTML = "♥";
    }
  }

  localStorage.setItem("likedShades", JSON.stringify(likedShades));
}

/* QUICK SHADE EXPLORER */

function setupQuickShadeSlider() {
  const colorScroll = document.getElementById("colorScroll");
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");
  const scrollColors = document.querySelectorAll(".scroll-color");

  if (colorScroll && prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      colorScroll.scrollBy({ left: -240, behavior: "smooth" });
    });

    nextBtn.addEventListener("click", () => {
      colorScroll.scrollBy({ left: 240, behavior: "smooth" });
    });
  }

  scrollColors.forEach(circle => {
    circle.addEventListener("click", function () {
      const name = this.getAttribute("data-name") || this.getAttribute("title") || "Quick Shade";
      const code = this.getAttribute("data-code") || "Quick Shade";
      const color = this.getAttribute("data-color") || this.style.backgroundColor || "#cccccc";

      openShadePopupFromData(name, code, color);
    });
  });
}

/* COLLECTION SLIDERS */

function setupCollectionSliders() {
  const sliderWrappers = document.querySelectorAll(".collection-slider-wrapper");

  sliderWrappers.forEach(wrapper => {
    const slider = wrapper.querySelector(".color-slider");
    const prevBtn = wrapper.querySelector(".prev-arrow");
    const nextBtn = wrapper.querySelector(".next-arrow");

    if (slider && prevBtn && nextBtn) {
      prevBtn.addEventListener("click", () => {
        slider.scrollBy({ left: -300, behavior: "smooth" });
      });

      nextBtn.addEventListener("click", () => {
        slider.scrollBy({ left: 300, behavior: "smooth" });
      });
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateShadeCount();
  updateSectionVisibility();
  setupQuickShadeSlider();
  setupCollectionSliders();

  const cards = getAllColorCards();

  cards.forEach(card => {
    card.addEventListener("click", function () {
      openShadePopup(this);
    });
  });

  if (closePopupBtn) {
    closePopupBtn.addEventListener("click", closeShadePopup);
  }

  if (popupOverlay) {
    popupOverlay.addEventListener("click", function (e) {
      if (e.target === popupOverlay) {
        closeShadePopup();
      }
    });
  }

  if (popupCartBtn) {
    popupCartBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      addToCart();
    });
  }

  if (popupLikeBtn) {
    popupLikeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleLike();
    });
  }
});