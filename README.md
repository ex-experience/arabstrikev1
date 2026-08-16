# ARAB STRIKE — Original Browser Run-and-Gun Source

A clean-room, original HTML5/Canvas run-and-gun prototype inspired by classic arcade pacing. It does **not** contain SNK/Metal Slug source code, ROM data, sprites, music, maps, or other copyrighted game assets.

## Features
- Desktop keyboard controls
- Mobile Pointer Events / touch controls
- Run, jump, fire, grenades
- Rifle, HMG, Shotgun pickups
- Soldiers, heavy soldiers, turrets, boss unit
- Scoring, timer, health, ammo and bombs HUD
- Camera follow and multi-layer desert parallax
- Responsive full-screen browser layout
- No build step and no dependencies

## Run
Because JavaScript modules are used, serve the folder over a local HTTP server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Controls
- Move: `A/D` or arrow keys
- Jump: `W`, `ArrowUp`, or `Space`
- Fire: `J` or `F`
- Grenade: `K` or `G`
- Mobile: on-screen buttons

## Project structure
- `index.html` — game shell and UI
- `styles.css` — responsive/mobile presentation
- `src/config.js` — game constants
- `src/input.js` — keyboard + Pointer Event input
- `src/entities.js` — player, enemies, projectiles, pickups, boss
- `src/world.js` — procedural background/parallax scene
- `src/game.js` — mission loop, collisions, camera and HUD
- `src/main.js` — startup/restart integration

## Commercialization note
Before publishing commercially, replace placeholder procedural/vector visuals and sounds with assets you own or have licensed. Keep ARAB STRIKE branding distinct from third-party game franchises.
