# Parchment-Seal Collimator

A 2D browser game about directing golden light through a medieval parchment-sealing device. Adjust a collimator, focus its parallel rays, and align them with moving target apertures before your ink and energy run out.

## Objective

Complete every target in a level by aligning the beam with its aperture and activating the collimator. Protect your Ink Integrity and manage Seal Energy; either resource reaching zero ends the run.

## Game mechanics

- Move the collimator horizontally and vertically to line up its rays with the target aperture.
- Activate to emit a focused beam and check alignment. A successful alignment completes that target; a miss counts as a failed attempt and can be retried.
- Each valid activation costs 1 Seal Energy. A successful alignment restores 1 charge, up to the level's maximum. An activation blocked by insufficient energy has no effect and does not count.
- Every third valid activation reverses all conveyors in the current level. The HUD shows the activation count and conveyor direction.
- Ink Integrity drains while the level is running, but not while paused. At zero, the run ends.
- Score rewards alignment, accuracy, remaining resources, and speed. Best scores are saved in browser storage separately for each level.
- Pause, restart, victory, and Game Over screens provide the relevant resume or navigation options. Restart resets the current run and preserves saved best scores.

## Levels

### Level 1 — Controlled Tutorial Room

One collimator and one moving target introduce movement, beam focusing, aperture alignment, resource use, and ink pressure. The level begins with 10 Seal Energy and drains Ink Integrity at 0.05 points per second. Align the single target to win.

### Level 2 — Complex Dual-Target Challenge

Two lanes have separate collimators and targets. The left conveyor initially moves up and the right moves down; both directions reverse together every third valid activation. The level begins with 6 Seal Energy and drains Ink Integrity at 0.15 points per second. Align both targets to win.

## Controls

| Input | Action |
| --- | --- |
| `A` / Left Arrow | Move the selected collimator left |
| `D` / Right Arrow | Move it right |
| `W` / Up Arrow | Move it up |
| `S` / Down Arrow | Move it down |
| `Space` | Activate the selected collimator |
| `P` | Pause or resume |
| `R` | Restart the current level |
| Direction buttons | Move the selected collimator |
| Click a lane | Select that lane in Level 2 |
| Click the collimator | Activate it |
| Click elsewhere on the canvas | Reposition the selected collimator |

Keyboard shortcuts do not activate while typing in form fields. The Settings panel includes a sound toggle and volume slider. Original sound effects are synthesized locally with Web Audio and do not start before user interaction.

## Technologies

- HTML5
- CSS
- JavaScript (no framework or package dependencies)
- HTML Canvas 2D for the game field and effects
- Web Audio API for locally synthesized sound effects

## Project structure

```text
.
├── index.html   # Menus, level selection, HUD, game screens, settings, and canvases
├── style.css    # Parchment theme, responsive layout, controls, and animations
├── script.js    # Game state, mechanics, rendering, input, scoring, and audio
├── README.md    # Project and gameplay documentation
└── assets/      # Reserved for assets; the game currently needs no external files
```

## Run the game

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the Explorer, right-click `index.html` and choose **Open with Live Server**, or select **Go Live** in the status bar.
4. Choose **Play Game**, select a level, then select **Preview Level Environment**.

The project has no build or install step. It can also be opened directly in a modern browser, though Live Server is recommended for local development.

## Screenshots

Screenshots are not included yet. Add captures of the main menu, Level 1, Level 2, and the victory screen to a `screenshots/` folder, then link them here.

## Validation

The final manual browser pass covered menu and level navigation, both levels' movement and target alignment, conveyor reversal, resource consumption and depletion, scoring, pause and restart, victory and Game Over, sound toggle and volume, and narrow-screen layout. The project does not currently include an automated test runner.