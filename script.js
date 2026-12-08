const GAME_STATES = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  WON: "WON",
  GAME_OVER: "GAME_OVER"
});

const panels = Array.from(document.querySelectorAll(".screen-panel"));
const panelNavigationButtons = document.querySelectorAll("[data-panel-target]");
const levelCards = document.querySelectorAll(".level-card[data-level]");
const levelStatus = document.querySelector("#level-status");
const openEnvironmentButton = document.querySelector("#open-environment-button");
const environmentPanel = document.querySelector("#environment-panel");
const manuscriptEnvironment = document.querySelector("#manuscript-environment");
const environmentHeading = document.querySelector("#environment-heading");
const folioKicker = document.querySelector("#folio-kicker");
const folioTitle = document.querySelector("#folio-title");
const soundToggle = document.querySelector("#sound-toggle");
const soundVolumeControl = document.querySelector("#sound-volume");
const soundVolumeValue = document.querySelector("#sound-volume-value");
const soundStatus = document.querySelector("#sound-status");
const canvas = document.querySelector("#game-canvas");
const phaseOneCanvas = document.querySelector("#phase-one-canvas");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const gameStateStatus = document.querySelector("#game-state-status");
const gameStateOverlay = document.querySelector("#game-state-overlay");
const pauseStateScreen = document.querySelector("#pause-state-screen");
const victoryStateScreen = document.querySelector("#victory-state-screen");
const gameOverStateScreen = document.querySelector("#game-over-state-screen");
const stateResumeButton = document.querySelector("#state-resume-button");
const stateRestartButton = document.querySelector("#state-restart-button");
const victoryTargetCount = document.querySelector("#victory-target-count");
const victoryFinalScore = document.querySelector("#victory-final-score");
const victoryEfficiency = document.querySelector("#victory-efficiency");
const gameOverReasonValue = document.querySelector("#game-over-reason");
const gameOverFinalScore = document.querySelector("#game-over-final-score");
const resourceHud = document.querySelector(".resource-hud");
const sealEnergyMeter = document.querySelector("#seal-energy-meter");
const sealEnergyCard = document.querySelector("#seal-energy-card");
const sealEnergyValue = document.querySelector("#seal-energy-value");
const sealEnergyMaximum = document.querySelector("#seal-energy-maximum");
const energyWarning = document.querySelector("#energy-warning");
const inkIntegrityMeter = document.querySelector("#ink-integrity-meter");
const inkIntegrityValue = document.querySelector("#ink-integrity-value");
const inkWarning = document.querySelector("#ink-warning");
const activationCounterValue = document.querySelector("#activation-counter-value");
const tutorialGuide = document.querySelector("#tutorial-guide");
const levelTwoGuide = document.querySelector("#level-two-guide");
const scoreValue = document.querySelector("#score-value");
const bestScoreValue = document.querySelector("#best-score-value");
const bestScoreLabel = document.querySelector("#best-score-label");
const successfulAlignmentValue = document.querySelector("#successful-alignment-value");
const failedAttemptValue = document.querySelector("#failed-attempt-value");
const scoreFeedback = document.querySelector("#score-feedback");
const scoreStorageWarning = document.querySelector("#score-storage-warning");
const conveyorDirectionLabel = document.querySelector("#conveyor-direction-label");
const conveyorDirectionValue = document.querySelector("#conveyor-direction-value");
const laneSelector = document.querySelector("#lane-selector");
const laneSelectButtons = document.querySelectorAll("[data-select-lane]");
const mechanismPosition = document.querySelector("#mechanism-position");
const activationStatus = document.querySelector("#activation-status");
const activationLamp = document.querySelector("#activation-lamp");
const activationToggle = document.querySelector("#activation-toggle");
const targetStatus = document.querySelector("#target-status");
const controlFeedback = document.querySelector("#control-feedback");
const directionButtons = document.querySelectorAll("[data-direction]");
const startButton = document.querySelector("#start-button");
const phaseOneStatus = document.querySelector("#game-status");
const context = canvas.getContext("2d");
const phaseOneContext = phaseOneCanvas.getContext("2d");
const backgroundCanvas = document.createElement("canvas");
const backgroundContext = backgroundCanvas.getContext("2d");

const collimatorsByLevel = {
  1: [createCollimator()],
  2: [createCollimator(), createCollimator()]
};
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
const raysPerLane = 3;
const raySpeed = 0.46;
const beamHalfSpread = 1.25;
const beamRayRadius = 1;
const inkWarningThreshold = 25;
const targetConfigs = {
  1: [
    { laneIndex: 0, label: "I", x: 0.88, y: 0.65, halfWidth: 0.04, halfHeight: 0.055, approachRange: 0.18 }
  ],
  2: [
    { laneIndex: 0, label: "A", x: 0.9, y: 0.73, halfWidth: 0.032, halfHeight: 0.03, approachRange: 0.12 },
    { laneIndex: 1, label: "B", x: 0.9, y: 0.55, halfWidth: 0.032, halfHeight: 0.03, approachRange: 0.12 }
  ]
};
const conveyorConfigs = {
  1: [
    { laneIndex: 0, direction: 1, speed: 0.02, minY: 0.46, maxY: 0.82 }
  ],
  2: [
    { laneIndex: 0, direction: -1, speed: 0.035, minY: 0.46, maxY: 0.82 },
    { laneIndex: 1, direction: 1, speed: 0.035, minY: 0.46, maxY: 0.82 }
  ]
};
const conveyorDirectionsByLevel = {
  1: conveyorConfigs[1].map((conveyor) => conveyor.direction),
  2: conveyorConfigs[2].map((conveyor) => conveyor.direction)
};
const resourceConfigs = {
  1: {
    maxSealEnergy: 10,
    activationCost: 1,
    alignmentRefund: 1,
    inkDrainPerSecond: 0.05
  },
  2: {
    maxSealEnergy: 6,
    activationCost: 1,
    alignmentRefund: 1,
    inkDrainPerSecond: 0.15
  }
};
const scoringConfigs = {
  1: {
    alignmentPoints: 100,
    maxAccuracyBonus: 50,
    maxEfficiencyBonus: 30,
    maxSpeedBonus: 50,
    speedBonusWindowSeconds: 45
  },
  2: {
    alignmentPoints: 100,
    maxAccuracyBonus: 50,
    maxEfficiencyBonus: 30,
    maxSpeedBonus: 50,
    speedBonusWindowSeconds: 90
  }
};
const bestScoresStorageKey = "parchmentSealCollimatorBestScores";
const soundProfiles = Object.freeze({
  button: {
    wave: "sine",
    gain: 0.12,
    notes: [{ frequency: 660, duration: 0.045 }]
  },
  activation: {
    wave: "triangle",
    gain: 0.2,
    notes: [
      { frequency: 245, slideTo: 420, duration: 0.15 },
      { frequency: 490, duration: 0.11, delay: 0.07 }
    ]
  },
  alignment: {
    wave: "sine",
    gain: 0.19,
    notes: [
      { frequency: 660, duration: 0.13 },
      { frequency: 880, duration: 0.19, delay: 0.08 }
    ]
  },
  failure: {
    wave: "triangle",
    gain: 0.16,
    notes: [
      { frequency: 280, duration: 0.14 },
      { frequency: 185, duration: 0.2, delay: 0.1 }
    ]
  },
  energyWarning: {
    wave: "sine",
    gain: 0.13,
    notes: [{ frequency: 390, duration: 0.18 }]
  },
  inkWarning: {
    wave: "sine",
    gain: 0.13,
    notes: [
      { frequency: 330, duration: 0.17 },
      { frequency: 294, duration: 0.2, delay: 0.14 }
    ]
  },
  reversal: {
    wave: "triangle",
    gain: 0.16,
    notes: [
      { frequency: 330, duration: 0.12 },
      { frequency: 494, duration: 0.12, delay: 0.07 },
      { frequency: 659, duration: 0.18, delay: 0.14 }
    ]
  },
  victory: {
    wave: "sine",
    gain: 0.17,
    notes: [
      { frequency: 523, duration: 0.2 },
      { frequency: 659, duration: 0.2, delay: 0.11 },
      { frequency: 784, duration: 0.3, delay: 0.22 }
    ]
  },
  gameOver: {
    wave: "triangle",
    gain: 0.16,
    notes: [
      { frequency: 392, duration: 0.18 },
      { frequency: 294, duration: 0.2, delay: 0.14 },
      { frequency: 220, duration: 0.28, delay: 0.28 }
    ]
  }
});

