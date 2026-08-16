# ARABIA STRIKE V13 — NEO ARCADE MVP

**ARABIA STRIKE / إريبيا سترايك**
Operation Red Dune — EX™ PLAYABLE WORLDS

This is an original browser run-and-gun game that recreates high-level 1990s Neo-Geo arcade design principles without copying SNK/Nazca source code, maps, characters, sprites, voice samples, music, or other protected assets.

## Production MVP features

- 304×224 logical render surface, integer-style pixel presentation.
- Fixed simulation step targeting ~59.185Hz.
- Optional intentional “arcade pressure” slowdown under extreme sprite/particle load.
- 6+ perceived parallax depth bands built procedurally.
- Original pixel-character, enemy, turret, Hummer and boss renderers.
- P1 + local P2 co-op keyboard/gamepad architecture.
- Touch controls with multi-touch and safe-area support.
- Input reset on blur/pagehide/visibility interruptions.
- Proper pause + explicit resume after app switching.
- Hummer combat vehicle: enter/exit, drive, mounted HMG, vehicle HP.
- Hostage rescue loop.
- 5 weapon pickups: HMG, Shotgun, Rocket, Flame, Laser.
- Food status → temporary overfed movement state.
- Mummy/curse status in the hidden ruin route.
- Context-aware enemy FSM: idle / alert / shoot / melee / evade.
- Destructible crates/barrels.
- Grenade arc, bounce, radial damage and I-frames.
- Multi-phase full-screen command mech boss.
- Original Web Audio music/SFX.
- PWA + strict core-cache install.
- CRT scanline toggle.
- Main menu uses the user-supplied key art plus cinematic crops.

## Controls

### Player 1
- A / D — move
- W / Space — jump
- J / F — fire
- K / G — bomb
- E — enter/exit Hummer

### Player 2
- Arrow keys — move/jump
- N — fire
- M — bomb
- / — enter/exit Hummer

### Touch
Move / Jump / Bomb / Fire / Use buttons.

## Run locally

```powershell
python -m http.server 8080
```

Open:
`http://localhost:8080`

QA autostart:
`http://localhost:8080/?autostart=1`

## Important art note

The attached key art is used as the launch cover. The gameplay art is original procedural/pixel artwork. To reach true 12–30-frame hand-drawn character animation density, a dedicated sprite-production pass is still required; the engine is structured for that replacement without changing gameplay logic.
