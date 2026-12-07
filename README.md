# Parchment-Seal Collimator

Phase 7 adds reusable target apertures to the Canvas environment. Level 1 has one target; Level 2 has one in each lane. Targets have normalized coordinates and collision boundaries, highlight when the active ray approaches, and show a success effect when aligned. Full scoring and gameplay are not implemented.

## Run with VS Code Live Server

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the Explorer, right-click `index.html` and choose **Open with Live Server** (or select **Go Live** in the status bar).
4. Open level selection, choose Level 1 or Level 2, then select **Preview Level Environment**.
5. Use the arrow keys or W, A, S, and D to move the collimator. Press Space or select **Activate Collimator** to toggle its beam. Move vertically toward the target aperture to trigger its alignment effect.

## Project files

- `index.html` — menu, navigation panels, level cards, manuscript environment canvas, settings, and Phase 1 preview
- `style.css` — responsive parchment, manuscript decorations, and responsive canvas layout
- `script.js` — game states, guarded animation loop, reusable ray and target creation/update/drawing, collision checks, collimator controls, canvas rendering/resizing, navigation, and Phase 1 canvas check
- `assets/` — reserved for project assets in a later phase