let gameState = GAME_STATES.MENU;
let currentLevel = Number(manuscriptEnvironment.dataset.level);
let resources = createResources(currentLevel);
let scoreStats = createScoreStats();
let bestScoresByLevel = loadBestScores();
let levelElapsedSeconds = 0;
let selectedLaneIndex = 0;
let targets = createTargets(currentLevel);
let rays = createRays(1);
let frameRequestId = null;
let previousFrameTime = null;
let animationTime = 0;
let pixelRatio = 1;
let canvasWidth = 0;
let canvasHeight = 0;
let reversalFlashRemaining = 0;
let gameOverReason = "";
let soundEnabled = soundToggle.getAttribute("aria-pressed") === "true";
let soundVolume = Number(soundVolumeControl.value) / 100;
let audioContext = null;
let soundMasterGain = null;
let audioUnavailable = false;
let energyWarningWasActive = false;
let inkWarningWasActive = false;

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    audioUnavailable = true;
    soundStatus.textContent = "Web Audio is not supported by this browser.";
    return null;
  }

  if (!audioContext) {
    try {
      audioContext = new AudioContextConstructor();
    } catch (error) {
      audioUnavailable = true;
      console.error("Could not initialize game audio.", error);
      soundStatus.textContent = "Game audio could not be initialized in this browser.";
      return null;
    }

    soundMasterGain = audioContext.createGain();
    soundMasterGain.gain.value = soundEnabled ? soundVolume : 0;
    soundMasterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      audioUnavailable = true;
      console.error("Could not resume game audio.", error);
      soundStatus.textContent = "Game audio could not be started. Check browser audio permissions.";
    });
  }

  return audioContext;
}

function playSound(name) {
  const profile = soundProfiles[name];
  if (!profile) {
    throw new RangeError(`Unknown sound effect: ${name}`);
  }
  if (!soundEnabled || soundVolume === 0) {
    return;
  }

  const audio = getAudioContext();
  if (!audio || !soundMasterGain) {
    return;
  }

  profile.notes.forEach((note) => {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const startTime = audio.currentTime + (note.delay || 0);
    const endTime = startTime + note.duration;
    const peakGain = profile.gain;

    oscillator.type = profile.wave;
    oscillator.frequency.setValueAtTime(note.frequency, startTime);
    if (note.slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(note.slideTo, endTime);
    }
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
    oscillator.connect(envelope);
    envelope.connect(soundMasterGain);
    oscillator.start(startTime);
    oscillator.stop(endTime);
  });
}

function updateSoundSettings() {
  soundEnabled = soundToggle.getAttribute("aria-pressed") === "true";
  soundVolume = Math.max(0, Math.min(1, Number(soundVolumeControl.value) / 100));
  soundToggle.textContent = `Sound: ${soundEnabled ? "On" : "Off"}`;
  soundVolumeValue.textContent = `${Math.round(soundVolume * 100)}%`;

  if (soundMasterGain && audioContext) {
    soundMasterGain.gain.setTargetAtTime(
      soundEnabled ? soundVolume : 0,
      audioContext.currentTime,
      0.02
    );
  }

  if (!audioUnavailable) {
    soundStatus.textContent = !soundEnabled
      ? "Sound effects are muted."
      : soundVolume === 0
        ? "Volume is at 0%; sound effects are inaudible."
        : "Original sound effects are generated locally and play after interaction.";
  }
}

function createCollimator() {
  return { x: 0.5, y: 0.5, active: false };
}

function getLaneCount() {
  return currentLevel === 2 ? 2 : 1;
}

function getConveyorConfig(laneIndex) {
  const conveyor = conveyorConfigs[currentLevel].find(
    (laneConveyor) => laneConveyor.laneIndex === laneIndex
  );
  if (!conveyor) {
    throw new RangeError(`Missing conveyor configuration for lane ${laneIndex}`);
  }
  return conveyor;
}

function getConveyorDirection(laneIndex) {
  const conveyorIndex = conveyorConfigs[currentLevel].findIndex(
    (conveyor) => conveyor.laneIndex === laneIndex
  );
  if (conveyorIndex < 0) {
    throw new RangeError(`Missing conveyor direction for lane ${laneIndex}`);
  }
  return conveyorDirectionsByLevel[currentLevel][conveyorIndex];
}

function resetConveyorDirections() {
  conveyorDirectionsByLevel[currentLevel] = conveyorConfigs[currentLevel].map(
    (conveyor) => conveyor.direction
  );
  reversalFlashRemaining = 0;
  updateConveyorDirectionHud();
}

function reverseConveyors() {
  conveyorDirectionsByLevel[currentLevel] =
    conveyorDirectionsByLevel[currentLevel].map((direction) => -direction);
  reversalFlashRemaining = 1.6;
  updateConveyorDirectionHud();
  playSound("reversal");
}

function updateConveyorDirectionHud() {
  const directionName = (laneIndex) =>
    getConveyorDirection(laneIndex) > 0 ? "Down" : "Up";
  const isLevelTwo = currentLevel === 2;
  conveyorDirectionLabel.textContent = isLevelTwo
    ? "Conveyor Directions"
    : "Conveyor Direction";
  conveyorDirectionValue.textContent = !isLevelTwo
    ? directionName(0)
    : `Left ${directionName(0)} · Right ${directionName(1)}`;
}

function createResources(level) {
  const config = resourceConfigs[level];
  if (!config) {
    throw new RangeError(`Missing resource configuration for level ${level}`);
  }

  return {
    sealEnergy: config.maxSealEnergy,
    inkIntegrity: 100,
    activationCount: 0
  };
}

function createScoreStats() {
  return {
    totalScore: 0,
    successfulAlignments: 0,
    failedAttempts: 0
  };
}

function loadBestScores() {
  const emptyScores = { 1: 0, 2: 0 };
  try {
    const storedScores = window.localStorage.getItem(bestScoresStorageKey);
    if (storedScores === null) {
      return emptyScores;
    }

    const parsedScores = JSON.parse(storedScores);
    if (
      !parsedScores ||
      !Number.isSafeInteger(parsedScores[1]) ||
      parsedScores[1] < 0 ||
      !Number.isSafeInteger(parsedScores[2]) ||
      parsedScores[2] < 0
    ) {
      throw new TypeError("Saved best-score data has an invalid format.");
    }
    return { 1: parsedScores[1], 2: parsedScores[2] };
  } catch (error) {
    console.error("Could not load saved best scores.", error);
    scoreStorageWarning.hidden = false;
    return emptyScores;
  }
}

function saveBestScores() {
  try {
    window.localStorage.setItem(bestScoresStorageKey, JSON.stringify(bestScoresByLevel));
  } catch (error) {
    console.error("Could not save best scores.", error);
    scoreStorageWarning.hidden = false;
  }
}

function updateScoreHud(feedback) {
  scoreValue.textContent = String(scoreStats.totalScore);
  bestScoreValue.textContent = String(bestScoresByLevel[currentLevel]);
  bestScoreLabel.textContent = "Best Score";
  successfulAlignmentValue.textContent = String(scoreStats.successfulAlignments);
  failedAttemptValue.textContent = String(scoreStats.failedAttempts);
  if (feedback !== undefined) {
    scoreFeedback.textContent = feedback;
  }
}

function resetScoreStats() {
  scoreStats = createScoreStats();
  levelElapsedSeconds = 0;
  updateScoreHud("Complete target alignments to earn points.");
}

