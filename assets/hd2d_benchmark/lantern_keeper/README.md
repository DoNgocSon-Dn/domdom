# HD-2D Pixel Art Benchmark — Lantern Keeper & Golden Firefly

Authentic handcrafted **2D pixel-art sprites** living inside a lush **3D HD-2D garden pathway environment** (Three.js, `FOV 28°`, `NearestFilter`, real cast shadows, ground contact shadows, and 3D spatial depth).

> **Scope & Preservation:**
> - All benchmark deliverables live cleanly inside `assets/hd2d_benchmark/lantern_keeper/`.
> - Previous 3D character experiment is preserved untouched in `assets/characters/lantern_keeper_3d/`.
> - No existing game assets, gameplay code, or other 9 heroes were modified.

---

## Deliverables

| File | Description |
|---|---|
| `sprites/lantern_keeper_idle_8dir.png` | Clean transparent 8-directional `Idle` sprite sheet (`384×768`, 4 cols × 8 rows of `96×96`, zero borders/text/shadows) |
| `sprites/lantern_keeper_walk_8dir.png` | Clean transparent 8-directional `Walk` sprite sheet (`576×768`, 6 cols × 8 rows of `96×96`, zero borders/text/shadows) |
| `sprites/golden_firefly_flight.png` | Clean transparent 4-frame `Golden Firefly` sprite sheet (`160×40`, 4 cols × 1 row of `40×40`) |
| `metadata.json` | Frame dimensions, foot anchors, direction row order (`S, SE, E, NE, N, NW, W, SW`), FPS, frame-size evaluation, and HD-2D billboard specs |
| `previews/gameplay_preview.png` | 1280×720 HD-2D gameplay screenshot on sunlit mossy stone garden path with grass, trees, contact shadow, cast shadow & orbiting fireflies |
| `previews/walk_preview.gif` | Animated 36-frame walking loop across all 8 directions on the 3D garden path |
| `previews/directions_preview.png` | Labeled 2× zoom overview of all 8 directions (`Idle` + `Walk`) & Golden Firefly |
| `hd2d_garden_benchmark.html` | Interactive Three.js HD-2D benchmark scene reusing `js/vendor/three.min.js` & `js/three-view.js` camera/sprite architecture |

---

## Frame Size Evaluation (`64×64` vs `96×96` vs `128×128`)

In `js/three-view.js`, existing heroes render at ~`66` world units tall under `HD_FOV = 28°`.
- **`96×96` (Selected after visual review):** Upgraded from `64×64` so Lantern Keeper's expressive anime violet-magenta eyes, white specular highlights, cheek blush, smile, blossom hair pin, crimson bow, and gold dress embroidery remain 100% crisp and unmistakably recognizable at gameplay camera distance (foot anchor locked at `(48, 90)`).
- **`64×64`:** Tested first; eyes compressed to ~2px tall, making facial identity harder to recognize at normal viewing distance.
- **`128×128`:** Too dense for gameplay scale and prone to `NearestFilter` shimmering.
