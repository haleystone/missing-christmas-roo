# The Case of the Missing Christmas Roo

A self-contained web escape room for GitHub Pages. No dependencies, build step, account, server or external services required.

## Play locally

Run this from the project folder:

```sh
python -m http.server 8000
```

Visit http://localhost:8000. You can also open `index.html` directly in a modern browser, although browser-based local file saving may vary.

## Customise before sharing

All game text and puzzle data live in **js/content.js**. Near the top is the `personal` section. Set the recipient's name (optional), sender and final Christmas message. The existing story references a Portal 2 friendship, D&D, dice making, purple, 3D printing, HEMA and strategy games. Change any dialogue or evidence in the same file. Changing a puzzle's correct answer means checking that its clues and hints still lead to that answer. Do not remove evidence IDs referenced by puzzles.

Illustrations are in `assets/`. The real scrapbook photos are in `assets/photos/`; their confirmed chronology is defined in `PHOTO_ORDER` in content.js. Since GitHub Pages is public, only publish these photos if you are comfortable sharing them online. The first four rooms are arranged as an image atlas with equal 2×2 panels. The hideout is a separate image. For object hotspots, edit the object's x and y percentages in `js/content.js`; object names are also listed in the accessible investigation panel.

## GitHub Pages

1. Create a new public repository (for example, missing-christmas-roo).
2. Upload the **contents** of this project directory, not the enclosing directory. index.html must be at the repository root.
3. Settings → Pages → Source: Deploy from a branch → main → /(root) → Save.
4. Once the deployment succeeds, use the URL GitHub displays. Test it on a private browser window before sharing.

GitHub Pages is public and puzzle answers are client-side. Anyone determined can see the source and spoilers. Avoid publishing sensitive personal data. This game does not collect names, analytics or other information; it only uses local storage for game state.

## Files

- index.html: entry point
- css/style.css: layout, artwork and responsive design
- js/content.js: rooms, puzzles, items and story
- js/game.js: interactions, logic, notebook, hints and saving
- assets/: room artwork

To reset, click Restart in the game. Progress is saved per browser/device.
