# Parchment-Seal Collimator

Phase 4 adds a responsive Canvas renderer for the illuminated-manuscript playfield, a single `requestAnimationFrame` loop, separate update and draw steps, and the MENU, PLAYING, PAUSED, WON, and GAME_OVER states. The canvas draws parchment, static mechanical placeholders, and Level 2's divided lanes. Beam alignment and gameplay are not implemented.

## Run with VS Code Live Server

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the Explorer, right-click `index.html` and choose **Open with Live Server** (or select **Go Live** in the status bar).
4. Open level selection, choose Level 1 or Level 2, then select **Preview Level Environment**. Use **Pause** and **Resume** to test the rendering state.

## Project files

- `index.html` — menu, navigation panels, level cards, manuscript environment canvas, settings, and Phase 1 preview
- `style.css` — responsive parchment, manuscript decorations, and responsive canvas layout
- `script.js` — game states, guarded animation loop, canvas rendering/resizing, navigation, and Phase 1 canvas check
- `assets/` — reserved for project assets in a later phase