function calculateTargetReward(target) {
  const config = scoringConfigs[currentLevel];
  const maxEnergy = resourceConfigs[currentLevel].maxSealEnergy;
  const accuracyBonus = Math.round(
    config.maxAccuracyBonus / (target.failedAttempts + 1)
  );
  const efficiencyRatio = Math.max(
    0,
    Math.min(1, resources.sealEnergy / maxEnergy)
  );
  const efficiencyBonus = Math.round(
    config.maxEfficiencyBonus * efficiencyRatio
  );
  const speedRatio = Math.max(
    0,
    1 - levelElapsedSeconds / config.speedBonusWindowSeconds
  );
  const speedBonus = Math.round(config.maxSpeedBonus * speedRatio);

  return {
    alignment: config.alignmentPoints,
    accuracy: accuracyBonus,
    efficiency: efficiencyBonus,
    speed: speedBonus,
    total: config.alignmentPoints + accuracyBonus + efficiencyBonus + speedBonus
  };
}

function awardTargetScore(target) {
  if (target.rewarded) {
    return;
  }

  target.rewarded = true;
  const reward = calculateTargetReward(target);
  scoreStats.totalScore += reward.total;
  scoreStats.successfulAlignments += 1;
  const newBest = scoreStats.totalScore > bestScoresByLevel[currentLevel];
  if (newBest) {
    bestScoresByLevel[currentLevel] = scoreStats.totalScore;
    saveBestScores();
  }
  updateScoreHud(
    `Target ${target.label} aligned: +${reward.total} ` +
    `(alignment ${reward.alignment}, accuracy +${reward.accuracy}, ` +
    `efficiency +${reward.efficiency}, speed +${reward.speed}).` +
    (newBest ? " New level best!" : "")
  );
}

function resetResources() {
  resources = createResources(currentLevel);
  resetConveyorDirections();
  updateResourceHud();
}

function updateResourceHud() {
  const config = resourceConfigs[currentLevel];
  const inkText = resources.inkIntegrity.toFixed(2);
  const inkOpacity = Math.max(0, Math.min(1, resources.inkIntegrity / 100));
  const isInkWarning = resources.inkIntegrity > 0 &&
    resources.inkIntegrity <= inkWarningThreshold;
  const isEnergyWarning = resources.sealEnergy > 0 && resources.sealEnergy <= 2;

  if (isEnergyWarning && !energyWarningWasActive) {
    playSound("energyWarning");
  }
  if (isInkWarning && !inkWarningWasActive) {
    playSound("inkWarning");
  }
  energyWarningWasActive = isEnergyWarning;
  inkWarningWasActive = isInkWarning;

  sealEnergyMeter.max = config.maxSealEnergy;
  sealEnergyMeter.value = resources.sealEnergy;
  sealEnergyMeter.textContent = `${resources.sealEnergy} of ${config.maxSealEnergy}`;
  sealEnergyCard.dataset.warning = String(isEnergyWarning);
  energyWarning.hidden = !isEnergyWarning;
  sealEnergyValue.textContent = String(resources.sealEnergy);
  sealEnergyMaximum.textContent = String(config.maxSealEnergy);
  inkIntegrityMeter.value = resources.inkIntegrity;
  inkIntegrityMeter.textContent = `${inkText}%`;
  inkIntegrityValue.textContent = inkText;
  inkWarning.hidden = !isInkWarning;
  resourceHud.dataset.inkWarning = String(isInkWarning);
  manuscriptEnvironment.dataset.inkWarning = String(isInkWarning);
  manuscriptEnvironment.style.setProperty("--marginalia-ink-opacity", inkOpacity.toFixed(3));
  activationCounterValue.textContent = String(resources.activationCount);
}

function restoreSealEnergy() {
  const config = resourceConfigs[currentLevel];
  const previousEnergy = resources.sealEnergy;
  resources.sealEnergy = Math.min(
    config.maxSealEnergy,
    resources.sealEnergy + config.alignmentRefund
  );
  const restoredEnergy = resources.sealEnergy - previousEnergy;

  if (restoredEnergy > 0) {
    updateResourceHud();
    updateControlFeedback(
      `Alignment restored ${restoredEnergy} Seal Energy charge${restoredEnergy === 1 ? "" : "s"}.`
    );
  }
}

function getCollimator(laneIndex = selectedLaneIndex) {
  const collimator = collimatorsByLevel[currentLevel][laneIndex];
  if (!collimator) {
    throw new RangeError(`Unknown lane index: ${laneIndex}`);
  }
  return collimator;
}

function updateControlFeedback(message) {
  controlFeedback.textContent = message;
}

function selectLane(laneIndex, announce = true) {
  if (!Number.isInteger(laneIndex) || laneIndex < 0 || laneIndex >= getLaneCount()) {
    throw new RangeError(`Unknown lane index: ${laneIndex}`);
  }

  selectedLaneIndex = laneIndex;
  canvas.dataset.selectedLane = String(laneIndex);
  laneSelector.hidden = currentLevel !== 2;
  laneSelectButtons.forEach((button) => {
    const isSelected = Number(button.dataset.selectLane) === laneIndex;
    button.setAttribute("aria-pressed", String(isSelected));
  });
  updateMechanismReadouts();
  draw();

  if (announce) {
    updateControlFeedback(
      currentLevel === 2
        ? `Selected ${laneIndex === 0 ? "left" : "right"} lane.`
        : "Selected Level 1 lane."
    );
  }
}

function updateGameStateOverlay() {
  const isPaused = gameState === GAME_STATES.PAUSED;
  const isWon = gameState === GAME_STATES.WON;
  const isGameOver = gameState === GAME_STATES.GAME_OVER;
  const isVisible = isPaused || isWon || isGameOver;

  pauseStateScreen.hidden = !isPaused;
  victoryStateScreen.hidden = !isWon;
  gameOverStateScreen.hidden = !isGameOver;
  stateResumeButton.hidden = !isPaused;
  gameStateOverlay.dataset.state = gameState;
  gameStateOverlay.hidden = !isVisible;

  if (isWon) {
    const maximumEnergy = resourceConfigs[currentLevel].maxSealEnergy;
    const efficiency = Math.round((resources.sealEnergy / maximumEnergy) * 100);
    const completedTargets = targets.filter((target) => target.reached).length;
    victoryTargetCount.textContent = `${completedTargets} / ${targets.length}`;
    victoryFinalScore.textContent = String(scoreStats.totalScore);
    victoryEfficiency.textContent =
      `${efficiency}% (${resources.sealEnergy}/${maximumEnergy} charges)`;
  } else if (isGameOver) {
    gameOverReasonValue.textContent = gameOverReason;
    gameOverFinalScore.textContent = String(scoreStats.totalScore);
  }

  if (isVisible) {
    const titleId = isPaused
      ? "pause-state-title"
      : isWon
        ? "victory-state-title"
        : "game-over-state-title";
    gameStateOverlay.setAttribute("aria-labelledby", titleId);
    document.getElementById(titleId).focus();
  }
}

function setGameState(nextState) {
  if (!Object.values(GAME_STATES).includes(nextState)) {
    throw new Error(`Unknown game state: ${nextState}`);
  }

  const previousState = gameState;
  gameState = nextState;
  canvas.dataset.gameState = gameState;
  gameStateStatus.textContent = `State: ${gameState}`;
  pauseButton.textContent = "Pause";
  pauseButton.disabled = gameState !== GAME_STATES.PLAYING;
  restartButton.disabled = gameState !== GAME_STATES.PLAYING;
  directionButtons.forEach((button) => {
    button.disabled = gameState !== GAME_STATES.PLAYING;
  });
  activationToggle.disabled = gameState !== GAME_STATES.PLAYING;
  laneSelectButtons.forEach((button) => {
    button.disabled = gameState !== GAME_STATES.PLAYING;
  });

  if (gameState !== GAME_STATES.PLAYING) {
    movementKeys.clear();
    stopGameLoop();
  } else {
    startGameLoop();
  }

  updateGameStateOverlay();
  if (!environmentPanel.hidden) {
    draw();
  }

  if (previousState !== gameState && gameState === GAME_STATES.WON) {
    window.setTimeout(() => {
      if (gameState === GAME_STATES.WON) {
        playSound("victory");
      }
    }, 220);
  } else if (previousState !== gameState && gameState === GAME_STATES.GAME_OVER) {
    playSound("gameOver");
  }
}

