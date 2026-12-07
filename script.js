const panels = Array.from(document.querySelectorAll(".screen-panel"));
const panelNavigationButtons = document.querySelectorAll("[data-panel-target]");
const levelCards = document.querySelectorAll("[data-level]");
const levelStatus = document.querySelector("#level-status");
const openEnvironmentButton = document.querySelector("#open-environment-button");
const manuscriptEnvironment = document.querySelector("#manuscript-environment");
const environmentHeading = document.querySelector("#environment-heading");
const folioKicker = document.querySelector("#folio-kicker");
const folioTitle = document.querySelector("#folio-title");
const singleLane = document.querySelector("#single-lane");
const levelTwoLanes = document.querySelector("#level-two-lanes");
const soundToggle = document.querySelector("#sound-toggle");
const canvas = document.querySelector("#game-canvas");
const startButton = document.querySelector("#start-button");
const gameStatus = document.querySelector("#game-status");
const context = canvas.getContext("2d");

function showPanel(panelId) {
  const targetPanel = document.getElementById(panelId);
  if (!targetPanel) {
    throw new Error(`Unknown menu panel: ${panelId}`);
  }

  panels.forEach((panel) => {
    panel.hidden = panel.id !== panelId;
  });

  if (panelId === "phase-one-panel" && context) {
    drawCanvas();
  }
}

function drawCanvas(isStarted = false) {
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#efe2c2";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "#a88754";
  context.lineWidth = 1;
  context.strokeRect(16, 16, width - 32, height - 32);

  context.textAlign = "center";
  context.fillStyle = "#50391f";
  context.font = `bold ${Math.max(20, Math.min(width * 0.045, 38))}px Georgia, serif`;
  context.fillText(
    isStarted ? "Canvas and button are working!" : "Your story begins here",
    width / 2,
    height / 2
  );

  context.fillStyle = "#765a35";
  context.font = `${Math.max(13, Math.min(width * 0.022, 18))}px Georgia, serif`;
  context.fillText(
    isStarted ? "Phase 1 setup check complete." : "Press Start Game to check the setup.",
    width / 2,
    height / 2 + 34
  );
}

panelNavigationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showPanel(button.dataset.panelTarget);
  });
});

levelCards.forEach((card) => {
  card.addEventListener("click", () => {
    levelCards.forEach((levelCard) => {
      levelCard.setAttribute("aria-pressed", String(levelCard === card));
    });
    const level = card.dataset.level;
    const isLevelTwo = level === "2";
    manuscriptEnvironment.dataset.level = level;
    environmentHeading.textContent = `Level ${level} Environment`;
    folioKicker.textContent = isLevelTwo ? "Folio II" : "Folio I";
    folioTitle.textContent = card.querySelector(".level-caption").textContent;
    singleLane.hidden = isLevelTwo;
    levelTwoLanes.hidden = !isLevelTwo;
    openEnvironmentButton.textContent = `Preview Level ${level} Environment`;
    openEnvironmentButton.disabled = false;
    levelStatus.textContent =
      `Level ${level} selected. Preview its environment when ready.`;
  });
});

soundToggle.addEventListener("click", () => {
  const isSoundEnabled = soundToggle.getAttribute("aria-pressed") !== "true";
  soundToggle.setAttribute("aria-pressed", String(isSoundEnabled));
  soundToggle.textContent = `Sound: ${isSoundEnabled ? "On" : "Off"}`;
});

if (!context) {
  gameStatus.textContent = "Canvas could not be initialized in this browser.";
  startButton.disabled = true;
} else {
  window.addEventListener("resize", () => {
    if (!document.querySelector("#phase-one-panel").hidden) {
      drawCanvas();
    }
  });

  startButton.addEventListener("click", () => {
    gameStatus.textContent = "Canvas and Start Game button are working.";
    drawCanvas(true);
  });
}