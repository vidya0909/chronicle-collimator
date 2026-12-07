const GAME_STATES = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  WON: "WON",
  GAME_OVER: "GAME_OVER"
});

const panels = Array.from(document.querySelectorAll(".screen-panel"));
const panelNavigationButtons = document.querySelectorAll("[data-panel-target]");
const levelCards = document.querySelectorAll("[data-level]");
const levelStatus = document.querySelector("#level-status");
const openEnvironmentButton = document.querySelector("#open-environment-button");
const manuscriptEnvironment = document.querySelector("#manuscript-environment");
const environmentHeading = document.querySelector("#environment-heading");
const folioKicker = document.querySelector("#folio-kicker");
const folioTitle = document.querySelector("#folio-title");
const soundToggle = document.querySelector("#sound-toggle");
const canvas = document.querySelector("#game-canvas");
const phaseOneCanvas = document.querySelector("#phase-one-canvas");
const pauseButton = document.querySelector("#pause-button");
const gameStateStatus = document.querySelector("#game-state-status");
const startButton = document.querySelector("#start-button");
const phaseOneStatus = document.querySelector("#game-status");
const context = canvas.getContext("2d");
const phaseOneContext = phaseOneCanvas.getContext("2d");

let gameState = GAME_STATES.MENU;
let currentLevel = Number(manuscriptEnvironment.dataset.level);
let frameRequestId = null;
let previousFrameTime = null;
let animationTime = 0;
let pixelRatio = 1;
let canvasWidth = 0;
let canvasHeight = 0;

function setGameState(nextState) {
  if (!Object.values(GAME_STATES).includes(nextState)) {
    throw new Error(`Unknown game state: ${nextState}`);
  }

  gameState = nextState;
  canvas.dataset.gameState = gameState;
  gameStateStatus.textContent = `State: ${gameState}`;
  pauseButton.textContent = gameState === GAME_STATES.PAUSED ? "Resume" : "Pause";
  pauseButton.disabled =
    gameState !== GAME_STATES.PLAYING && gameState !== GAME_STATES.PAUSED;
}

function showPanel(panelId) {
  const targetPanel = document.getElementById(panelId);
  if (!targetPanel) {
    throw new Error(`Unknown menu panel: ${panelId}`);
  }

  panels.forEach((panel) => {
    panel.hidden = panel.id !== panelId;
  });

  if (panelId === "environment-panel") {
    currentLevel = Number(manuscriptEnvironment.dataset.level);
    setGameState(GAME_STATES.PLAYING);
    resizeCanvas();
    startGameLoop();
    return;
  }

  stopGameLoop();
  setGameState(GAME_STATES.MENU);

  if (panelId === "phase-one-panel") {
    drawPhaseOneCanvas();
  }
}

function resizeCanvas() {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height || !context) {
    return;
  }

  pixelRatio = window.devicePixelRatio || 1;
  canvasWidth = width;
  canvasHeight = height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  draw();
}

function drawGear(centerX, centerY, radius) {
  const teeth = 12;
  context.beginPath();

  for (let point = 0; point < teeth * 4; point += 1) {
    const angle = (point / (teeth * 4)) * Math.PI * 2;
    const radiusAtPoint = point % 4 < 2 ? radius : radius * 0.78;
    const x = centerX + Math.cos(angle) * radiusAtPoint;
    const y = centerY + Math.sin(angle) * radiusAtPoint;

    if (point === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }

  context.closePath();
  context.fillStyle = "#c29a4f";
  context.strokeStyle = "#78572b";
  context.lineWidth = 1;
  context.fill();
  context.stroke();
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.48, 0, Math.PI * 2);
  context.fillStyle = "#ead8ad";
  context.fill();
  context.stroke();
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.16, 0, Math.PI * 2);
  context.fillStyle = "#8b642e";
  context.fill();
}

function drawMechanismSocket(centerX, centerY) {
  context.beginPath();
  context.arc(centerX, centerY, 12, 0, Math.PI * 2);
  context.fillStyle = "rgba(186, 143, 63, 0.34)";
  context.fill();
  context.strokeStyle = "#98713a";
  context.lineWidth = 1;
  context.stroke();
  context.beginPath();
  context.arc(centerX, centerY, 5, 0, Math.PI * 2);
  context.fillStyle = "#f3e7c7";
  context.fill();
  context.stroke();
}

function drawLaneDivider() {
  context.save();
  context.setLineDash([4, 6]);
  context.strokeStyle = "rgba(128, 92, 44, 0.56)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(canvasWidth / 2, 42);
  context.lineTo(canvasWidth / 2, canvasHeight - 42);
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = "rgba(104, 75, 38, 0.78)";
  context.font = "11px Georgia, serif";
  context.textAlign = "center";
  context.fillText("LEFT LANE", canvasWidth * 0.25, 25);
  context.fillText("RIGHT LANE", canvasWidth * 0.75, 25);

  [42, canvasHeight - 42].forEach((y) => {
    context.beginPath();
    context.arc(canvasWidth / 2, y, 3, 0, Math.PI * 2);
    context.fillStyle = "#a77a3e";
    context.fill();
  });
  context.restore();
}

