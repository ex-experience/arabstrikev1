# ARAB STRIKE V12 — Visual / Audio Overhaul

## Visual engine
- Replaced prototype rectangle-only presentation with original detailed Canvas drawing routines.
- Added animated combat silhouettes, weapons, muzzle lighting, hit flashes and boss presentation.
- Added deep desert-night parallax: dunes, settlement silhouettes, palms, moonlight, foreground debris and atmospheric haze.
- Added particles for dust, sparks, smoke, explosions and debris.
- Added screen shake and combat-impact feedback.
- Reworked HUD and start/result presentation for a stronger arcade identity.

## Audio engine
- Added procedural Web Audio soundtrack and original synthesized sound effects.
- Separate cues for rifle/HMG/shotgun fire, grenades/explosions, pickups, damage and boss warning.
- Audio starts only after user interaction to comply with mobile browser autoplay rules.

## Gameplay / platform
- Preserves keyboard and touch controls.
- Maintains GitHub Pages compatible static deployment.
- Service worker cache bumped to V12 and uses network-first refresh behavior.
- No third-party Metal Slug code, sprites, maps, music or proprietary game assets are included.
