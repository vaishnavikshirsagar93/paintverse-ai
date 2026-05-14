const shadeCards = document.querySelectorAll(".shade-card");
const wallOverlay = document.getElementById("wallOverlay");
const opacityRange = document.getElementById("opacityRange");
const opacityValue = document.getElementById("opacityValue");
const resetBtn = document.getElementById("resetBtn");
const beforeAfterBtn = document.getElementById("beforeAfterBtn");
const finishBtns = document.querySelectorAll(".finish-btn");

const selectedColorPreview = document.getElementById("selectedColorPreview");
const selectedShadeName = document.getElementById("selectedShadeName");
const selectedShadeCode = document.getElementById("selectedShadeCode");
const previewTag = document.getElementById("previewTag");
const finishLabel = document.getElementById("finishLabel");

const uploadInput = document.getElementById("uploadImage");
const roomImage = document.getElementById("roomImage");

let selectedColor = "#f5e6cc";
let selectedOpacity = opacityRange.value / 100;
let currentShadeName = "Warm Cream";
let currentShadeCode = "CV-101";
let beforeMode = false;
let currentFinish = "Matte";

function applyColor(color, opacity) {
  wallOverlay.style.background = color;
  wallOverlay.style.opacity = opacity;
  wallOverlay.style.filter = getFinishEffect(currentFinish);
}

function getFinishEffect(finish) {
  if (finish === "Glossy") {
    return "brightness(1.08) saturate(1.1)";
  } else if (finish === "Satin") {
    return "brightness(1.03) contrast(1.05)";
  }
  return "none";
}

function updateShadeInfo(name, code, color) {
  selectedShadeName.textContent = name;
  selectedShadeCode.textContent = "Code: " + code;
  selectedColorPreview.style.background = color;
  previewTag.textContent = name + " (" + code + ")";
}

// initial apply
applyColor(selectedColor, selectedOpacity);
updateShadeInfo(currentShadeName, currentShadeCode, selectedColor);

// opacity change
opacityRange.addEventListener("input", () => {
  selectedOpacity = opacityRange.value / 100;
  opacityValue.textContent = opacityRange.value + "%";

  if (!beforeMode) {
    applyColor(selectedColor, selectedOpacity);
  }
});

// shade hover and click
shadeCards.forEach(card => {
  const color = card.dataset.color;
  const name = card.dataset.name;
  const code = card.dataset.code;

  card.addEventListener("mouseenter", () => {
    if (!beforeMode) {
      wallOverlay.style.background = color;
      wallOverlay.style.opacity = selectedOpacity;
      wallOverlay.style.filter = getFinishEffect(currentFinish);
      previewTag.textContent = "Preview: " + name;
    }
  });

  card.addEventListener("mouseleave", () => {
    if (!beforeMode) {
      applyColor(selectedColor, selectedOpacity);
      previewTag.textContent = currentShadeName + " (" + currentShadeCode + ")";
    }
  });

  card.addEventListener("click", () => {
    selectedColor = color;
    currentShadeName = name;
    currentShadeCode = code;
    beforeMode = false;

    applyColor(selectedColor, selectedOpacity);
    updateShadeInfo(name, code, color);
  });
});

// finish change
finishBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    finishBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    currentFinish = btn.dataset.finish;
    finishLabel.textContent = "Finish: " + currentFinish;

    if (!beforeMode) {
      applyColor(selectedColor, selectedOpacity);
    }
  });
});

// before / after
beforeAfterBtn.addEventListener("click", () => {
  beforeMode = !beforeMode;

  if (beforeMode) {
    wallOverlay.style.opacity = 0;
    previewTag.textContent = "Before View";
  } else {
    applyColor(selectedColor, selectedOpacity);
    previewTag.textContent = currentShadeName + " (" + currentShadeCode + ")";
  }
});

// reset
resetBtn.addEventListener("click", () => {
  selectedColor = "#f5e6cc";
  currentShadeName = "Warm Cream";
  currentShadeCode = "CV-101";
  selectedOpacity = 0.55;
  currentFinish = "Matte";
  beforeMode = false;

  opacityRange.value = 55;
  opacityValue.textContent = "55%";

  finishBtns.forEach(btn => btn.classList.remove("active"));
  finishBtns[0].classList.add("active");

  finishLabel.textContent = "Finish: Matte";

  roomImage.src = "images/room_view.jpg";

  applyColor(selectedColor, selectedOpacity);
  updateShadeInfo(currentShadeName, currentShadeCode, selectedColor);
});

// upload image
if (uploadInput && roomImage) {
  uploadInput.addEventListener("change", function (e) {
    const file = e.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = function (event) {
        roomImage.src = event.target.result;
      };

      reader.readAsDataURL(file);
    }
  });
}