function endGame(controlMessage, targetMessage) {
  collimatorsByLevel[currentLevel].forEach((collimator) => {
    collimator.active = false;
  });
  gameOverReason = targetMessage;
  updateMechanismReadouts();
  setGameState(GAME_STATES.GAME_OVER);
  updateControlFeedback(controlMessage);
  targetStatus.dataset.outcome = "failed";
  targetStatus.textContent = `Game Over: ${targetMessage}`;
}

function togglePause() {
  if (gameState === GAME_STATES.PLAYING) {
    setGameState(GAME_STATES.PAUSED);
    updateControlFeedback("Game paused.");
  } else if (gameState === GAME_STATES.PAUSED) {
    setGameState(GAME_STATES.PLAYING);
    updateControlFeedback("Game resumed.");
    pauseButton.focus();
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
    tutorialGuide.hidden = currentLevel !== 1;
    levelTwoGuide.hidden = currentLevel !== 2;
    selectLane(Math.min(selectedLaneIndex, getLaneCount() - 1), false);
    setGameState(GAME_STATES.PLAYING);
    resizeCanvas();
    return;
  }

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
  cacheStaticBackground();
  draw();
}

function drawGear(centerX, centerY, radius, drawingContext = context) {
  const teeth = 12;
  drawingContext.beginPath();

  for (let point = 0; point < teeth * 4; point += 1) {
    const angle = (point / (teeth * 4)) * Math.PI * 2;
    const radiusAtPoint = point % 4 < 2 ? radius : radius * 0.78;
    const x = centerX + Math.cos(angle) * radiusAtPoint;
    const y = centerY + Math.sin(angle) * radiusAtPoint;

    if (point === 0) {
      drawingContext.moveTo(x, y);
    } else {
      drawingContext.lineTo(x, y);
    }
  }

  drawingContext.closePath();
  drawingContext.fillStyle = "#c29a4f";
  drawingContext.strokeStyle = "#78572b";
  drawingContext.lineWidth = 1;
  drawingContext.fill();
  drawingContext.stroke();
  drawingContext.beginPath();
  drawingContext.arc(centerX, centerY, radius * 0.48, 0, Math.PI * 2);
  drawingContext.fillStyle = "#ead8ad";
  drawingContext.fill();
  drawingContext.stroke();
  drawingContext.beginPath();
  drawingContext.arc(centerX, centerY, radius * 0.16, 0, Math.PI * 2);
  drawingContext.fillStyle = "#8b642e";
  drawingContext.fill();
}

function drawMechanismSocket(centerX, centerY, drawingContext = context) {
  drawingContext.beginPath();
  drawingContext.arc(centerX, centerY, 12, 0, Math.PI * 2);
  drawingContext.fillStyle = "rgba(186, 143, 63, 0.34)";
  drawingContext.fill();
  drawingContext.strokeStyle = "#98713a";
  drawingContext.lineWidth = 1;
  drawingContext.stroke();
  drawingContext.beginPath();
  drawingContext.arc(centerX, centerY, 5, 0, Math.PI * 2);
  drawingContext.fillStyle = "#f3e7c7";
  drawingContext.fill();
  drawingContext.stroke();
}

function drawStaticBackground(drawingContext) {
  const parchment = drawingContext.createLinearGradient(0, 0, canvasWidth, canvasHeight);
  parchment.addColorStop(0, "#f3e7c7");
  parchment.addColorStop(0.52, "#ead8ad");
  parchment.addColorStop(1, "#e1c995");
  drawingContext.fillStyle = parchment;
  drawingContext.fillRect(0, 0, canvasWidth, canvasHeight);

  drawingContext.strokeStyle = "#9c753a";
  drawingContext.lineWidth = 2;
  drawingContext.strokeRect(5, 5, canvasWidth - 10, canvasHeight - 10);
  drawingContext.strokeStyle = "rgba(128, 92, 44, 0.48)";
  drawingContext.lineWidth = 1;
  drawingContext.strokeRect(10, 10, canvasWidth - 20, canvasHeight - 20);

  drawingContext.fillStyle = "rgba(135, 95, 40, 0.12)";
  for (let x = 20; x < canvasWidth - 20; x += 38) {
    for (let y = 18; y < canvasHeight - 18; y += 42) {
      drawingContext.fillRect(x + ((y / 42) % 2) * 9, y, 1, 1);
    }
  }

  drawGear(25, 25, 10, drawingContext);
  drawGear(canvasWidth - 25, 25, 10, drawingContext);
  drawGear(25, canvasHeight - 25, 10, drawingContext);
  drawGear(canvasWidth - 25, canvasHeight - 25, 10, drawingContext);
  drawMechanismSocket(25, canvasHeight / 2, drawingContext);
  drawMechanismSocket(canvasWidth - 25, canvasHeight / 2, drawingContext);
}

function cacheStaticBackground() {
  if (!backgroundContext) {
    return;
  }

  backgroundCanvas.width = canvas.width;
  backgroundCanvas.height = canvas.height;
  backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawStaticBackground(backgroundContext);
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

function getCollimatorPositionBounds() {
  const laneWidth = canvasWidth ? canvasWidth / getLaneCount() : 640 / getLaneCount();
  const deviceWidth = Math.max(28, Math.min(42, laneWidth * 0.14));
  const minimumX = Math.min(
    0.48,
    Math.max(collimatorMinimum, (deviceWidth / 2 + 20) / laneWidth)
  );
  const firstTarget = targetConfigs[currentLevel][0];
  const targetLimit = firstTarget.x - firstTarget.halfWidth - deviceWidth / (2 * laneWidth);
  const maximumX = Math.max(minimumX, Math.min(1 - minimumX, collimatorMaximum, targetLimit));

  return { minimumX, maximumX };
}

function updateCollimatorPosition(horizontalDelta, verticalDelta, shouldRedraw = true) {
  const collimator = getCollimator();
  return setCollimatorPosition(
    collimator.x + horizontalDelta,
    collimator.y + verticalDelta,
    selectedLaneIndex,
    shouldRedraw
  );
}

function setCollimatorPosition(x, y, laneIndex = selectedLaneIndex, shouldRedraw = true) {
  const collimator = getCollimator(laneIndex);
  const { minimumX, maximumX } = getCollimatorPositionBounds();
  const nextX = Math.max(minimumX, Math.min(maximumX, x));
  const nextY = Math.max(collimatorMinimum, Math.min(collimatorMaximum, y));

  if (nextX === collimator.x && nextY === collimator.y) {
    return false;
  }

  collimator.x = nextX;
  collimator.y = nextY;
  if (laneIndex === selectedLaneIndex) {
    updateMechanismReadouts();
  }
  if (shouldRedraw) {
    updateTargets(0);
    draw();
  }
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
      verticalDirection * collimatorSpeed * deltaSeconds,
      false
    );
  }
}

function createRays(laneCount) {
  return Array.from({ length: laneCount * raysPerLane }, (_, index) => {
    const laneIndex = Math.floor(index / raysPerLane);
    const rayIndex = index % raysPerLane;
    return {
      laneIndex,
      offset: rayIndex - 1,
      progress: (rayIndex / raysPerLane + laneIndex * 0.17) % 1
    };
  });
}

function updateRays(deltaSeconds) {
  rays.forEach((ray) => {
    ray.progress = (ray.progress + raySpeed * deltaSeconds) % 1;
  });
}

function createTargets(level) {
  return targetConfigs[level].map((config) => ({
    ...config,
    approaching: false,
    reached: false,
    failed: false,
    attempts: 0,
    failedAttempts: 0,
    rewarded: false,
    conveyorOffset: 0,
    effectRemaining: 0
  }));
}

function updateConveyors(deltaSeconds) {
  const beltTickSpacing = 18;

  targets.forEach((target) => {
    const conveyor = getConveyorConfig(target.laneIndex);
    const direction = getConveyorDirection(target.laneIndex);
    const travelRange = conveyor.maxY - conveyor.minY;
    const traveledY =
      target.y - conveyor.minY + direction * conveyor.speed * deltaSeconds;
    target.y = conveyor.minY + ((traveledY % travelRange) + travelRange) % travelRange;

    const laneHeight = canvasHeight - 38 - 16;
    const nextOffset =
      target.conveyorOffset +
      direction * conveyor.speed * laneHeight * deltaSeconds * 1.5;
    target.conveyorOffset = nextOffset % beltTickSpacing;
  });
}

