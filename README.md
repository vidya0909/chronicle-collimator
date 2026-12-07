# Parchment-Seal Collimator

Phase 6 adds a reusable parallel light-ray system to the Canvas environment. Multiple golden rays travel toward the movable parchment-seal collimator; when activated, they converge and continue as a narrow glowing ray aligned to its position. Ray creation, updating, and drawing are separate reusable functions. The system works in Level 1 and both Level 2 lanes. Target collision and full gameplay are not implemented.

## Run with VS Code Live Server

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the Explorer, right-click `index.html` and choose **Open with Live Server** (or select **Go Live** in the status bar).
4. Open level selection, choose Level 1 or Level 2, then select **Preview Level Environment**.
5. Use the arrow keys or W, A, S, and D to move the collimator. Press Space or select **Activate Collimator** to toggle its beam. The on-screen direction buttons also move the device.

## Project files

- `index.html` — menu, navigation panels, level cards, manuscript environment canvas, settings, and Phase 1 preview
- `style.css` — responsive parchment, manuscript decorations, and responsive canvas layout
- `script.js` — game states, guarded animation loop, reusable ray creation/update/drawing and collimator controls, canvas rendering/resizing, navigation, and Phase 1 canvas check
- `assets/` — reserved for project assets in a later phase