function drawStateOverlay() {
  if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.MENU) {
    return;
  }

  context.fillStyle = "rgba(54, 37, 22, 0.42)";
  context.fillRect(0, 0, canvasWidth, canvasHeight);
  context.textAlign = "center";
  context.fillStyle = "#fff4d6";
  context.font = `bold ${Math.max(20, Math.min(canvasWidth * 0.08, 34))}px Georgia, serif`;
  const message = {
    [GAME_STATES.PAUSED]: "PAUSED",
    [GAME_STATES.WON]: "CHAPTER COMPLETE",
    [GAME_STATES.GAME_OVER]: "CHRONICLE ENDED"
  }[gameState];
  context.fillText(message, canvasWidth / 2, canvasHeight / 2);
}

function update(deltaSeconds) {
  if (gameState === GAME_STATES.PLAYING) {
    animationTime = (animationTime + deltaSeconds) % (Math.PI * 2);
  }
}

function draw() {
  if (!context || !canvasWidth || !canvasHeight) {
    return;
  }

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  const parchment = context.createLinearGradient(0, 0, canvasWidth, canvasHeight);
  parchment.addColorStop(0, "#f3e7c7");
  parchment.addColorStop(0.52, "#ead8ad");
  parchment.addColorStop(1, "#e1c995");
  context.fillStyle = parchment;
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  context.strokeStyle = "#9c753a";
  context.lineWidth = 2;
  context.strokeRect(5, 5, canvasWidth - 10, canvasHeight - 10);
  context.strokeStyle = "rgba(128, 92, 44, 0.48)";
  context.lineWidth = 1;
  context.strokeRect(10, 10, canvasWidth - 20, canvasHeight - 20);

  context.fillStyle = "rgba(135, 95, 40, 0.12)";
  for (let x = 20; x < canvasWidth - 20; x += 38) {
    for (let y = 18; y < canvasHeight - 18; y += 42) {
      context.fillRect(x + ((y / 42) % 2) * 9, y, 1, 1);
    }
  }

  drawGear(25, 25, 10);
  drawGear(canvasWidth - 25, 25, 10);
  drawGear(25, canvasHeight - 25, 10);
  drawGear(canvasWidth - 25, canvasHeight - 25, 10);
  drawMechanismSocket(25, canvasHeight / 2);
  drawMechanismSocket(canvasWidth - 25, canvasHeight / 2);

  context.beginPath();
  context.arc(canvasWidth / 2, 25, 3 + Math.sin(animationTime) * 0.7, 0, Math.PI * 2);
  context.fillStyle = "#aa7d36";
  context.fill();

  if (currentLevel === 2) {
    drawLaneDivider();
  }

  drawStateOverlay();
}

function gameLoop(timestamp) {
  const deltaSeconds = previousFrameTime === null
    ? 0
    : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;

  update(deltaSeconds);
  draw();
  frameRequestId = window.requestAnimationFrame(gameLoop);
}

function startGameLoop() {
  if (frameRequestId !== null) {
    return;
  }

  previousFrameTime = null;
  frameRequestId = window.requestAnimationFrame(gameLoop);
}

function stopGameLoop() {
  if (frameRequestId === null) {
    return;
  }

  window.cancelAnimationFrame(frameRequestId);
  frameRequestId = null;
  previousFrameTime = null;
}

function drawPhaseOneCanvas(isStarted = false) {
  if (!phaseOneContext) {
    phaseOneStatus.textContent = "Canvas could not be initialized in this browser.";
    startButton.disabled = true;
    return;
  }

  const { width, height } = phaseOneCanvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  phaseOneCanvas.width = Math.round(width * ratio);
  phaseOneCanvas.height = Math.round(height * ratio);
  phaseOneContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  phaseOneContext.clearRect(0, 0, width, height);
  phaseOneContext.fillStyle = "#efe2c2";
  phaseOneContext.fillRect(0, 0, width, height);
  phaseOneContext.strokeStyle = "#a88754";
  phaseOneContext.lineWidth = 1;
  phaseOneContext.strokeRect(16, 16, width - 32, height - 32);
  phaseOneContext.textAlign = "center";
  phaseOneContext.fillStyle = "#50391f";
  phaseOneContext.font = `bold ${Math.max(20, Math.min(width * 0.045, 38))}px Georgia, serif`;
  phaseOneContext.fillText(
    isStarted ? "Canvas and button are working!" : "Your story begins here",
    width / 2,
    height / 2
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
    currentLevel = Number(level);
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

pauseButton.addEventListener("click", () => {
  if (gameState === GAME_STATES.PLAYING) {
    setGameState(GAME_STATES.PAUSED);
  } else if (gameState === GAME_STATES.PAUSED) {
    setGameState(GAME_STATES.PLAYING);
  }
});

startButton.addEventListener("click", () => {
  phaseOneStatus.textContent = "Canvas and Start Game button are working.";
  drawPhaseOneCanvas(true);
});

window.addEventListener("resize", () => {
  if (!document.querySelector("#environment-panel").hidden) {
    resizeCanvas();
  }

  if (!document.querySelector("#phase-one-panel").hidden) {
    drawPhaseOneCanvas();
  }
});

setGameState(GAME_STATES.MENU);