function getTargetGeometry(target) {
  const laneCount = getLaneCount();
  const laneWidth = canvasWidth / laneCount;
  const laneLeft = target.laneIndex * laneWidth;
  const laneTop = 38;
  const laneHeight = canvasHeight - laneTop - 16;

  return {
    laneLeft,
    laneRight: laneLeft + laneWidth,
    laneWidth,
    laneTop,
    laneHeight,
    centerX: laneLeft + target.x * laneWidth,
    centerY: laneTop + target.y * laneHeight,
    halfWidth: target.halfWidth * laneWidth,
    halfHeight: target.halfHeight * laneHeight
  };
}

function getTargetApertureRadius(geometry) {
  const targetRadius = Math.max(6, Math.min(16, geometry.laneWidth * 0.055));
  return Math.max(4, Math.min(targetRadius * 0.62, geometry.halfHeight * 0.55));
}

function createBeamRay(originX, originY, directionX, directionY, maximumDistance) {
  const magnitude = Math.hypot(directionX, directionY);
  if (!magnitude || maximumDistance <= 0) {
    return null;
  }

  return {
    originX,
    originY,
    directionX: directionX / magnitude,
    directionY: directionY / magnitude,
    maximumDistance
  };
}

function doesRayPassThroughAperture(ray, aperture) {
  if (!ray || ray.directionX <= 0) {
    return false;
  }

  const distanceToAperture = (aperture.x - ray.originX) / ray.directionX;
  const usableRadius = aperture.radius - beamRayRadius;
  if (
    usableRadius <= 0 ||
    distanceToAperture <= 0 ||
    distanceToAperture > ray.maximumDistance
  ) {
    return false;
  }

  const intersectionY = ray.originY + ray.directionY * distanceToAperture;
  const offsetY = intersectionY - aperture.y;
  return offsetY * offsetY <= usableRadius * usableRadius;
}

function getBeamRaysForTarget(target, geometry) {
  const collimator = getCollimator(target.laneIndex);
  const deviceWidth = Math.max(28, Math.min(42, geometry.laneWidth * 0.14));
  const deviceExitX = geometry.laneLeft + collimator.x * geometry.laneWidth + deviceWidth / 2;
  const beamCenterY = geometry.laneTop + collimator.y * geometry.laneHeight;
  const rayEndX = geometry.laneRight - 10;
  const maximumDistance = rayEndX - deviceExitX;
  if (maximumDistance <= 0) {
    return [];
  }

  return [-1, 0, 1].map((rayOffset) =>
    createBeamRay(
      deviceExitX,
      beamCenterY + rayOffset * beamHalfSpread,
      1,
      0,
      maximumDistance
    )
  );
}

function detectBeamAlignment(target) {
  const geometry = getTargetGeometry(target);
  const aperture = {
    x: geometry.centerX,
    y: geometry.centerY,
    radius: getTargetApertureRadius(geometry)
  };
  const beamRays = getBeamRaysForTarget(target, geometry);
  const raysPassed = beamRays.length === raysPerLane
    ? beamRays.filter((ray) => doesRayPassThroughAperture(ray, aperture)).length
    : 0;

  return {
    aligned: raysPassed === raysPerLane,
    raysPassed,
    raysChecked: beamRays.length
  };
}

function updateTargetStatus() {
  const reachedCount = targets.filter((target) => target.reached).length;
  const approachingCount = targets.filter((target) => target.approaching).length;
  const selectedTarget = targets.find((target) => target.laneIndex === selectedLaneIndex);
  let message = "Activate the collimator and guide the ray into a target aperture.";

  if (reachedCount === targets.length) {
    message = targets.length === 1
      ? "Successful alignment! All parallel rays passed through the aperture."
      : "Successful alignment! Both lanes passed through their apertures.";
  } else if (selectedTarget && selectedTarget.reached) {
    message = `Lane ${selectedTarget.label} aligned: all parallel rays passed through the aperture.`;
  } else if (selectedTarget && selectedTarget.failed) {
    message = `Alignment failed: ${selectedTarget.attempts} attempt${selectedTarget.attempts === 1 ? "" : "s"}. Adjust and retry.`;
  } else if (reachedCount > 0) {
    message = `${reachedCount} of ${targets.length} target aperture${targets.length === 1 ? "" : "s"} aligned.`;
  } else if (approachingCount > 0) {
    message = "Beam is near the aperture. Fine-tune so every ray passes through.";
  } else if (targets.some((target) => getCollimator(target.laneIndex).active)) {
    message = "Beam missed the aperture. Adjust the alignment and retry.";
  }

  const selectedOutcome = selectedTarget && selectedTarget.reached
    ? "aligned"
    : selectedTarget && selectedTarget.failed
      ? "failed"
      : selectedTarget && selectedTarget.approaching
        ? "approaching"
        : "idle";
  targetStatus.dataset.outcome = selectedOutcome;
  if (targetStatus.textContent !== message) {
    targetStatus.textContent = message;
  }
}

function updateTargets(deltaSeconds) {
  targets.forEach((target) => {
    const collimator = getCollimator(target.laneIndex);
    const geometry = getTargetGeometry(target);
    const alignment = detectBeamAlignment(target);
    const beamY = geometry.laneTop + collimator.y * geometry.laneHeight;
    const verticalError = Math.abs(geometry.centerY - beamY);
    const reached = collimator.active && alignment.aligned;
    const approaching =
      collimator.active &&
      !reached &&
      verticalError <= target.approachRange * geometry.laneHeight;

    target.effectRemaining = Math.max(0, target.effectRemaining - deltaSeconds);
    if (reached && !target.reached) {
      target.effectRemaining = 1.15;
      target.failed = false;
      playSound("alignment");
      restoreSealEnergy();
      awardTargetScore(target);
    } else if (collimator.active && target.attempts > 0 && !reached) {
      target.failed = true;
    }
    target.reached = target.reached || reached;
    target.approaching = approaching;
  });

  updateTargetStatus();
  if (targets.every((target) => target.reached)) {
    if (gameState === GAME_STATES.PLAYING) {
      setGameState(GAME_STATES.WON);
      updateControlFeedback(
        currentLevel === 1
          ? "Tutorial complete! All required targets are aligned."
          : "Chapter complete! All required targets are aligned."
      );
    }
  } else if (gameState === GAME_STATES.PLAYING && resources.sealEnergy <= 0) {
    endGame(
      "Seal Energy exhausted. Restart the level to try again.",
      "Seal Energy was exhausted."
    );
  }
}

