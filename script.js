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
const mechanismPosition = document.querySelector("#mechanism-position");
const activationStatus = document.querySelector("#activation-status");
const activationLamp = document.querySelector("#activation-lamp");
const activationToggle = document.querySelector("#activation-toggle");
const directionButtons = document.querySelectorAll("[data-direction]");
const startButton = document.querySelector("#start-button");
const phaseOneStatus = document.querySelector("#game-status");
const context = canvas.getContext("2d");
const phaseOneContext = phaseOneCanvas.getContext("2d");

const collimator = { x: 0.5, y: 0.5, active: false };
const movementKeys = new Set();
const movementKeyCodes = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD"
]);
const directionVectors = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0]
};
const collimatorSpeed = 0.62;
const collimatorStep = 0.05;
const collimatorMinimum = 0.18;
const collimatorMaximum = 0.82;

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
  directionButtons.forEach((button) => {
    button.disabled = gameState !== GAME_STATES.PLAYING;
  });
  activationToggle.disabled = gameState !== GAME_STATES.PLAYING;

  if (gameState !== GAME_STATES.PLAYING) {
    movementKeys.clear();
  }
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

function updateCollimatorPosition(horizontalDelta, verticalDelta) {
  const nextX = Math.max(
    collimatorMinimum,
    Math.min(collimatorMaximum, collimator.x + horizontalDelta)
  );
  const nextY = Math.max(
    collimatorMinimum,
    Math.min(collimatorMaximum, collimator.y + verticalDelta)
  );

  if (nextX === collimator.x && nextY === collimator.y) {
    return false;
  }

  collimator.x = nextX;
  collimator.y = nextY;
  updateMechanismReadouts();
  return true;
}

function updateCollimator(deltaSeconds) {
  const horizontalDirection =
    Number(movementKeys.has("ArrowRight") || movementKeys.has("KeyD")) -
    Number(movementKeys.has("ArrowLeft") || movementKeys.has("KeyA"));
  const verticalDirection =
    Number(movementKeys.has("ArrowDown") || movementKeys.has("KeyS")) -
    Number(movementKeys.has("ArrowUp") || movementKeys.has("KeyW"));

  if (horizontalDirection || verticalDirection) {
    updateCollimatorPosition(
      horizontalDirection * collimatorSpeed * deltaSeconds,
      verticalDirection * collimatorSpeed * deltaSeconds
    );
  }
}

function updateMechanismReadouts() {
  const positionText = `Position: X ${Math.round(collimator.x * 100)}%, Y ${Math.round(collimator.y * 100)}%`;
  const activeText = collimator.active ? "Active" : "Inactive";
  const activeValue = String(collimator.active);

  if (mechanismPosition.textContent !== positionText) {
    mechanismPosition.textContent = positionText;
  }
  if (activationStatus.textContent !== activeText) {
    activationStatus.textContent = activeText;
  }
  if (activationLamp.dataset.active !== activeValue) {
    activationLamp.dataset.active = activeValue;
  }
  if (activationToggle.getAttribute("aria-pressed") !== activeValue) {
    activationToggle.setAttribute("aria-pressed", activeValue);
    activationToggle.textContent = collimator.active
      ? "Deactivate Collimator"
      : "Activate Collimator";
    activationToggle.classList.toggle("is-active", collimator.active);
  }
}

function setCollimatorActive(isActive) {
  collimator.active = isActive;
  updateMechanismReadouts();
  draw();
}

