# Parchment-Seal Collimator

A 2D illuminated-manuscript puzzle adventure built with HTML5 Canvas and vanilla JavaScript. Aim a medieval collimator, focus its parallel golden rays, and seal moving apertures before your ink, energy, or time runs out.

## Objective

Complete each chapter's target alignments. Levels unlock in order: Level 1 is available at the start, and each actual victory unlocks the next chapter. Finish all 15 chapters to complete the Grand Manuscript.

## Game mechanics

- Move the selected collimator horizontally and vertically to line up its rays with the target aperture.
- Activate to test the beam. All three rays must pass through the aperture; blocked or misaligned rays do not count.
- Each valid activation costs one Seal Energy charge. A successful target alignment restores one charge, up to the level's maximum. Insufficient energy blocks the activation.
- Every third valid activation reverses the chapter's conveyors together. The HUD shows the activation counter and belt direction.
- Ink Integrity drains during active play and pauses with the game. Each chapter also has a countdown timer. Reaching zero Ink Integrity, Seal Energy, or time ends the run.
- Scoring rewards alignment, accuracy, remaining energy, and speed. Best scores are saved per level.
- Victory saves chapter completion and unlock progress. Retrying or losing never unlocks a chapter.
- Browser storage keeps the completed chapters, latest unlocked chapter, and best scores. Continue Game opens the latest unlocked chapter's introduction; it does not restore an unfinished run.

## The 15 chapters

| Level | Title | Challenge |
| ---: | --- | --- |
| 1 | The First Illumination | Beginner tutorial with one target |
| 2 | The Twin Apertures | Two lanes and opposite-moving targets |
| 3 | The Fading Margins | Faster ink loss and a tighter clock |
| 4 | The Turning Conveyors | Learn the every-third-activation reversal |
| 5 | The Sealed Passage | Narrow aperture and precise vertical aim |
| 6 | The Broken Manuscript | Beam-blocking obstacles and two lanes |
| 7 | The Threefold Reversal | Three lanes and quicker conveyor cycles |
| 8 | The Inkbound Chamber | Faster ink drain with two precise targets |
| 9 | The Parallel Trials | Three independent target lanes |
| 10 | The Golden Cipher | Four targets, faster belts, and a short clock |
| 11 | The Labyrinth of Light | Three lanes with layered obstacles |
| 12 | The Vanishing Script | Four targets, low energy, and rapid ink loss |
| 13 | The Twin Seal Challenge | Two targets in each of two lanes |
| 14 | The Last Illumination | Five narrow targets across obstacle lanes |
| 15 | The Grand Manuscript | Six targets, three lanes, obstacles, and the highest difficulty |

Each chapter has its own objective, difficulty, target arrangement, resource tuning, time limit, conveyor layout, and parchment palette. The canvas draws obstacles and checks them against the beam collision path.

## Controls

| Input | Action |
| --- | --- |
| `A` / Left Arrow | Move the selected collimator left |
| `D` / Right Arrow | Move it right |
| `W` / Up Arrow | Move it up |
| `S` / Down Arrow | Move it down |
| `Space` | Activate or deactivate the collimator |
| `P` | Pause or resume |
| `R` | Retry the current level |
| Direction buttons | Move the selected collimator |
| Click a lane | Select a lane when a chapter has multiple lanes |
| Click the collimator | Activate or deactivate it |
| Click elsewhere on the canvas | Reposition the selected collimator |

Keyboard shortcuts do not fire while typing in an input, textarea, select, or editable field.

## Menu and settings

- **Start Game** and **Continue Game** open the latest unlocked chapter.
- **Level Selection** shows all 15 chapters, completion progress, difficulty, and lock status. Locked chapters remain disabled until the previous chapter is won.
- Selecting an unlocked chapter opens its briefing. **Begin Level** starts the playable game; **Back to Level Selection** returns without starting.
- **How to Play** explains movement, alignment, resources, score, and conveyor reversals.
- **Settings** includes sound-effect mute and volume, optional locally synthesized ambient music and its volume, and a field-guide toggle. Audio begins only after user interaction.

## Technologies

- HTML5, CSS, and vanilla JavaScript (no framework or package dependencies)
- HTML Canvas 2D for the game field, obstacles, rays, targets, and effects
- Web Audio API for locally generated sound effects and ambient music
- `localStorage` for campaign progress and best scores

## Project structure

```text
.
├── index.html   # Menus, chapter selection and briefing, HUD, settings, and game screens
├── style.css    # Parchment theme, responsive layout, level cards, and animations
├── script.js    # Level configuration, campaign progress, mechanics, rendering, input, and audio
├── README.md    # Project and gameplay documentation
└── assets/      # Reserved; no external assets are required
```

## Run the game

1. Open this project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` in the Explorer and select **Open with Live Server**, or select **Go Live** in the status bar.
4. Choose **Start Game** or **Level Selection**, select an unlocked chapter, read its objective, then choose **Begin Level**.

There is no build or install step. Live Server is recommended for browser storage and local development.

## Screenshots

Screenshots are not bundled yet. Add captures of the main menu, chapter selection, gameplay, and final victory to a `screenshots/` folder and link them here.

## Validation

Manual browser checks covered the fresh-player 15-card campaign and locks, Start/Continue routing, chapter introductions, Level 1 and Level 2 wins and unlock persistence, corrupt-save fallback, pause/resume, timer failure and retry, keyboard movement, energy failure, and the third-activation conveyor reversal. Settings checks covered sound mute/volume, ambient-music toggle/volume, field-guide visibility, and audio initialization after interaction. Responsive layouts were checked at 320, 390, and 1280 pixels without horizontal overflow. Obstacle lanes were checked for blocked and clear beam paths. Each of the 15 configured target layouts was also exercised through the beam-collision and victory path, including the obstacle chapters and final victory state. The repository does not include an automated test runner.