function updateMechanismReadouts() {
  const collimator = getCollimator();
  const laneName = currentLevel === 2
    ? `${selectedLaneIndex === 0 ? "Left" : "Right"} lane - `
    : "";
  const positionText = `${laneName}Position: X ${Math.round(collimator.x * 100)}%, Y ${Math.round(collimator.y * 100)}%`;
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

function setCollimatorActive(isActive, laneIndex = selectedLaneIndex) {
  const collimator = getCollimator(laneIndex);
  const wasActive = collimator.active;
  const config = resourceConfigs[currentLevel];
  let activationCounted = false;
  let reversalTriggered = false;

  if (isActive && !wasActive) {
    if (resources.sealEnergy < config.activationCost) {
      endGame(
        "Seal Energy exhausted. Restart the level to try again.",
        "Seal Energy was exhausted."
      );
      return;
    }

    playSound("activation");
    resources.sealEnergy -= config.activationCost;
    resources.activationCount += 1;
    activationCounted = true;
    if (resources.activationCount % 3 === 0) {
      reverseConveyors();
      reversalTriggered = true;
    }
    updateResourceHud();
  }

  collimator.active = isActive;
  const target = targets.find((laneTarget) => laneTarget.laneIndex === laneIndex);
  if (isActive && !wasActive && target && !target.reached) {
    target.attempts += 1;
    const alignment = detectBeamAlignment(target);
    target.failed = !alignment.aligned;
    if (!alignment.aligned) {
      target.failedAttempts += 1;
      scoreStats.failedAttempts += 1;
      playSound("failure");
      updateScoreHud(
        `Failed alignment attempt ${scoreStats.failedAttempts}. ` +
        "No points awarded; adjust and retry."
      );
    }
  } else if (!isActive && wasActive) {
    playSound("button");
  }

  updateMechanismReadouts();
  updateTargets(0);
  draw();

  if (
    gameState === GAME_STATES.WON ||
    gameState === GAME_STATES.GAME_OVER
  ) {
    return;
  }

  if (activationCounted) {
    const laneName = currentLevel === 2
      ? `${laneIndex === 0 ? "Left" : "Right"} lane: `
      : "";
    const result = reversalTriggered
      ? "conveyor directions reversed together."
      : "collimator activated.";
    updateControlFeedback(`${laneName}Activation ${resources.activationCount}: ${result}`);
  } else {
    updateControlFeedback(
      `${currentLevel === 2 ? `${laneIndex === 0 ? "Left" : "Right"} lane: ` : ""}` +
      `collimator ${isActive ? "activated" : "deactivated"}.`
    );
  }
}

function restartCurrentLevel() {
  if (
    (gameState !== GAME_STATES.PLAYING &&
      gameState !== GAME_STATES.PAUSED &&
    gameState !== GAME_STATES.WON &&
      gameState !== GAME_STATES.GAME_OVER) ||
    document.querySelector("#environment-panel").hidden
  ) {
    return;
  }

  collimatorsByLevel[currentLevel] = Array.from(
    { length: getLaneCount() },
    createCollimator
  );
  targets = createTargets(currentLevel);
  rays = createRays(getLaneCount());
  resetResources();
  resetScoreStats();
  animationTime = 0;
  reversalFlashRemaining = 0;
  gameOverReason = "";
  movementKeys.clear();
  setGameState(GAME_STATES.PLAYING);
  selectLane(0, false);
  updateTargets(0);
  draw();
  updateControlFeedback(`Level ${currentLevel} restarted.`);
  canvas.focus();
}

function handleCanvasClick(event) {
  if (gameState !== GAME_STATES.PLAYING) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    return;
  }
  const x = ((event.clientX - rect.left) / rect.width) * canvasWidth;
  const y = ((event.clientY - rect.top) / rect.height) * canvasHeight;
  const laneCount = getLaneCount();
  const laneWidth = canvasWidth / laneCount;
  const laneTop = 38;
  const laneHeight = canvasHeight - laneTop - 16;
  if (x < 0 || x > canvasWidth || y < laneTop || y > laneTop + laneHeight) {
    return;
  }

  const laneIndex = Math.min(laneCount - 1, Math.floor(x / laneWidth));
  selectLane(laneIndex, false);
  const collimator = getCollimator(laneIndex);
  const centerX = laneIndex * laneWidth + collimator.x * laneWidth;
  const centerY = laneTop + collimator.y * laneHeight;
  const deviceWidth = Math.max(28, Math.min(42, laneWidth * 0.14));
  const deviceHeight = Math.min(90, laneHeight * 0.32);

  if (
    Math.abs(x - centerX) <= deviceWidth / 2 + 8 &&
    Math.abs(y - centerY) <= deviceHeight / 2 + 8
  ) {
    setCollimatorActive(!collimator.active, laneIndex);
    return;
  }

  const didMove = setCollimatorPosition(
    (x - laneIndex * laneWidth) / laneWidth,
    (y - laneTop) / laneHeight,
    laneIndex
  );
  updateControlFeedback(
    didMove
      ? `Repositioned ${currentLevel === 2 ? `${laneIndex === 0 ? "left" : "right"} lane ` : ""}collimator.`
      : "The collimator is already at that position limit."
  );
}

function drawConveyorLane(target) {
  const geometry = getTargetGeometry(target);
  const conveyor = getConveyorConfig(target.laneIndex);
  const direction = getConveyorDirection(target.laneIndex);
  const trackTop = geometry.laneTop + conveyor.minY * geometry.laneHeight;
  const trackBottom = geometry.laneTop + conveyor.maxY * geometry.laneHeight;
  const trackWidth = Math.max(20, Math.min(34, geometry.laneWidth * 0.1));
  const railLeft = geometry.centerX - trackWidth / 2;
  const railRight = geometry.centerX + trackWidth / 2;
  const tickSpacing = 18;

  context.save();
  context.fillStyle = "rgba(139, 103, 53, 0.12)";
  context.fillRect(railLeft, trackTop, trackWidth, trackBottom - trackTop);
  context.strokeStyle = "rgba(117, 81, 39, 0.75)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(railLeft, trackTop);
  context.lineTo(railLeft, trackBottom);
  context.moveTo(railRight, trackTop);
  context.lineTo(railRight, trackBottom);
  context.stroke();

  context.strokeStyle = "rgba(156, 114, 52, 0.66)";
  context.lineWidth = 1;
  for (
    let tickY = trackTop + target.conveyorOffset;
    tickY <= trackBottom;
    tickY += tickSpacing
  ) {
    if (tickY < trackTop) {
      continue;
    }
    context.beginPath();
    context.moveTo(railLeft + 3, tickY);
    context.lineTo(railRight - 3, tickY);
    context.stroke();
  }

  context.fillStyle = "#936d31";
  [0.2, 0.5, 0.8].forEach((progress) => {
    const arrowY = trackTop + (trackBottom - trackTop) * progress;
    context.beginPath();
    if (direction > 0) {
      context.moveTo(geometry.centerX, arrowY + 5);
      context.lineTo(geometry.centerX - 4, arrowY - 2);
      context.lineTo(geometry.centerX + 4, arrowY - 2);
    } else {
      context.moveTo(geometry.centerX, arrowY - 5);
      context.lineTo(geometry.centerX - 4, arrowY + 2);
      context.lineTo(geometry.centerX + 4, arrowY + 2);
    }
    context.closePath();
    context.fill();
  });

  if (reversalFlashRemaining > 0) {
    const pulse = 0.55 + Math.sin(animationTime * 12) * 0.25;
    context.globalAlpha = pulse;
    context.strokeStyle = "#fff0a8";
    context.lineWidth = 3;
    context.shadowColor = "#e2b64f";
    context.shadowBlur = 12;
    context.beginPath();
    context.moveTo(geometry.centerX, trackTop + 3);
    context.lineTo(geometry.centerX, trackBottom - 3);
    context.stroke();
    context.shadowBlur = 0;
    context.globalAlpha = 1;
  }

  if (reversalFlashRemaining > 0) {
    context.fillStyle = "#694a23";
    context.font = "bold 10px Georgia, serif";
    context.textAlign = "center";
    context.fillText("REVERSED!", geometry.centerX, trackTop - 5);
  }
  context.restore();
}

