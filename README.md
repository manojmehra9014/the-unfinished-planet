# THE UNFINISHED PLANET

A playable, backend-free HTML5 prototype built with Canvas 2D, CSS and vanilla JavaScript.

## Run
1. Keep `index.html`, `style.css`, and `game.js` in the same folder.
2. Open `index.html` in a modern browser. For best results, use a local static server (for example `python -m http.server 8000`) and visit `http://localhost:8000`.
3. Press **Begin First Creation**.

## Play
- Choose one of the five elements in the left rail, then tap/click the planet to place it.
- Drag on the planet to rotate. Use the wheel or +/- controls to zoom.
- Open the Law Laboratory and establish one of the 12 working natural principles.
- Pause/resume the simulation with the top-right control.
- Open the journal to see discoveries. Save uses browser LocalStorage; the game also autosaves on tab hide/close.

## Extend the rule system
1. Add a principle to `lawDefs` in `game.js` with a unique `effect` key, a label and a description.
2. Add its causal behaviour in `simulate(dt)` using `has("your-effect-key")`.
3. If the principle should react immediately to placement, add a condition in `placeAt()`.
4. Add a discovery using `discover(title, description, trigger, subject, impact)` when a meaningful threshold is reached.
5. Keep simulation changes time-based (`dt`) and cap entity counts to avoid runaway growth.

## Prototype scope
This is a self-contained prototype, not a finished commercial-scale planetary simulator. It includes a procedural spherical surface, interactive placement, rotation/zoom, twelve rule principles, rule-driven organism growth and environmental feedback, discovery journal, pause, and local save/load. The visual renderer is a stylized Canvas 2D sphere rather than a full 3D globe.