function drawCollimatorAndRays(laneLeft, laneRight, laneTop, laneBottom) {
  const laneWidth = laneRight - laneLeft;
  const laneHeight = laneBottom - laneTop;
  const centerX = laneLeft + collimator.x * laneWidth;
  const centerY = laneTop + collimator.y * laneHeight;
  const deviceWidth = Math.max(28, Math.min(42, laneWidth * 0.14));
  const deviceHeight = Math.min(90, laneHeight * 0.32);
  const frontX = centerX - deviceWidth / 2;
  const backX = centerX + deviceWidth / 2;
  const raySpread = Math.min(23, laneHeight * 0.1);
  const rayStart = laneLeft + 12;

  context.save();
  context.lineWidth = 1.5;
  context.strokeStyle = collimator.active ? "#c9973f" : "rgba(151, 111, 49, 0.64)";

  [-raySpread, 0, raySpread].forEach((offset) => {
    context.beginPath();
    context.moveTo(rayStart, centerY + offset);
    context.lineTo(frontX, centerY + offset);
    context.stroke();
  });

  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(frontX, centerY - raySpread);
  context.lineTo(backX, centerY - 2);
  context.moveTo(frontX, centerY);
  context.lineTo(backX, centerY);
  context.moveTo(frontX, centerY + raySpread);
  context.lineTo(backX, centerY + 2);
  context.stroke();

  context.setLineDash(collimator.active ? [] : [4, 5]);
  context.lineWidth = collimator.active ? 3 : 1.5;
  context.strokeStyle = collimator.active ? "#f0bf50" : "rgba(173, 132, 59, 0.62)";
  context.shadowColor = collimator.active ? "rgba(239, 185, 65, 0.88)" : "transparent";
  context.shadowBlur = collimator.active ? 9 : 0;
  context.beginPath();
  context.moveTo(backX, centerY);
  context.lineTo(laneRight - 10, centerY);
  context.stroke();
  context.setLineDash([]);
  context.shadowBlur = 0;

  const deviceTop = centerY - deviceHeight / 2;
  const deviceLeft = centerX - deviceWidth / 2;
  const housing = context.createLinearGradient(deviceLeft, deviceTop, deviceLeft + deviceWidth, deviceTop);
  housing.addColorStop(0, "#8a622d");
  housing.addColorStop(0.28, "#e5c779");
  housing.addColorStop(0.52, "#fff0bc");
  housing.addColorStop(0.78, "#c49a4e");
  housing.addColorStop(1, "#765329");
  context.fillStyle = housing;
  context.strokeStyle = "#755326";
  context.lineWidth = 1.5;
  context.shadowColor = collimator.active ? "rgba(239, 185, 65, 0.7)" : "transparent";
  context.shadowBlur = collimator.active ? 10 : 0;
  context.fillRect(deviceLeft, deviceTop, deviceWidth, deviceHeight);
  context.strokeRect(deviceLeft, deviceTop, deviceWidth, deviceHeight);
  context.shadowBlur = 0;

  context.beginPath();
  context.arc(centerX, centerY, Math.max(7, deviceWidth * 0.25), 0, Math.PI * 2);
  const lens = context.createRadialGradient(
    centerX - 3,
    centerY - 3,
    1,
    centerX,
    centerY,
    Math.max(7, deviceWidth * 0.25)
  );
  lens.addColorStop(0, collimator.active ? "#fff6c8" : "#f4e7c7");
  lens.addColorStop(0.55, collimator.active ? "#e4b54e" : "#c8b07b");
  lens.addColorStop(1, "#72512a");
  context.fillStyle = lens;
  context.strokeStyle = collimator.active ? "#fff0ad" : "#6e4c24";
  context.lineWidth = 1.5;
  context.fill();
  context.stroke();

  [deviceTop + 8, deviceTop + deviceHeight - 8].forEach((y) => {
    context.beginPath();
    context.arc(centerX, y, 2.2, 0, Math.PI * 2);
    context.fillStyle = "#694a23";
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
    updateCollimator(deltaSeconds);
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
    drawCollimatorAndRays(0, canvasWidth / 2, 38, canvasHeight - 16);
    drawCollimatorAndRays(canvasWidth / 2, canvasWidth, 38, canvasHeight - 16);
  } else {
    drawCollimatorAndRays(0, canvasWidth, 38, canvasHeight - 16);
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

directionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (gameState !== GAME_STATES.PLAYING) {
      return;
    }

    const [horizontal, vertical] = directionVectors[button.dataset.direction];
    if (updateCollimatorPosition(horizontal * collimatorStep, vertical * collimatorStep)) {
      draw();
    }
  });
});

activationToggle.addEventListener("click", () => {
  if (gameState === GAME_STATES.PLAYING) {
    setCollimatorActive(!collimator.active);
  }
});

document.addEventListener("keydown", (event) => {
  if (gameState !== GAME_STATES.PLAYING || document.querySelector("#environment-panel").hidden) {
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    if (!event.repeat) {
      setCollimatorActive(!collimator.active);
    }
  } else if (movementKeyCodes.has(event.code)) {
    event.preventDefault();
    movementKeys.add(event.code);
  }
});

document.addEventListener("keyup", (event) => {
  movementKeys.delete(event.code);
});

window.addEventListener("blur", () => {
  movementKeys.clear();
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

updateMechanismReadouts();
setGameState(GAME_STATES.MENU);