function drawRays(laneIndex, laneLeft, laneRight, centerY, frontX, backX, raySpread, rayStart, target) {
  const collimator = getCollimator(laneIndex);
  const incomingLength = Math.max(0, frontX - rayStart);
  const focusingLength = backX - frontX;
  const targetX = laneLeft + target.x * (laneRight - laneLeft);
  const outgoingLength = Math.max(0, targetX - backX);
  const totalLength = incomingLength + (collimator.active ? focusingLength + outgoingLength : 0);

  context.save();
  context.lineWidth = 1.2;
  context.strokeStyle = collimator.active ? "#d2a44c" : "#b68a3a";
  context.shadowColor = "rgba(221, 175, 72, 0.72)";
  context.shadowBlur = 2.5 + (Math.sin(animationTime * 3) + 1) * 1.5;
  [-1, 0, 1].forEach((rayOffset) => {
    context.beginPath();
    context.moveTo(rayStart, centerY + rayOffset * raySpread);
    context.lineTo(frontX, centerY + rayOffset * raySpread);
    context.stroke();
  });

  if (collimator.active) {
    context.lineWidth = 1;
    context.strokeStyle = "rgba(210, 163, 63, 0.9)";
    context.beginPath();
    [-1, 0, 1].forEach((rayOffset) => {
      context.moveTo(frontX, centerY + rayOffset * raySpread);
      context.lineTo(backX, centerY + rayOffset * beamHalfSpread);
    });
    context.stroke();

    context.lineWidth = 3;
    context.strokeStyle = "#f3c457";
    context.shadowColor = "rgba(239, 185, 65, 0.95)";
    context.shadowBlur = 8 + (Math.sin(animationTime * 4) + 1) * 2;
    context.beginPath();
    [-1, 0, 1].forEach((rayOffset) => {
      context.moveTo(backX, centerY + rayOffset * beamHalfSpread);
      context.lineTo(targetX, centerY + rayOffset * beamHalfSpread);
    });
    context.stroke();
  }

  context.shadowBlur = 6 + (Math.sin(animationTime * 5) + 1) * 2;
  rays.filter((ray) => ray.laneIndex === laneIndex).forEach((ray) => {
    let remainingDistance = ray.progress * totalLength;
    let particleX = rayStart;
    let particleY = centerY + ray.offset * raySpread;

    if (remainingDistance <= incomingLength || !collimator.active) {
      particleX += remainingDistance;
    } else if (remainingDistance <= incomingLength + focusingLength) {
      const focusProgress = (remainingDistance - incomingLength) / focusingLength;
      particleX = frontX + focusProgress * focusingLength;
      const currentSpread =
        raySpread * (1 - focusProgress) + beamHalfSpread * focusProgress;
      particleY = centerY + ray.offset * currentSpread;
    } else {
      particleX = backX + remainingDistance - incomingLength - focusingLength;
      particleY = centerY + ray.offset * beamHalfSpread;
    }

    context.beginPath();
    context.arc(particleX, particleY, 2.3, 0, Math.PI * 2);
    context.fillStyle = "#fff0a8";
    context.fill();
  });
  context.restore();
}

function drawTarget(target) {
  const geometry = getTargetGeometry(target);
  const radius = Math.max(6, Math.min(16, geometry.laneWidth * 0.055));
  const apertureRadius = getTargetApertureRadius(geometry);
  const isLit = target.approaching || target.reached || target.failed;

  context.save();
  if (target.effectRemaining > 0) {
    const effectProgress = 1 - target.effectRemaining / 1.15;
    context.globalAlpha = target.effectRemaining / 1.15;
    context.strokeStyle = "#f4ca64";
    context.lineWidth = 2;
    context.shadowColor = "rgba(255, 215, 91, 0.88)";
    context.shadowBlur = 7 + (Math.sin(animationTime * 8) + 1) * 3;
    context.beginPath();
    context.arc(
      geometry.centerX,
      geometry.centerY,
      radius + 5 + effectProgress * 13,
      0,
      Math.PI * 2
    );
    context.stroke();

    for (let ray = 0; ray < 8; ray += 1) {
      const angle = (ray / 8) * Math.PI * 2;
      context.beginPath();
      context.moveTo(
        geometry.centerX + Math.cos(angle) * (radius + 4),
        geometry.centerY + Math.sin(angle) * (radius + 4)
      );
      context.lineTo(
        geometry.centerX + Math.cos(angle) * (radius + 11 + effectProgress * 8),
        geometry.centerY + Math.sin(angle) * (radius + 11 + effectProgress * 8)
      );
      context.stroke();
    }
    context.shadowBlur = 0;
  }

  if (target.failed && !target.reached) {
    context.globalAlpha = 0.88;
    context.strokeStyle = "#a33b2d";
    context.lineWidth = 2;
    context.setLineDash([3, 2]);
    context.beginPath();
    context.arc(geometry.centerX, geometry.centerY, radius + 5, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    context.moveTo(geometry.centerX - 3, geometry.centerY - 3);
    context.lineTo(geometry.centerX + 3, geometry.centerY + 3);
    context.moveTo(geometry.centerX + 3, geometry.centerY - 3);
    context.lineTo(geometry.centerX - 3, geometry.centerY + 3);
    context.stroke();
  }

  context.globalAlpha = 1;
  const plateWidth = radius * 2.8;
  const plateHeight = radius * 3.4;
  const plateLeft = geometry.centerX - plateWidth / 2;
  const plateTop = geometry.centerY - plateHeight / 2;
  const plate = context.createLinearGradient(plateLeft, plateTop, plateLeft + plateWidth, plateTop);
  plate.addColorStop(0, "#8c632d");
  plate.addColorStop(0.45, "#e1c174");
  plate.addColorStop(1, "#765329");
  context.fillStyle = plate;
  context.strokeStyle = "#6d4c25";
  context.lineWidth = 1;
  context.fillRect(plateLeft, plateTop, plateWidth, plateHeight);
  context.strokeRect(plateLeft, plateTop, plateWidth, plateHeight);

  if (isLit) {
    context.shadowColor = target.failed && !target.reached
      ? "rgba(163, 59, 45, 0.88)"
      : target.reached
        ? "rgba(255, 214, 91, 0.95)"
        : "rgba(229, 174, 62, 0.78)";
    context.shadowBlur = target.reached ? 13 : 8;
  }
  drawGear(geometry.centerX, geometry.centerY, radius);
  context.shadowBlur = 0;

  context.setLineDash(target.reached ? [] : [3, 3]);
  context.strokeStyle = target.reached
    ? "#f8d76e"
    : target.failed
      ? "#a33b2d"
    : target.approaching
      ? "#d9a640"
      : "rgba(104, 75, 38, 0.62)";
  context.lineWidth = target.reached ? 2 : 1;
  context.beginPath();
  context.ellipse(
    geometry.centerX,
    geometry.centerY,
    geometry.halfWidth,
    geometry.halfHeight,
    0,
    0,
    Math.PI * 2
  );
  context.stroke();
  context.setLineDash([]);

  context.beginPath();
  context.arc(geometry.centerX, geometry.centerY, apertureRadius, 0, Math.PI * 2);
  context.fillStyle = target.reached ? "#f6d26a" : "#392717";
  context.fill();
  context.strokeStyle = target.reached ? "#fff0a5" : "#4f351b";
  context.lineWidth = 1.5;
  context.stroke();
  context.beginPath();
  context.arc(geometry.centerX, geometry.centerY, apertureRadius * 0.45, 0, Math.PI * 2);
  context.fillStyle = target.reached ? "#fff7ce" : "#17100a";
  context.fill();

  context.fillStyle = "#62451f";
  context.font = "bold 8px Georgia, serif";
  context.textAlign = "center";
  context.fillText(`TARGET ${target.label}`, geometry.centerX, plateTop - 5);
  context.restore();
}

function drawCollimatorAndRays(laneLeft, laneRight, laneTop, laneBottom, laneIndex) {
  const collimator = getCollimator(laneIndex);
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
  const target = targets.find((laneTarget) => laneTarget.laneIndex === laneIndex);

  if (!target) {
    throw new Error(`Missing target for lane ${laneIndex}.`);
  }

  drawRays(laneIndex, laneLeft, laneRight, centerY, frontX, backX, raySpread, rayStart, target);
  context.save();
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

  if (collimator.active) {
    const pulse = (Math.sin(animationTime * 6) + 1) / 2;
    context.beginPath();
    context.arc(
      centerX,
      centerY,
      Math.max(7, deviceWidth * 0.25) + 3 + pulse * 2,
      0,
      Math.PI * 2
    );
    context.strokeStyle = `rgba(255, 239, 173, ${0.38 + pulse * 0.45})`;
    context.lineWidth = 1.5;
    context.shadowColor = "rgba(239, 185, 65, 0.85)";
    context.shadowBlur = 5 + pulse * 7;
    context.stroke();
    context.shadowBlur = 0;
  }

  [deviceTop + 8, deviceTop + deviceHeight - 8].forEach((y) => {
    context.beginPath();
    context.arc(centerX, y, 2.2, 0, Math.PI * 2);
    context.fillStyle = "#694a23";
    context.fill();
  });

  context.restore();
}

function drawSelectedLaneOutline() {
  if (currentLevel !== 2) {
    return;
  }

  const laneWidth = canvasWidth / 2;
  context.save();
  context.strokeStyle = "rgba(151, 105, 38, 0.9)";
  context.lineWidth = 2;
  context.shadowColor = "rgba(220, 174, 76, 0.65)";
  context.shadowBlur = 7;
  context.strokeRect(
    selectedLaneIndex * laneWidth + 5,
    34,
    laneWidth - 10,
    canvasHeight - 48
  );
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
    [GAME_STATES.WON]: currentLevel === 1 ? "TUTORIAL COMPLETE" : "CHAPTER COMPLETE",
    [GAME_STATES.GAME_OVER]: "GAME OVER"
  }[gameState];
  context.fillText(message, canvasWidth / 2, canvasHeight / 2);
}

