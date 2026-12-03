# Lantern Keeper (Người Gác Đèn) — True 3D Pixel-Art Character Asset

Benchmark 3D pixel-art character package built in **Blender 5.3** with authentic handcrafted nearest-neighbor pixel-art textures, full 360° sculpted chibi geometry, skeletal rigging, 10 game animations, and a separate living 3D **Golden Firefly** companion creature.

> **Scope Note:** All files are strictly isolated in `assets/characters/lantern_keeper_3d/`. No gameplay, camera, shader, or production game files were modified.

---

## Directory Contents

| File | Description |
|---|---|
| `lantern_keeper.blend` | Master Blender 5.3 scene (14 logical meshes, packed textures, 31-bone Armature, 10 NLA actions) |
| `lantern_keeper.glb` | Exported glTF 2.0 binary (`NearestFilter` samplers, 31 joints, 10 named animation clips) |
| `golden_firefly.blend` | Master Blender 5.3 scene for the 3D Golden Firefly companion |
| `golden_firefly.glb` | Exported glTF 2.0 binary for the 3D Golden Firefly (4 meshes, 5 joints, `Idle` + `Flight`) |
| `textures/lantern_keeper_albedo.png` | 256×256 handcrafted pixel-art character atlas |
| `textures/lantern_keeper_emissive.png` | 256×256 character emissive accents |
| `textures/lantern_albedo.png` | 128×128 antique bronze & glowing lattice glass lantern texture |
| `textures/lantern_emissive.png` | 128×128 lantern warm golden emissive map |
| `textures/golden_firefly_albedo.png` | 128×128 firefly face, glowing bulb, and veined fairy wings |
| `textures/golden_firefly_emissive.png` | 128×128 firefly emissive glow map |
| `previews/orthographic_sheet.png` | Ortho Front/Back/Left/Right/Top + Front 3/4 + Rear 3/4 + Face/Lantern & Firefly close-ups |
| `previews/gameplay_camera_preview.png` | Exact sanctuary gameplay camera (`FOV 28°`, pitch `53.6°`) with 3 orbiting 3D Golden Fireflies |
| `previews/turnaround_360.png` | Full 8-angle 360° turnaround (`0°–315°`) + all 10 skeletal animation clips |
| `metadata.json` | Machine-readable geometry, UV atlas, bone hierarchy, and animation specs |

---

## Technical Summary

- **Character Mesh (`lantern_keeper.glb`):** 14 separate logical meshes (`Head`, `Face`, `Hair`, `Ponytail`, `Ribbon`, `Torso`, `Cape`, `Dress`, `Arms`, `Hands`, `Legs`, `Boots`, `Accessories`, `MagicalLantern`), **5,321 vertices / 9,772 triangles**, height **1.396 m**, ground pivot at `(0, 0, 0)`.
- **Character Rig:** 31 bones with dedicated secondary motion chains (`Ponytail_1..3`, `Ribbon_L/R`, `Cape_Back/L/R`, `Skirt_F/B/L/R`) and `Lantern_Attach` weapon socket.
- **Character Animations (10 clips @ 30 FPS):** `Idle`, `Walk`, `Run`, `Attack`, `CastSkill`, `HitReaction`, `Interact`, `Sit`, `Sleep`, `LightLantern`.
- **Golden Firefly (`golden_firefly.glb`):** 4 meshes (`Firefly_Head`, `Firefly_BodyGlow`, `Firefly_Wing_L`, `Firefly_Wing_R`), **888 vertices / 1,456 triangles**, 5 bones, 2 animations (`Idle`, `Flight`).
- **Pixel-Art Material Setup:** All glTF texture samplers enforce `magFilter: 9728` (`NearestFilter`) and `minFilter: 9984` (`NearestMipmapNearestFilter`), matte cloth/hair/skin roughness (`0.88`), and warm lantern/firefly emissive maps.

---

## Three.js Integration Notes (When Approved)

```js
// Ensure crisp nearest-neighbor filtering and sRGB pixel palette on load:
gltf.scene.traverse((obj) => {
  if (!obj.isMesh) return;
  obj.castShadow = true;
  obj.receiveShadow = true;
  const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
  for (const m of mats) {
    for (const map of [m.map, m.emissiveMap]) {
      if (!map) continue;
      map.magFilter = THREE.NearestFilter;
      map.minFilter = THREE.NearestFilter;
      map.generateMipmaps = false;
      map.needsUpdate = true;
    }
  }
});
// Recommended world scale to match existing 66-unit hero height:
gltf.scene.scale.setScalar(66 / 1.396); // ~47.28
```
