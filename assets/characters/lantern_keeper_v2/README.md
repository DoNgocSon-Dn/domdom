# Lantern Keeper (`den` / Người Gác Đèn) — Character Visual Upgrade V2

## Scope & Preservation
- **Upgraded character:** Lantern Keeper (`den`) **only**.
- **Untouched:** Castle architecture, Snowy Island terrain, the other 9 heroes, combat mechanics, enemy behavior, stats, save/load, UI, camera, and core rendering pipeline.
- **V1 preserved intact:** Original voxel hero (`sculptHero("den")`) and legacy sprites (`assets/pixel/v4/hero7_den_*.png`) remain untouched. Toggle between V1 and V2 anytime via:
  - URL query: `?den_v1=1` (loads V1) vs default (loads V2)
  - Runtime console: `debug3d.setDenVersion("v1")` / `debug3d.setDenVersion("v2")`

## Technical & Artistic Summary
- **Resolution:** `48×64` per frame (selected over `64×80` and `64×96` to match the existing game's `640×360` internal pixel buffer at default gameplay zoom `0.72` with 1:1 crisp texel density).
- **Directions:** Full 8-directional elevated three-quarter sprites (`S, SE, E, NE, N, NW, W, SW`) aligned with `heroYaw`.
- **Animations:**
  - `sprites/lantern_keeper_v2_idle.png` (`192×512`, 4 frames × 8 directions)
  - `sprites/lantern_keeper_v2_walk.png` (`288×512`, 6 frames × 8 directions) with secondary motion on ponytail, crimson ribbon, dress hem, and swinging ornate lantern.
- **Lighting Integration:** Uses `MeshLambertMaterial` (`NearestFilter`, `alphaTest: 0.5`) with diffuse-tinted ambient floor (`0.44`) and an anti-hotspot luminance clamp (`min(outgoingLight, diffuseColor.rgb * 1.12)`) so her base colors remain vivid in the dark Royal Castle and never blow out on the bright Snowy Island.

## Visual Validation
- `previews/v1_vs_v2_environments.png` — Side-by-side Royal Castle Interior & Snowy Island Combat at actual gameplay zoom (`0.72`).
- `previews/v1_vs_v2_directions.png` — Side-by-side Front / Back / Left / Right (Castle) & Front / Right (Snowy Island) close-ups (`0.56`).
- `previews/enlarged_nearest_v2.png` — 4× nearest-neighbor sprite sheet detail preview on castle and snow backdrops.
