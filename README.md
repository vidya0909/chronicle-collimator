# Parchment-Seal Collimator

Phase 11 connects Ink Integrity to the manuscript marginalia: decorative ink fades smoothly as integrity drains, with a pulsing visual and text warning at or below 25%. Ink drains only while playing; reaching zero ends the run, and restarting restores the ink and margin decorations. The HUD displays the remaining percentage.

Phase 10 resource management is retained. Seal Energy is spent on each valid activation and restored after a successful target alignment. The HUD tracks valid activations. Level 2 has independently adjustable left- and right-lane collimators.

Resource tuning lives in `resourceConfigs` in `script.js`. Level 1 starts with 5 Seal Energy charges and drains 0.1 Ink Integrity points per second; Level 2 starts with 6 charges and drains 0.15 points per second. Each activation costs 1 charge, and each target alignment restores 1 charge, up to that level's maximum.

Phase 12 adds vertical target conveyors. Level 1 moves downward; Level 2's left target moves upward while its right target moves downward. Conveyor directions, travel limits, and normalized speeds are set per lane in `conveyorConfigs` in `script.js` (default speed: 0.035 normalized lane units per second). The moving targets use the existing beam-aperture collision check.

Phase 13 reverses every conveyor in the current level together on every third valid collimator activation. Blocked activations caused by insufficient Seal Energy do not count. The activation counter appears in the HUD; restarting a level resets the counter, conveyor directions, and reversal effect. A short gold flash and “REVERSED!” label show each reversal.

## Run with VS Code Live Server

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the Explorer, right-click `index.html` and choose **Open with Live Server** (or select **Go Live** in the status bar).
4. Open level selection, choose Level 1 or Level 2, then select **Preview Level Environment**.
5. Use **A / Left Arrow**, **D / Right Arrow**, **W / Up Arrow**, and **S / Down Arrow** to move the selected collimator. Press **Space** or select **Activate Collimator** to spend a charge, emit the beam, and check alignment.
6. In Level 2, select a lane with its lane button or click that side of the canvas. Click the mechanism to activate it, or click elsewhere on the page to reposition it.
7. Every third valid activation reverses the conveyor direction or directions; use the lane arrows and activation counter to track the change.
7. Press **P** to pause or resume and **R** to restart the current level. The **How to Play** menu contains the complete control guide.

## Project files

- `index.html` — menu, navigation panels, level cards, manuscript environment canvas, settings, and Phase 1 preview
- `style.css` — responsive parchment, manuscript decorations, and responsive canvas layout
- `script.js` — game states, guarded animation loop, configurable resources, HUD updates, reusable ray/aperture collision checks, alignment/refund logic, independent lane mechanisms, keyboard/mouse controls, canvas rendering/resizing, navigation, and Phase 1 canvas check
- `assets/` — reserved for project assets in a later phase