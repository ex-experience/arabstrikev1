# ARABIA STRIKE — Production Blueprint

## 1. Rendering contract
- Logical framebuffer: 304×224.
- CSS scale: full viewport with pixelated/crisp-edges.
- Canvas smoothing disabled every draw.
- Fixed step: 1 / 59.185 seconds.
- World coordinates remain subpixel; final rendering rounds to integer pixels.
- No dependency on a commercial engine.

## 2. Palette discipline
- Character art is limited to small role-specific palettes.
- Difficulty variations use palette/tier swaps rather than duplicated geometry.
- Transparent/background separation is handled by Canvas draw order.

## 3. Animation architecture
Current MVP uses procedural pose animation with:
- bob / recoil
- run-cycle offsets
- vehicle suspension
- boss mechanical oscillation
- muzzle / casing / dust / explosion attachments

Production art pass should replace each pose renderer with 12–30-frame sprite sheets while preserving:
- foot pivot
- weapon attach point
- muzzle attach point
- casing eject point
- hit spark point

## 4. Depth / parallax
Perceived layers:
1. stars / moon
2. far mountains
3. near mountains
4. far city silhouette
5. palms / haze
6. architecture
7. gameplay plane
8. particles / HUD

## 5. Collision
Separate conceptual channels:
- body/hurt rectangle
- projectile hit rectangles
- melee reach
- vehicle hull
- destructible prop hull
- radial explosive distance

## 6. AI FSM
Enemy states:
- idle
- alert
- shoot
- melee
- evade

Grenades can force evade.
Close player range forces melee.
Line-distance moves enemies from idle → alert → shoot.

## 7. Hummer
- Enter/exit with USE action.
- Player becomes attached occupant.
- Vehicle HP is separate.
- Mounted HMG uses its own fire cadence.
- Destruction ejects the occupant with damage + I-frames.

## 8. “Hardware slowdown” recreation
`GAME.pressureSlowdown` applies a deliberate simulation multiplier when active entity/particle pressure exceeds configured thresholds.
This is a design effect, not accidental frame loss.

## 9. Sound
No SNK voice samples or music.
Original Web Audio:
- weapon transients
- low-frequency explosion body
- crunchy noise bands
- drum/bass loop
- boss music state
- optional OS speech announcer for generic weapon acquisition labels

## 10. Next production art pass
Highest-impact missing layer:
- true hand-authored sprite sheets
- 12–18 run frames
- 8–12 jump/land frames
- 10+ recoil/weapon-specific frames
- 20+ unique death/comedy reactions
- Hummer suspension/destruction frame set
- hostage rescue reactions
- boss mechanical damage stages