function update(deltaSeconds) {
  if (gameState !== GAME_STATES.PAUSED) {
    reversalFlashRemaining = Math.max(0, reversalFlashRemaining - deltaSeconds);
  }

  if (gameState === GAME_STATES.PLAYING) {
    const config = resourceConfigs[currentLevel];
    animationTime = (animationTime + deltaSeconds) % (Math.PI * 2);
    levelElapsedSeconds += deltaSeconds;
    resources.inkIntegrity = Math.max(
      0,
      resources.inkIntegrity - config.inkDrainPerSecond * deltaSeconds
    );
    updateResourceHud();

    if (resources.inkIntegrity === 0) {
      endGame(
        "Ink Integrity depleted. Restart the level to try again.",
        "Ink Integrity reached zero."
      );
      return;
    }

    updateCollimator(deltaSeconds);
    updateConveyors(deltaSeconds);
    updateRays(deltaSeconds);
    updateTargets(deltaSeconds);
  }
}

function draw() {
  if (!context || !canvasWidth || !canvasHeight) {
    return;
  }

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  if (
    backgroundContext &&
    backgroundCanvas.width === canvas.width &&
    backgroundCanvas.height === canvas.height
  ) {
    context.drawImage(backgroundCanvas, 0, 0, canvasWidth, canvasHeight);
  } else {
    drawStaticBackground(context);
  }

  targets.forEach((target) => {
    drawConveyorLane(target);
  });

  context.beginPath();
  context.arc(canvasWidth / 2, 25, 3 + Math.sin(animationTime) * 0.7, 0, Math.PI * 2);
  context.fillStyle = "#aa7d36";
  context.fill();

  if (currentLevel === 2) {
    drawLaneDivider();
    drawSelectedLaneOutline();
    drawCollimatorAndRays(0, canvasWidth / 2, 38, canvasHeight - 16, 0);
    drawCollimatorAndRays(canvasWidth / 2, canvasWidth, 38, canvasHeight - 16, 1);
  } else {
    drawCollimatorAndRays(0, canvasWidth, 38, canvasHeight - 16, 0);
  }

  targets.forEach((target) => {
    drawTarget(target);
  });
  drawStateOverlay();
}

function gameLoop(timestamp) {
  if (gameState !== GAME_STATES.PLAYING || environmentPanel.hidden) {
    stopGameLoop();
    return;
  }

  const deltaSeconds = previousFrameTime === null
    ? 0
    : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;

  update(deltaSeconds);
  draw();
  if (gameState === GAME_STATES.PLAYING && !environmentPanel.hidden) {
    frameRequestId = window.requestAnimationFrame(gameLoop);
  } else {
    frameRequestId = null;
    previousFrameTime = null;
  }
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

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const clickedButton = event.target.closest("button");
  if (!clickedButton || clickedButton.disabled || clickedButton === activationToggle) {
    return;
  }
  playSound("button");
}, true);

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
    environmentHeading.textContent = isLevelTwo
      ? "Level 2: Complex Dual-Target Challenge"
      : "Level 1: Controlled Tutorial Room";
    tutorialGuide.hidden = isLevelTwo;
    levelTwoGuide.hidden = !isLevelTwo;
    folioKicker.textContent = isLevelTwo ? "Folio II" : "Folio I";
    folioTitle.textContent = isLevelTwo ? "The Sealed Archive" : "The First Leaf";
    currentLevel = Number(level);
    selectedLaneIndex = 0;
    reversalFlashRemaining = 0;
    gameOverReason = "";
    collimatorsByLevel[currentLevel] = Array.from(
      { length: getLaneCount() },
      createCollimator
    );
    resetResources();
    resetScoreStats();
    targets = createTargets(currentLevel);
    rays = createRays(getLaneCount());
    selectLane(0, false);
    updateTargetStatus();
    openEnvironmentButton.textContent = `Preview Level ${level} Environment`;
    openEnvironmentButton.disabled = false;
    levelStatus.textContent =
      `Level ${level} selected. Preview its environment when ready.`;
  });
});

soundToggle.addEventListener("click", () => {
  const isSoundEnabled = soundToggle.getAttribute("aria-pressed") !== "true";
  soundToggle.setAttribute("aria-pressed", String(isSoundEnabled));
  updateSoundSettings();
});

soundVolumeControl.addEventListener("input", updateSoundSettings);

pauseButton.addEventListener("click", () => {
  togglePause();
});

restartButton.addEventListener("click", restartCurrentLevel);
stateResumeButton.addEventListener("click", togglePause);
stateRestartButton.addEventListener("click", restartCurrentLevel);

gameStateOverlay.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") {
    return;
  }

  const focusableButtons = Array.from(
    gameStateOverlay.querySelectorAll("button:not([disabled])")
  ).filter((button) => !button.closest("[hidden]"));
  const firstButton = focusableButtons[0];
  const lastButton = focusableButtons[focusableButtons.length - 1];
  const activeElement = document.activeElement;
  const dialogTitle = document.getElementById(
    gameStateOverlay.getAttribute("aria-labelledby")
  );

  if (
    event.shiftKey &&
    (activeElement === firstButton || activeElement === dialogTitle)
  ) {
    event.preventDefault();
    lastButton.focus();
  } else if (!event.shiftKey && activeElement === lastButton) {
    event.preventDefault();
    firstButton.focus();
  }
});

laneSelectButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED) {
      selectLane(Number(button.dataset.selectLane));
    }
  });
});

directionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (gameState !== GAME_STATES.PLAYING) {
      return;
    }

    const [horizontal, vertical] = directionVectors[button.dataset.direction];
    const didMove = updateCollimatorPosition(horizontal * collimatorStep, vertical * collimatorStep);
    updateControlFeedback(
      didMove
        ? `Moved ${currentLevel === 2 ? `${selectedLaneIndex === 0 ? "left" : "right"} lane ` : ""}collimator ${button.dataset.direction}.`
        : "The collimator is at that position limit."
    );
  });
});

activationToggle.addEventListener("click", () => {
  if (gameState === GAME_STATES.PLAYING) {
    setCollimatorActive(!getCollimator().active);
  }
});

document.addEventListener("keydown", (event) => {
  if (
    document.querySelector("#environment-panel").hidden ||
    event.target instanceof Element &&
      event.target.closest("input, textarea, select, [contenteditable]")
  ) {
    return;
  }

  if (event.code === "KeyP" && !event.repeat) {
    event.preventDefault();
    togglePause();
    return;
  }

  if (event.code === "KeyR" && !event.repeat) {
    event.preventDefault();
    restartCurrentLevel();
    return;
  }

  if (gameState !== GAME_STATES.PLAYING) {
    return;
  }

  if (event.code === "Space") {
    if (event.target instanceof Element && event.target.closest("button, a")) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      setCollimatorActive(!getCollimator().active);
    }
  } else if (movementKeyCodes.has(event.code)) {
    event.preventDefault();
    if (!movementKeys.has(event.code)) {
      movementKeys.add(event.code);
      const direction = {
        ArrowUp: "up",
        KeyW: "up",
        ArrowDown: "down",
        KeyS: "down",
        ArrowLeft: "left",
        KeyA: "left",
        ArrowRight: "right",
        KeyD: "right"
      }[event.code];
      updateControlFeedback(
        `Moving ${currentLevel === 2 ? `${selectedLaneIndex === 0 ? "left" : "right"} lane ` : ""}collimator ${direction}.`
      );
    }
  }
});

document.addEventListener("keyup", (event) => {
  movementKeys.delete(event.code);
});

window.addEventListener("blur", () => {
  movementKeys.clear();
});

canvas.addEventListener("click", handleCanvasClick);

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
updateSoundSettings();
updateResourceHud();
updateScoreHud();
updateConveyorDirectionHud();
setGameState(GAME_STATES.MENU);