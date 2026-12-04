# Lantern Keeper (`den` / Người Gác Đèn) — Character Visual Integration Benchmark (V2 Elevated 3/4)

## Scope & Preservation
- **Upgraded character:** Lantern Keeper (`den`) **only**.
- **Untouched:** Engine, camera, Royal Castle architecture, Snowy Island terrain, the other 9 heroes, combat mechanics, firefly hitboxes/orbit/damage/count, enemy behavior, stats, save/load, and UI.
- **All prior assets preserved intact:** Original V1 voxel hero (`sculptHero("den")`), legacy sprites (`assets/pixel/v4/hero7_den_*.png`, `ff_den_*.png`), AND previous V2 sprites (`lantern_keeper_v2_idle.png`, `lantern_keeper_v2_walk.png`) remain untouched. Toggle anytime via:
  - URL query: `?den_v1=1` (V1), `?den_v2_prev=1` (previous flat V2), default (elevated 3/4 V2)
  - Runtime console: `debug3d.setDenVersion("v1" | "v2_prev" | "v2")`

## Root Causes Identified & Fixed
1. **Camera Perspective & Aspect Foreshortening:** The gameplay camera pitches down at `53.6°` (`atan2(760, 560)`), whereas the previous V2 sprite was drawn straight-on (`0°`) and placed on an uncompensated `-0.34 rad` plane (`cos(34.1°) = 0.828`), squashing vertical texels by ~17% and causing dropped pixel rows. Fixed with new elevated 3/4 artwork (`lantern_keeper_v2_3q_*.png`), `-0.24 rad` tilt (clean north-wall/pillar clearance), exact `1 / cos(camPitch - |tilt|)` height compensation (`1:1` square texel aspect), and removal of `hero.scale` squash/stretch shimmer.
2. **Edge-on Sun Normal & Razor-Thin Cast Shadow:** Because the NW sun (`-580, 520, -240`) hit the `-0.34 rad` plane nearly edge-on (`N·L ≈ -0.065`), the 2D card cast a razor-thin needle shadow on snow and barely received directional sunlight. Fixed by adding an invisible volumetric shadow-only proxy for natural 3D cast shadows, overriding the sprite's lighting normal (`normalize(0, 0.84, 0.54)`), and strengthening the two-tier ground contact shadow.
3. **Separated Emissive Glow & Reduced Bloom:** Replaced whole-body `emissive = 0.44` with dedicated emissive masks (`lantern_keeper_v2_3q_*_emissive.png`) restricted to the ornate lantern core, clamped base diffuse to `[0.44, 1.04]` so colors never blow out on snow or crush in the castle, softened `heroRing` (`NormalBlending`), and trimmed `lantern` PointLight intensity on bright snow.
4. **Living Magical Fireflies (~35% Visually Smaller):** Replaced oversized black-outlined item-icon fireflies with a 4-frame translucent-winged living firefly sprite (`golden_firefly_v2.png`) scaled down ~35% with tighter, gentler glow halos while leaving hitboxes, orbit radius, damage, and count untouched.

## Visual Validation
- `previews/integration_before_after_environments.png` — Identical-camera BEFORE vs AFTER in Royal Castle Interior & Snowy Island Combat at gameplay zoom (`0.72`).
- `previews/integration_before_after_directions.png` — Identical-camera BEFORE vs AFTER across all 8 directions (`S, SE, E, NE, N, NW, W, SW`) in Castle & Snowy Island close-ups (`0.58`).
- `previews/enlarged_3q_preview.png` — 4× nearest-neighbor elevated 3/4 sprite sheet, separated emissive masks, and 4-frame living firefly inspection.
