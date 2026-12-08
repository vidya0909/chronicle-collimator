# Parchment-Seal Collimator

Phase 11 connects Ink Integrity to the manuscript marginalia: decorative ink fades smoothly as integrity drains, with a pulsing visual and text warning at or below 25%. Ink drains only while playing; reaching zero ends the run, and restarting restores the ink and margin decorations. The HUD displays the remaining percentage.

Phase 10 resource management is retained. Seal Energy is spent on each valid activation and restored after a successful target alignment. The HUD tracks valid activations. Level 2 has independently adjustable left- and right-lane collimators.

Resource tuning lives in `resourceConfigs` in `script.js`. Level 1 starts with 10 Seal Energy charges and drains 0.05 Ink Integrity points per second; Level 2 starts with 6 charges and drains 0.15 points per second. Each activation costs 1 charge, and each target alignment restores 1 charge, up to that level's maximum.

Phase 12 adds vertical target conveyors. Level 1 moves downward; Level 2's left target moves upward while its right target moves downward. Conveyor directions, travel limits, and normalized speeds are set per lane in `conveyorConfigs` in `script.js` (Level 1: 0.02; Level 2: 0.035 normalized lane units per second). The moving targets use the existing beam-aperture collision check.

Phase 13 reverses every conveyor in the current level together on every third valid collimator activation. Blocked activations caused by insufficient Seal Energy do not count. The activation counter appears in the HUD; restarting a level resets the counter, conveyor directions, and reversal effect. A short gold flash and “REVERSED!” label show each reversal.

Phase 14 awards 100 points per aligned target, up to 50 accuracy points (reduced by failed attempts on that target), up to 30 resource-efficiency points based on remaining Seal Energy, and up to 50 speed points. The speed bonus decreases linearly to zero after 45 seconds in Level 1 or 90 seconds in Level 2. Level 2 uses the longer window for its two-target objective. The HUD tracks total score, per-level best score, successful alignments, and failed attempts. Best scores persist in browser storage; restarting resets the current run's score and performance counters but retains best scores.

Phase 15 completes Level 1 as the Controlled Tutorial Room: one moving target and collimator, 10 starting Seal Energy, 100 Ink Integrity draining at 0.05 points per second, and a slower conveyor. Its on-screen guide covers movement, beam focusing, alignment, energy use, and ink pressure. Aligning all required targets wins the level; exhausting Seal Energy or Ink Integrity causes Game Over. Restart remains available after either ending.

Phase 16 completes Level 2 as the Complex Dual-Target Challenge. Two independent lanes have separate collimators and narrower apertures at different vertical positions. Their conveyors initially move in opposite directions and reverse together every third valid activation. Level 2 starts with 6 Seal Energy and drains Ink Integrity at 0.15 points per second; both targets must be aligned before Ink Integrity or Seal Energy is exhausted. The in-game field guide explains lane selection, alignment, resource use, and conveyor timing.

Phase 17 combines the resource and performance displays into one responsive parchment HUD. It shows the current level and name, Ink Integrity, Seal Energy, score and alignment counts, activation count, conveyor directions, and current target status. Low Ink Integrity and low Seal Energy have distinct warning treatments; the canvas keeps directional arrows and uses text only for the temporary reversal effect.

Phase 18 adds accessible pause, victory, and Game Over screens. Pausing stops the animation loop and resource drain; victory reports completed targets, final score, and the share of Seal Energy remaining, while Game Over names the failure reason and final score. Each state offers restart and navigation to level selection or the main menu. Restart rebuilds the current level's mechanisms, targets, rays, resources, score, timer, and conveyor state.

Phase 19 adds original, locally synthesized Web Audio effects for button clicks, collimator activation, alignment results, resource warnings, conveyor reversal, victory, and Game Over. Audio starts only in response to user interaction; Settings provides a mute toggle and volume slider. Canvas rays, active collimators, target success bursts, conveyor reversals, fading marginalia, and the victory panel animate without external assets. Existing ink and warning transitions respect reduced-motion preferences.

## Run with VS Code Live Server

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the Explorer, right-click `index.html` and choose **Open with Live Server** (or select **Go Live** in the status bar).
4. Open level selection, choose Level 1 or Level 2, then select **Preview Level Environment**.
5. Use **A / Left Arrow**, **D / Right Arrow**, **W / Up Arrow**, and **S / Down Arrow** to move the selected collimator. Press **Space** or select **Activate Collimator** to spend a charge, emit the beam, and check alignment.
6. In Level 2, select a lane with its lane button or click that side of the canvas. Click the mechanism to activate it, or click elsewhere on the page to reposition it.
7. Every third valid activation reverses the conveyor direction or directions; use the lane arrows and activation counter to track the change.
8. Use **Settings** to mute sound effects or adjust their volume. Sound plays only after you interact with the page.
9. Align targets quickly and accurately while preserving Seal Energy to maximize score. Press **P** to pause or resume and **R** to restart the current level. The pause, victory, and Game Over screens also provide restart and navigation options.

## Project files

- `index.html` — menu, navigation panels, level cards, level-specific guides, parchment HUD, game-state screens, sound settings, manuscript environment canvas, and Phase 1 preview
- `style.css` — responsive parchment, manuscript decorations, unified HUD, warning indicators, state-screen styling, sound controls, motion effects, tutorial guides, and canvas layout
- `script.js` — game states, guarded animation loop, local Web Audio effects and volume controls, configurable resources and scoring, win/Game Over summaries, HUD updates, reusable ray/aperture collision checks, alignment/refund logic, independent lane mechanisms, keyboard/mouse controls, canvas rendering/resizing, navigation, and Phase 1 canvas check
- `assets/` — reserved for project assets in a later phase