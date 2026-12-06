// Complete Handcrafted HD-2D Hub World Builder (Castle Hall, Library, Mech Workshop,
// Ritual Chamber, Gothic Balcony, Royal Garden, Redesigned Sakura Trees, Map Boundaries & Animations)
// Strictly read-only on simulation data (HUB, hubState) per CONTRACTS.md.
"use strict";

window.buildHD2DHub = function buildHD2DHub(ctx) {
  const { T, HUB, hubState, img, tx, texOf, sheet, glowSprite, contactTex, registerOccluder, makeNpcFigure, actionPose, flat, scene } = ctx;
  const H = window.createHD2DTextures(T, ctx.maxAniso || 4);
  const C = H.canvases;
  const TX = H.tex;
  const g = new T.Group();
  const animated = [];
  const people = [];
  const hubLights = [];

  // Shared geometries & material cache for high FPS & low draw-call overhead
  const boxGeo = new T.BoxGeometry(1, 1, 1);
  const cyl8 = new T.CylinderGeometry(1, 1, 1, 8);
  const cyl12 = new T.CylinderGeometry(1, 1, 1, 12);
  const cyl16 = new T.CylinderGeometry(1, 1, 1, 16);
  const ico0 = new T.IcosahedronGeometry(1, 0);
  const ico1 = new T.IcosahedronGeometry(1, 1);
  const octGeo = new T.OctahedronGeometry(1, 0);
  const matCache = new Map();

  function getMat(color, opts = {}) {
    const key = color + "|" + (opts.basic ? "B" : "L") + "|" + (opts.emissive || "") + "|" + (opts.ei || 0) + "|" + (opts.op ?? 1);
    if (matCache.has(key)) return matCache.get(key);
    let m;
    if (opts.basic) {
      m = new T.MeshBasicMaterial({ color, transparent: opts.op < 1, opacity: opts.op ?? 1 });
    } else {
      m = new T.MeshLambertMaterial({ color, transparent: opts.op < 1, opacity: opts.op ?? 1 });
      if (opts.emissive) { m.emissive = new T.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 0.6; }
    }
    matCache.set(key, m);
    return m;
  }

  function putMesh(parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, cast = true, recv = true) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function blk(parent, x, z, w, d, y, h, color, opts) {
    return putMesh(parent, boxGeo, getMat(color, opts), x, y + h / 2, z, w, h, d, !opts?.basic && !opts?.noShadow, true);
  }

  function addContact(parent, x, z, rx, rz, op = 0.55) {
    const m = new T.Mesh(
      new T.PlaneGeometry(rx * 2, rz * 2),
      new T.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: op, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.55, z);
    parent.add(m);
    return m;
  }

  function addLight(x, y, z, color, intensity, distance = 340, haloSize = 46, flicker = 0.08, zone = "castle") {
    const light = new T.PointLight(color, intensity, distance, 1.35);
    light.position.set(x, y, z);
    g.add(light);
    let halo = null;
    if (haloSize > 0) {
      halo = glowSprite(color, haloSize);
      halo.position.set(x, y, z);
      halo.material.opacity = 0.42;
      g.add(halo);
    }
    const entry = { light, halo, baseI: intensity, baseOp: 0.42, flicker, phase: x * 0.13 + z * 0.07, zone };
    hubLights.push(entry);
    return entry;
  }

  function markDynamic(obj) {
    if (!obj) return;
    obj.traverse(o => { o.userData._dyn = true; });
  }
  function addFlame(parent, x, y, z, scale = 1, color = "#ffba55", core = "#fff3b8", haloSize = 32) {
    const flame = putMesh(parent, octGeo, getMat(color, { basic: true }), x, y, z, 3.2 * scale, 5.5 * scale, 3.2 * scale, false, false);
    const inner = putMesh(parent, octGeo, getMat(core, { basic: true }), x, y - 0.5 * scale, z, 1.8 * scale, 3.2 * scale, 1.8 * scale, false, false);
    flame.userData._dyn = true; inner.userData._dyn = true;
    let halo = null;
    if (haloSize > 0) {
      halo = glowSprite(color, haloSize * scale);
      halo.position.set(x, y + 1, z);
      halo.material.opacity = 0.34;
      parent.add(halo);
    }
    const ph = x * 0.17 + z * 0.11;
    animated.push(t => {
      const f = 1 + 0.12 * Math.sin(t * 11 + ph) + 0.06 * Math.sin(t * 23 + ph * 2);
      flame.scale.set(3.2 * scale / Math.sqrt(f), 5.5 * scale * f, 3.2 * scale / Math.sqrt(f));
      inner.scale.set(1.8 * scale, 3.2 * scale * f, 1.8 * scale);
      if (halo) halo.material.opacity = 0.28 + 0.09 * Math.sin(t * 9.5 + ph);
    });
    return flame;
  }

  // ============================================================================
  // 1. COMPOSITE HANDCRAFTED HUB FLOOR CANVAS (960x1120 -> 1px = 2 world units)
  // ============================================================================
  const [floorCanvas, b] = sheet(960, 1120);
  b.imageSmoothingEnabled = false;
  b.scale(0.5, 0.5); // draw in 1920x2240 hub world coordinates

  function fillPat(canvasSrc, x, z, w, d, scale = 2) {
    const pat = b.createPattern(canvasSrc, "repeat");
    pat.setTransform(new DOMMatrix([scale, 0, 0, scale, 0, 0]));
    b.fillStyle = pat;
    b.fillRect(x, z, w, d);
  }

  // Base zones
  fillPat(C.royalFloor, 0, 0, 1920, 1100);
  fillPat(img.forge_floor_new || C.workshopFloor, 24, 24, 596, 496);
  fillPat(img.libraryWood || C.woodFloor, 24, 544, 596, 536, img.libraryWood ? 4 : 2);
  fillPat(img.ritual_floor_new || C.ritualFloor, 1300, 24, 596, 496);
  fillPat(img.gate_floor_new || C.balconyFloor, 1300, 544, 596, 536);

  // Garden lush grass base
  fillPat(img.garden_grass_v1, 0, 1100, 1920, 1140);

  // Soft organic garden soil around greenhouse beds (with feathered organic edge)
  b.save();
  b.beginPath();
  b.roundRect(70, 1150, 520, 290, 48);
  b.clip();
  fillPat(C.soil, 70, 1150, 520, 290);
  b.restore();
  // Soft grassy soil border
  b.strokeStyle = "rgba(42, 74, 38, 0.55)";
  b.lineWidth = 10;
  b.beginPath(); b.roundRect(70, 1150, 520, 290, 48); b.stroke();

  // Distinct Sword Training Courtyard sparring ground (warm packed sandy dirt)
  b.save();
  b.beginPath();
  b.roundRect(115, 1845, 490, 245, 64);
  b.clip();
  b.fillStyle = "#6c5a44";
  b.fillRect(115, 1845, 490, 245);
  for (let i = 0; i < 180; i++) {
    const rx = 125 + ((i * 73) % 470), rz = 1855 + ((i * 41) % 225);
    b.fillStyle = i % 2 ? "rgba(130,112,86,.35)" : "rgba(74,58,40,.3)";
    b.fillRect(rx, rz, 10 + (i % 8), 6 + (i % 6));
  }
  b.restore();
  b.strokeStyle = "rgba(148, 138, 118, 0.7)";
  b.lineWidth = 6;
  b.beginPath(); b.roundRect(115, 1845, 490, 245, 64); b.stroke();

  // Organic Royal Garden Cobblestone Paths — unified 3-pass merge (ZERO seam lines across intersections!)
  const cobblePat = b.createPattern(img.cobblestone_path_v1, "repeat");
  cobblePat.setTransform(new DOMMatrix([2, 0, 0, 2, 0, 0]));
  const pathShapes = [
    ctx2 => ctx2.roundRect(862, 1096, 196, 1152, 24),   // Main N-S promenade
    ctx2 => ctx2.roundRect(20, 1566, 1880, 108, 28),    // E-W garden avenue
    ctx2 => ctx2.arc(960, 1620, 178, 0, Math.PI * 2),   // Circular Royal Fountain Plaza
    ctx2 => ctx2.roundRect(570, 1298, 310, 48, 22),     // Lane to greenhouse
    ctx2 => ctx2.roundRect(1040, 1298, 444, 48, 22),    // Lane to sakura pet pavilion
    ctx2 => ctx2.roundRect(1040, 1924, 384, 52, 22),    // Lane to koi pond & archery
    ctx2 => ctx2.roundRect(600, 1930, 280, 48, 22),     // Lane to sword courtyard
    ctx2 => ctx2.roundRect(796, 1094, 328, 86, 26)      // Castle grand entrance apron
  ];
  // Pass 1: Soft grass-to-stone dirt edge transition around ALL paths
  b.save();
  b.strokeStyle = "rgba(56, 48, 36, 0.44)";
  b.lineWidth = 18;
  for (const fn of pathShapes) { b.beginPath(); fn(b); b.stroke(); }
  // Pass 2: Carved limestone curb around ALL paths
  b.strokeStyle = "#b9b2a2";
  b.lineWidth = 8;
  for (const fn of pathShapes) { b.beginPath(); fn(b); b.stroke(); }
  // Pass 3: Seamless handcrafted cobblestone interior covering ALL intersections cleanly!
  for (const fn of pathShapes) {
    b.save();
    b.beginPath(); fn(b); b.clip();
    b.fillStyle = cobblePat;
    b.fillRect(0, 1080, 1920, 1160);
    b.restore();
  }
  b.restore();

  // Subtle decorative stone mosaic inlay ring around fountain plaza (strictly around fountain, not cutting paths)
  b.strokeStyle = "rgba(218, 210, 192, 0.55)";
  b.lineWidth = 4;
  b.beginPath(); b.arc(960, 1620, 124, 0, Math.PI * 2); b.stroke();

  // Subtle fallen sakura petals painted gently on grass around sakura trees
  for (const { kind, x, y: z } of HUB.props) {
    if (kind !== "tree") continue;
    const isSakura = (x >= 1200 && z < 1600) || (x === 680 && z === 1440) || (x === 1235 && z === 1840);
    if (!isSakura) continue;
    for (let i = 0; i < 16; i++) {
      const a = i * 2.399 + x * 0.1, rr = 22 + (i % 5) * 12;
      b.fillStyle = i % 2 ? "rgba(248, 198, 214, 0.65)" : "rgba(232, 152, 178, 0.52)";
      b.fillRect(x + Math.cos(a) * rr, z + Math.sin(a) * rr * 0.78, 5, 3);
    }
  }

  // Fantasy Workshop Floor: Mossy SW Golem Bay + T-Shaped Crimson Gold Carpets + Central Golden Rune Circle
  b.save();
  // Subtle mossy cobblestone patches in SW corner near Golem Bay
  for (const [mx, my, mr] of [[95, 405, 36], [148, 428, 28], [182, 396, 22], [125, 448, 24]]) {
    b.fillStyle = "rgba(68, 108, 62, 0.34)";
    b.beginPath(); b.arc(mx, my, mr, 0, Math.PI * 2); b.fill();
  }
  b.fillStyle = "rgba(32, 26, 24, 0.72)";
  b.beginPath(); b.arc(112, 355, 64, 0, Math.PI * 2); b.fill();
  b.strokeStyle = "#c99b49"; b.lineWidth = 4;
  b.beginPath(); b.arc(112, 355, 60, 0, Math.PI * 2); b.stroke();

  // Royal Crimson-Red Velvet Carpet Runner leading ONLY from the real East Doorway (Sảnh Anh Hùng) to the Anvil Rune Circle!
  function drawForgeRunner(x, y, w, h) {
    b.fillStyle = "#2b0d16"; b.fillRect(x - 3, y - 3, w + 6, h + 6);
    b.fillStyle = "#6e1628"; b.fillRect(x, y, w, h);
    b.strokeStyle = "#d4a652"; b.lineWidth = 3; b.strokeRect(x + 4, y + 4, w - 8, h - 8);
    b.strokeStyle = "rgba(240, 206, 125, 0.55)"; b.lineWidth = 1.5; b.strokeRect(x + 9, y + 9, w - 18, h - 18);
  }
  drawForgeRunner(404, 258, 212, 68);  // East runner toward Sảnh Anh Hùng doorway

  // Glowing Golden Arcane Rune Circle centered under the Anvil (330, 260)
  if (img.forge_rune_new) {
    b.drawImage(img.forge_rune_new, 330 - 86, 260 - 86, 172, 172);
  }
  b.restore();

  // Royal crimson carpet & Hero Sanctuary Mosaic in the Grand Hall (using new handcrafted HD-2D assets)
  fillPat(img.hall_stone_new || img.hall_stone, 644, 28, 632, 1052);
  if (img.hall_carpet_new) {
    for (let y = 132; y < 1082; y += 192) {
      b.drawImage(img.hall_carpet_new, 844, y, 232, Math.min(192, 1082 - y));
    }
  } else {
    b.fillStyle = "#342332";
    b.fillRect(844, 130, 232, 956);
    b.fillStyle = "#652d43";
    b.fillRect(850, 132, 220, 950);
  }
  // Circular Hero Sanctuary Mosaic around (960, 620)
  if (img.hall_mosaic_new) {
    b.drawImage(img.hall_mosaic_new, 960 - 150, 620 - 150, 300, 300);
  }
  // Ten guild seals arranged in a ceremonial halo around the Hero Altar
  const guilds = ["den", "lua", "suong", "hon", "gio", "ninja", "kysu", "kim", "cung", "nguyet"];
  for (let i = 0; i < guilds.length; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / guilds.length;
    const x = 960 + Math.cos(a) * 114, z = 620 + Math.sin(a) * 114;
    b.fillStyle = "#aa8053";
    b.fillRect(x - 15, z - 15, 30, 30);
    b.fillStyle = "#30233b";
    b.fillRect(x - 13, z - 13, 26, 26);
    b.drawImage(img["ff_" + guilds[i] + "_a"], x - 12, z - 12, 24, 24);
  }
  for (let x = 850; x < 1070; x += 8) {
    b.fillStyle = "#c6a365"; b.fillRect(x, 1082, 4, 8);
  }
  b.drawImage(img.hall25_rug, 884, 340, 152, 152);

  // Castle stone floor borders along room perimeters & doorway thresholds
  function drawRoomBorder(x, z, w, d, borderCol) {
    b.strokeStyle = borderCol;
    b.lineWidth = 8;
    b.strokeRect(x + 4, z + 4, w - 8, d - 8);
  }
  drawRoomBorder(644, 28, 632, 1052, "rgba(184, 146, 74, 0.35)");
  drawRoomBorder(28, 548, 588, 528, "rgba(56, 34, 18, 0.55)");
  drawRoomBorder(28, 28, 588, 488, "rgba(42, 40, 36, 0.55)");
  drawRoomBorder(1304, 28, 588, 488, "rgba(116, 86, 170, 0.38)");
  drawRoomBorder(1304, 548, 588, 528, "rgba(68, 84, 104, 0.45)");

  // Cozy Library Study Rugs with Royal Golden Rune Circle & Crown Crests (matching reference!)
  function drawStudyRug(x, z, w, d, src = C.studyRug) {
    b.fillStyle = "rgba(14,8,4,.42)";
    b.fillRect(x - 3, z - 3, w + 6, d + 6);
    b.drawImage(src, x, z, w, d);
  }
  drawStudyRug(214, 738, 212, 148, img.libraryRug || C.studyRug);
  drawStudyRug(66, 912, 186, 134, img.libraryRug || C.studyRug);
  drawStudyRug(386, 908, 192, 136, img.libraryRug || C.studyRug);
  // Balcony crimson tea rug + Inlaid Gold Geometric Floor Trim framing the Dungeon Portal
  drawStudyRug(1344, 944, 136, 106, img.lib_rug_crown || C.studyRug);
  b.save();
  b.strokeStyle = "#b89042"; b.lineWidth = 3;
  // Horizontal gold trim lines across upper portal terrace
  b.strokeRect(1320, 668, 552, 166);
  // Central ceremonial aisle leading south from portal dais
  b.strokeRect(1532, 834, 56, 224);
  b.restore();

  // Subtle ambient occlusion shadows along castle walls (grounds architecture like Octopath!)
  for (const [x, z, w, d, kind] of HUB.solids) {
    if (kind !== "wall") continue;
    const gr = b.createLinearGradient(x, z + d, x, z + d + 28);
    gr.addColorStop(0, "rgba(8, 12, 20, 0.46)");
    gr.addColorStop(1, "rgba(8, 12, 20, 0)");
    b.fillStyle = gr;
    b.fillRect(x, z + d, w, 28);
  }

  // Luminous floor light pools under stained glass windows (castle hall + gothic balcony)
  for (const [wx, wz, col] of [[712, 58, "rgba(140, 198, 255, 0.22)"], [1208, 58, "rgba(140, 198, 255, 0.22)"], [1400, 568, "rgba(255, 194, 102, 0.20)"], [1740, 568, "rgba(255, 194, 102, 0.20)"]]) {
    const gr = b.createLinearGradient(wx, wz, wx, wz + 140);
    gr.addColorStop(0, col);
    gr.addColorStop(1, "rgba(255, 255, 255, 0)");
    b.fillStyle = gr;
    b.fillRect(wx - 44, wz, 88, 140);
  }

  const floorMesh = new T.Mesh(
    new T.PlaneGeometry(HUB.w, HUB.h),
    new T.MeshLambertMaterial({ map: texOf(floorCanvas, 1, 1, true) })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(HUB.w / 2, 0, HUB.h / 2);
  floorMesh.receiveShadow = true;
  g.add(floorMesh);

  // ============================================================================
  // 2. MAP BOUNDARIES & EXTERIOR SCENIC FRAMING (ZERO EMPTY VOID!)
  // ============================================================================
  {
    const extM = 520;
    const grassExtTex = H.toTex(C.grass, 14, 14, true);
    const grassExtMat = new T.MeshLambertMaterial({ map: grassExtTex, color: "#8ba685" });
    // Seamless exterior lawn continuing beyond garden edges (west, east, south)
    const extSouth = new T.Mesh(new T.PlaneGeometry(HUB.w + extM * 2, extM), grassExtMat);
    extSouth.rotation.x = -Math.PI / 2; extSouth.position.set(HUB.w / 2, -0.5, HUB.h + extM / 2); extSouth.receiveShadow = true; g.add(extSouth);
    const extWest = new T.Mesh(new T.PlaneGeometry(extM, HUB.h + extM), grassExtMat);
    extWest.rotation.x = -Math.PI / 2; extWest.position.set(-extM / 2, -0.5, HUB.h / 2); extWest.receiveShadow = true; g.add(extWest);
    const extEast = new T.Mesh(new T.PlaneGeometry(extM, HUB.h + extM), grassExtMat);
    extEast.rotation.x = -Math.PI / 2; extEast.position.set(HUB.w + extM / 2, -0.5, HUB.h / 2); extEast.receiveShadow = true; g.add(extEast);
    // Castle north courtyard / dark stone terrace backdrop
    const northSlateMat = new T.MeshLambertMaterial({ map: H.toTex(C.balconyFloor, 12, 3, true), color: "#687382" });
    const extNorth = new T.Mesh(new T.PlaneGeometry(HUB.w + extM * 2, extM), northSlateMat);
    extNorth.rotation.x = -Math.PI / 2; extNorth.position.set(HUB.w / 2, -0.5, -extM / 2); extNorth.receiveShadow = true; g.add(extNorth);

    // Decorative exterior castle rampart buttresses along outer castle walls
    for (let x = 60; x <= 1860; x += 220) blk(g, x, -12, 36, 26, 0, 102, "#394452");
    for (let z = 80; z <= 1020; z += 220) {
      blk(g, -12, z, 26, 36, 0, 102, "#394452");
      blk(g, 1932, z, 26, 36, 0, 102, "#394452");
    }

    // Perimeter low stone garden wall & wrought-iron fence posts around garden edges (x=0, x=1920, z=2240)
    const buildFenceRun = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      blk(g, mx, mz, horiz ? len : 14, horiz ? 14 : len, 0, 18, "#6b7076");
      blk(g, mx, mz, horiz ? len + 4 : 18, horiz ? 18 : len + 4, 18, 4, "#8f949a");
      const count = Math.max(2, Math.round(len / 95));
      for (let i = 0; i <= count; i++) {
        const px = x0 + (x1 - x0) * (i / count), pz = z0 + (z1 - z0) * (i / count);
        blk(g, px, pz, 20, 20, 0, 34, "#7d8288");
        blk(g, px, pz, 24, 24, 34, 5, "#9ea3a8");
      }
      // Iron rail bar
      blk(g, mx, mz, horiz ? len : 4, horiz ? 4 : len, 28, 3, "#2b323b");
    };
    buildFenceRun(-10, 1110, -10, 2248);
    buildFenceRun(1930, 1110, 1930, 2248);
    buildFenceRun(-10, 2248, 845, 2248);
    buildFenceRun(1075, 2248, 1930, 2248);
    // Grand southern garden gate pillars flanking the entrance path
    for (const gx of [845, 1075]) {
      blk(g, gx, 2248, 32, 32, 0, 56, "#888d92");
      blk(g, gx, 2248, 38, 38, 56, 7, "#b5b0a2");
      addFlame(g, gx, 69, 2248, 0.9, "#ffca6e", "#fff4c6", 34);
    }
  }

  // ============================================================================
  // 3. ARCHITECTURAL CASTLE WALLS, ARCHWAYS & 3D COLUMNS
  // ============================================================================
  function buildWall(x, z, w, d, h = 84, isLibrary = false) {
    const texWall = isLibrary ? C.wallLibrary : C.wallRoyal;
    const matX = new T.MeshLambertMaterial({ map: H.toTex(texWall, Math.max(1, d / 96), 1, true) });
    const matZ = new T.MeshLambertMaterial({ map: H.toTex(texWall, Math.max(1, w / 96), 1, true) });
    const matTop = new T.MeshLambertMaterial({ map: H.toTex(C.wallCap, Math.max(1, w / 32), Math.max(1, d / 32), true) });
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), [matX, matX, matTop, matTop, matZ, matZ]);
    m.position.set(x + w / 2, h / 2, z + d / 2);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    // Subtle dark cornice trim ledge along top edge
    blk(g, x + w / 2, z + d / 2, w + 4, d + 4, h, 4, "#3b4552");
    return m;
  }

  function buildColumn(cx, cz) {
    // True 3D carved gothic stone column paired with our new HD-2D lantern pillar asset
    const colG = new T.Group();
    blk(colG, 0, 0, 36, 36, 0, 10, "#3b3847");
    blk(colG, 0, 0, 32, 32, 10, 4, "#c9a14a");
    putMesh(colG, cyl8, getMat("#524d61"), 0, 56, 0, 12, 84, 12);
    blk(colG, 0, 0, 34, 34, 98, 6, "#c9a14a");
    blk(colG, 0, 0, 38, 38, 104, 6, "#3b3847");
    // Hanging brass lantern facing the central carpet
    const dir = cx < 960 ? 1 : -1;
    blk(colG, dir * 18, 0, 14, 3, 72, 3, "#2b2a33");
    blk(colG, dir * 23, 0, 9, 9, 58, 12, "#ffcf75", { emissive: "#ffb347", ei: 0.78 });
    blk(colG, dir * 23, 0, 12, 12, 70, 3, "#c9a14a");
    blk(colG, dir * 23, 0, 11, 11, 56, 3, "#c9a14a");
    addFlame(colG, dir * 23, 64, 0, 0.52, "#ffba55", "#fff3b8", 28);
    colG.position.set(cx, 0, cz);
    g.add(colG);
    addContact(g, cx, cz, 26, 20, 0.52);
    registerOccluder(colG, 0.28, 10);
  }

  function buildArchway(x, z, span, horiz, height = 104, accentColor = "#c49c48") {
    const archG = new T.Group();
    const postMat = getMat("#5a6573");
    const trimMat = getMat(accentColor);
    const half = span / 2;
    if (horiz) {
      // Twin jamb pillars
      putMesh(archG, boxGeo, postMat, -half, height / 2, 0, 18, height, 32);
      putMesh(archG, boxGeo, postMat, half, height / 2, 0, 18, height, 32);
      // Lintel arch beam + gold keystone
      const topG = new T.Group();
      putMesh(topG, boxGeo, postMat, 0, height - 8, 0, span + 22, 18, 34);
      putMesh(topG, boxGeo, trimMat, 0, height - 18, 0, span + 10, 4, 36);
      putMesh(topG, boxGeo, trimMat, 0, height + 2, 0, 26, 14, 38);
      archG.add(topG);
      markDynamic(topG);
      registerOccluder(topG, 0.25, 22);
    } else {
      putMesh(archG, boxGeo, postMat, 0, height / 2, -half, 32, height, 18);
      putMesh(archG, boxGeo, postMat, 0, height / 2, half, 32, height, 18);
      const topG = new T.Group();
      putMesh(topG, boxGeo, postMat, 0, height - 8, 0, 34, 18, span + 22);
      putMesh(topG, boxGeo, trimMat, 0, height - 18, 0, 36, 4, span + 10);
      archG.add(topG);
      markDynamic(topG);
      registerOccluder(topG, 0.25, 20);
    }
    archG.position.set(x, 0, z);
    g.add(archG);
  }

  const plantPlane = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const paintedMaterials = new Map();
  function paintedProp(parent, name, x, z, height, y = 0) {
    if (!paintedMaterials.has(name)) {
      const map = tx(name);
      paintedMaterials.set(name, new T.MeshLambertMaterial({ map, emissiveMap: map,
        emissive: 0xffffff, emissiveIntensity: 0.19, alphaTest: 0.12 }));
    }
    const art = img[name];
    const mesh = putMesh(parent, plantPlane, paintedMaterials.get(name), x, y, z,
      height * art.width / art.height, height, 1);
    mesh.rotation.x = -0.34;
    return mesh;
  }

  function buildOrganicHedge(x, z, w, d) {
    blk(g, x + w / 2, z + d / 2, w + 2, d + 2, 0, 6, "#756e62");
    const count = Math.max(1, Math.round(w / 28));
    for (let i = 0; i < count; i++) {
      paintedProp(g, i % 4 === 1 ? "p_flowerbush" : "bush3",
        x + (i + 0.5) * w / count, z + d / 2 + Math.cos(i * 2.3) * 3, 25 + i % 3, 5);
    }
  }

  // Sculpted 3D Bookshelf (wall-aligned, crisp pixel-art book front, dark oak sides & crown!)
  const shelfFace = new T.MeshLambertMaterial({map: img.libraryShelf ? tx("libraryShelf") : TX.bookshelf});
  const shelfTop = img.libraryShelfTop && new T.MeshLambertMaterial({map:tx("libraryShelfTop")});
  const frontShelves = [];
  function buildBookshelf(x, z, w = 96, d = 28, h = 82, rotY = 0) {
    const sg = new T.Group();
    const oakSide = getMat("#4e301d");
    const oakDark = getMat("#3b2314");
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), [oakSide, oakSide, oakDark, oakDark, shelfFace, oakDark]);
    m.position.set(0, h / 2, 0);
    m.castShadow = m.receiveShadow = true;
    sg.add(m);
    // Crown cornice & top book stacks
    blk(sg, 0, 0, w + 6, d + 4, h, 5, "#5e3b24");
    blk(sg, 0, 0, w + 2, d + 2, 0, 5, "#362013");
    if (shelfTop) {
      const surface = new T.Mesh(new T.PlaneGeometry(w+6,d+4),shelfTop);
      surface.name = "Library shelf top";
      surface.rotation.x = -Math.PI/2;
      surface.position.y = h+5.05;
      surface.receiveShadow = true;
      sg.add(surface);
    }
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    g.add(sg);
    addContact(g, x, z + 6, w * 0.56, d * 0.7, 0.52);
    return sg;
  }

  // Build all HUB.solids cleanly
  for (const [x, z, w, d, kind] of HUB.solids) {
    const cx = x + w / 2, cz = z + d / 2;
    if (kind === "wall") {
      const isSouthExt = z >= 1070;
      const isNorthExt = z <= 20;
      const h = isSouthExt ? 74 : isNorthExt ? 94 : 84;
      const isLibWall = (x < 630 && z >= 515 && z <= 550) || (x < 30 && z >= 540);
      buildWall(x, z, w, d, h, isLibWall);
    } else if (kind === "pillar") {
      buildColumn(cx, cz);
    } else if (kind === "shelf") {
      frontShelves.push(buildBookshelf(cx, cz, w, d, 82));
    } else if (kind === "hedge") {
      buildOrganicHedge(x, z, w, d);
    }
  }

  // Carved stone arches over castle grand entrance & interior room doorways
  buildArchway(960, 1094, 310, true, 114, "#cfa652");
  for (const dx of [632, 1288]) {
    buildArchway(dx, 298, 134, false, 96, "#b89348");
    buildArchway(dx, 800, 150, false, 96, "#b89348");
  }

  // ============================================================================
  // 4. GRAND CASTLE HALL (PHASE 3 VERTICAL SLICE)
  // ============================================================================
  {
    // Stepped oak arch and the great lantern overlooking the throne.
    for (const sign of [-1, 1]) {
      const x = 960 + sign * 78;
      blk(g, x, 42, 18, 22, 0, 118, "#513347");
      blk(g, x, 44, 22, 24, 16, 5, "#ba8151");
      for (let step = 0; step < 4; step++) {
        const offset = sign * (72 - step * 16);
        blk(g, 960 + offset, 42, 28, 20, 111 + step * 10, 15, "#654238");
        blk(g, 960 + offset, 53, 24, 3, 112 + step * 10, 3, "#c69962");
      }
    }
    blk(g, 960, 42, 52, 24, 149, 12, "#573c36");
    blk(g, 960, 46, 4, 4, 141, 12, "#c49a62");
    const lantern = new T.Group();
    for (const y of [-17, 0, 16]) {
      putMesh(lantern, cyl8, getMat("#8b674a"), 0, y, 0, 18, 4, 18);
    }
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      for (const y of [-8, 8]) {
        const pane = putMesh(lantern, boxGeo, getMat("#ffcf79", { emissive: "#ffc25b", ei: 0.65 }),
          Math.sin(angle) * 12, y, Math.cos(angle) * 12, 15, 11, 4);
        pane.rotation.y = angle;
      }
    }
    lantern.position.set(960, 124, 50);
    g.add(lantern);
    addLight(960, 120, 65, "#ffca78", 80, 175, 35, 0.04, "castle");

    // Handcrafted Pixel-Art Royal Firefly Throne sitting on the Stepped Dais
    const throneKey = img.hall_throne_new ? "hall_throne_new" : "hall25_throne";
    const throne = paintedProp(g, throneKey, 960, 130, 134, 6);
    throne.rotation.x = -0.82;
    addContact(g, 960, 124, 48, 36, 0.54);

    // Tall Recessed Stained Glass Windows on North Hall Wall
    function buildWindow(x, z, rotY, texGlass, w = 68, h = 68) {
      const wg = new T.Group();
      blk(wg, 0, 0, w + 14, 10, 0, h + 14, "#4b5563");
      blk(wg, 0, 1, w + 6, 8, 4, h + 6, "#2c333d");
      const glassMat = new T.MeshBasicMaterial({ map: texGlass, alphaTest: 0.5 });
      const pane = new T.Mesh(new T.PlaneGeometry(w, h), glassMat);
      pane.position.set(0, h / 2 + 7, 5.5);
      wg.add(pane);
      wg.position.set(x, 16, z);
      wg.rotation.y = rotY;
      g.add(wg);
    }
    const glassTex = tx(img.hall_glass_new ? "hall_glass_new" : "hall_glass");
    buildWindow(712, 28, 0, glassTex, 64, 96);
    buildWindow(1208, 28, 0, glassTex, 64, 96);

    // Realistic Dynamic Window Sunbeams & Floor Pane Reflections (shift with sun angle & day/dusk/night!)
    {
      const [beamC, beamCtx] = sheet(64, 128);
      const bGr = beamCtx.createLinearGradient(0, 0, 0, 128);
      bGr.addColorStop(0, "rgba(255, 250, 230, 0.55)");
      bGr.addColorStop(0.55, "rgba(255, 240, 200, 0.24)");
      bGr.addColorStop(1, "rgba(255, 235, 185, 0)");
      beamCtx.fillStyle = bGr;
      beamCtx.fillRect(6, 0, 52, 128);
      const beamTex = new T.CanvasTexture(beamC);
      beamTex.colorSpace = T.SRGBColorSpace;

      const [poolC, poolCtx] = sheet(64, 96);
      const pGr = poolCtx.createLinearGradient(0, 0, 0, 96);
      pGr.addColorStop(0, "rgba(255, 248, 224, 0.65)");
      pGr.addColorStop(0.75, "rgba(255, 238, 196, 0.35)");
      pGr.addColorStop(1, "rgba(255, 230, 180, 0)");
      poolCtx.fillStyle = pGr;
      poolCtx.fillRect(4, 4, 56, 88);
      // Stained-glass window mullion shadow bars reflected on the floor!
      poolCtx.clearRect(30, 0, 4, 96);
      poolCtx.clearRect(0, 32, 64, 4);
      poolCtx.clearRect(0, 62, 64, 4);
      const poolTex = new T.CanvasTexture(poolC);
      poolTex.colorSpace = T.SRGBColorSpace;

      const sunbeams = [];
      function addWindowSunbeam(wx, wz, w = 68, len = 175) {
        const bMat = new T.MeshBasicMaterial({
          map: beamTex, color: "#ffe9b8", transparent: true, opacity: 0.3,
          blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide
        });
        const shaft = new T.Mesh(new T.PlaneGeometry(w, len), bMat);
        shaft.position.set(wx, 48, wz + len * 0.42);
        shaft.rotation.x = -0.96;
        shaft.renderOrder = 4;
        shaft.userData._dyn = true;
        g.add(shaft);

        const pMat = new T.MeshBasicMaterial({
          map: poolTex, color: "#ffebb8", transparent: true, opacity: 0.42,
          blending: T.AdditiveBlending, depthWrite: false
        });
        const pool = new T.Mesh(new T.PlaneGeometry(w * 1.08, len * 0.92), pMat);
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(wx, 0.9, wz + len * 0.52);
        pool.renderOrder = 3;
        pool.userData._dyn = true;
        g.add(pool);

        sunbeams.push({ wx, wz, len, shaft, pool, bMat, pMat });
      }

      // Grand Hall stained-glass windows + Central Moonlit Ritual Chamber Window
      addWindowSunbeam(712, 34, 72, 195);
      addWindowSunbeam(1208, 34, 72, 195);
      addWindowSunbeam(1570, 34, 76, 195);

      const cDay = new T.Color("#fff0c4"), cDusk = new T.Color("#ff9b4a"), cMoon = new T.Color("#7caeff"), cTmp = new T.Color();
      animated.push((t, nightFactor) => {
        const day = 1 - nightFactor;
        const dusk = Math.max(0, 1 - Math.abs(day - 0.5) * 3.2);
        const sunShift = Math.cos((hubState.time01 - 0.25) * Math.PI) * 38;
        cTmp.copy(cDay).lerp(cDusk, dusk * 0.85).lerp(cMoon, nightFactor);
        const shaftOp = day * 0.34 + dusk * 0.14 + nightFactor * 0.09;
        const poolOp = day * 0.52 + dusk * 0.16 + nightFactor * 0.13;
        for (const sb of sunbeams) {
          sb.bMat.color.copy(cTmp);
          sb.pMat.color.copy(cTmp);
          sb.bMat.opacity = shaftOp * (0.94 + 0.06 * Math.sin(t * 1.4 + sb.wx));
          sb.pMat.opacity = poolOp * (0.96 + 0.04 * Math.sin(t * 1.1 + sb.wx));
          sb.shaft.position.x = sb.wx + sunShift * 0.55;
          sb.shaft.rotation.z = -sunShift * 0.005;
          sb.pool.position.x = sb.wx + sunShift;
        }
      });
    }

    // Royal Tapestry Banners (flush against walls, zero awkward leaning!)
    function buildBanner(x, z, rotY = 0) {
      const bg = new T.Group();
      blk(bg, 0, 0, 38, 6, 56, 5, "#c9a14a");
      for (const s of [-1, 1]) putMesh(bg, ico1, getMat("#e3c373"), s * 20, 58.5, 0, 3.5, 3.5, 3.5);
      const cloth = new T.Mesh(
        new T.PlaneGeometry(38, 57),
        new T.MeshLambertMaterial({ map: tx(img.hall_banner_new ? "hall_banner_new" : "hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
      );
      cloth.position.set(0, 29, 2);
      cloth.userData._dyn = true;
      bg.add(cloth);
      bg.position.set(x, 18, z);
      bg.rotation.y = rotY;
      g.add(bg);
      // Gentle castle draft sway
      const ph = x * 0.05 + z * 0.03;
      animated.push(t => { cloth.rotation.x = Math.sin(t * 1.4 + ph) * 0.035; });
    }
    for (const bx of [806, 1114]) buildBanner(bx, 31);
    for (const bz of [430, 650, 940]) {
      buildBanner(647, bz, Math.PI / 2);
      buildBanner(1273, bz, -Math.PI / 2);
    }

    // Ornate Wall-Mounted Torch Sconces & Brass Candelabras (replacing cyan toilet bowls & wooden sticks!)
    function buildCandelabra(x, z) {
      const lamp = paintedProp(g, "hall25_lamp", x, z, 64);
      lamp.rotation.x = -0.88;
      addContact(g, x, z, 12, 8, 0.4);
    }
    for (const cx of [804, 1116]) {
      for (const cz of [295, 555, 815, 1005]) buildCandelabra(cx, cz);
    }

    // Wall Torches with Warm Pools (4 main sconces = 4 lights)
    function buildWallTorch(x, z, sideDir, hasLight = false) {
      const tg = new T.Group();
      blk(tg, 0, 0, 6, 10, 36, 14, "#3b424c");
      putMesh(tg, cyl8, getMat("#5a422c"), sideDir * 7, 46, 0, 2.8, 16, 2.8);
      putMesh(tg, cyl8, getMat("#b58d3e"), sideDir * 7, 54, 0, 5.5, 4, 5.5);
      addFlame(tg, sideDir * 7, 60, 0, 0.9, "#ffa948", "#fff0b0", 34);
      tg.position.set(x, 0, z);
      g.add(tg);
      if (hasLight) addLight(x + sideDir * 24, 62, z, "#ffb966", 105, 340, 0, 0.1, "castle");
    }
    buildWallTorch(646, 395, 1, true);
    buildWallTorch(1274, 395, -1, true);
    buildWallTorch(646, 915, 1, true);
    buildWallTorch(1274, 915, -1, true);

    // Symmetrical Side-Nave Hanging Chandeliers (framing the royal carpet cleanly without blocking player sightline!)
    function buildChandelier(x, z) {
      const ch = new T.Group();
      const ring = new T.Mesh(new T.TorusGeometry(22, 2.5, 6, 16), getMat("#c9a14a"));
      ring.rotation.x = Math.PI / 2; ring.position.y = 145; ch.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, rx = Math.cos(a) * 22, rz = Math.sin(a) * 22;
        putMesh(ch, cyl8, getMat("#f2ead6"), rx, 150, rz, 1.8, 8, 1.8, false, false);
        addFlame(ch, rx, 156, rz, 0.48, "#ffc566", "#fff5cc", 18);
      }
      ch.position.set(x, 0, z);
      g.add(ch);
      markDynamic(ch);
      registerOccluder(ch, 0.16, 18);
    }
    for (const cx of [812, 1108]) {
      buildChandelier(cx, 380);
      buildChandelier(cx, 830);
    }
    // 2 Warm central nave overhead pools (no dark bar blocking center sightline!)
    addLight(960, 145, 360, "#ffd694", 155, 500, 0, 0.05, "castle");
    addLight(960, 145, 810, "#ffd694", 145, 500, 0, 0.05, "castle");

    // Decorative Royal Knight Armor Stands (flanking the upper throne hall & main entrance)
    function buildArmorStand(x, z, rotY = 0) {
      const ag = new T.Group();
      blk(ag, 0, 0, 24, 24, 0, 6, "#5a432d");       // dark wood pedestal
      blk(ag, 0, 0, 26, 26, 5, 2, "#b58d3e");
      // Greaves & breastplate
      for (const s of [-5, 5]) putMesh(ag, cyl8, getMat("#8f9aa6"), s, 17, 0, 3.5, 20, 3.5);
      blk(ag, 0, 0, 18, 12, 26, 18, "#a6b1bc");
      blk(ag, 0, 6.2, 10, 2, 30, 10, "#c9a14a");     // gold chest crest
      for (const s of [-12, 12]) putMesh(ag, ico1, getMat("#b8c2cc"), s, 41, 0, 5.5, 5, 5.5); // pauldrons
      putMesh(ag, ico1, getMat("#9aa5b0"), 0, 51, 0, 6.5, 7.5, 6.5); // helm
      blk(ag, 0, 0, 3, 12, 56, 8, "#8c1b2c");        // crimson plume
      // Halberd pole
      putMesh(ag, cyl8, getMat("#5a3e28"), 15, 36, 4, 1.5, 64, 1.5);
      blk(ag, 18, 4, 8, 2, 58, 12, "#cdd6de");
      ag.position.set(x, 0, z);
      ag.rotation.y = rotY;
      g.add(ag);
      addContact(g, x, z, 16, 12, 0.5);
    }
    buildArmorStand(682, 175, 0.4);
    buildArmorStand(1238, 175, -0.4);
    buildArmorStand(785, 1052, 0.25);
    buildArmorStand(1135, 1052, -0.25);

    // Stepped Royal Dais under the Throne
    blk(g, 960, 128, 176, 106, 0, 5, "#423a48");
    blk(g, 960, 128, 180, 110, 4, 2, "#b58d3e");
    blk(g, 960, 124, 126, 82, 5, 5, "#524658");
    blk(g, 960, 124, 130, 86, 9, 2, "#c9a14a");

    // Royal Golden Braziers flanking the Throne Dais
    for (const bx of [860, 1060]) {
      const bz = 130;
      const bg = new T.Group();
      putMesh(bg, cyl8, getMat("#4a4352"), 0, 7, 0, 14, 14, 14);
      putMesh(bg, cyl8, getMat("#c9a14a"), 0, 15, 0, 16, 3, 16);
      putMesh(bg, cyl8, getMat("#362b24"), 0, 20, 0, 13, 8, 13);
      addFlame(bg, 0, 27, 0, 1.15, "#ffb14d", "#fff4c2", 42);
      bg.position.set(bx, 0, bz);
      g.add(bg);
      addContact(g, bx, bz, 16, 16, 0.52);
    }

    // Hero Sanctuary Altar (center of Sảnh Anh Hùng at 960, 620)
    {
      const ag = new T.Group();
      putMesh(ag, cyl8, getMat("#332b3d"), 0, 6, 0, 34, 12, 34);
      putMesh(ag, cyl8, getMat("#b58d3e"), 0, 12, 0, 35, 2.5, 35);
      putMesh(ag, cyl8, getMat("#473d54"), 0, 18, 0, 22, 12, 22);
      putMesh(ag, cyl8, getMat("#d4ab58"), 0, 24.5, 0, 24, 2, 24);
      ag.position.set(960, 0, 620);
      g.add(ag);
      addContact(g, 960, 620, 38, 38, 0.56);

      // Floating Firefly Crystal Lantern above the Altar
      const crystal = new T.Group();
      putMesh(crystal, octGeo, getMat("#ffd97d", { emissive: "#ffb84d", ei: 0.9 }), 0, 0, 0, 9, 13, 9, false, false);
      const ring = new T.Mesh(new T.TorusGeometry(14, 1.6, 6, 16), getMat("#e3bd68"));
      ring.rotation.x = Math.PI / 2;
      crystal.add(ring);
      crystal.position.set(960, 42, 620);
      markDynamic(crystal);
      g.add(crystal);
      const altarHalo = glowSprite("#ffcf6e", 52);
      altarHalo.position.set(960, 42, 620);
      altarHalo.material.opacity = 0.45;
      g.add(altarHalo);
      animated.push(t => {
        crystal.position.y = 42 + Math.sin(t * 2.2) * 3.5;
        crystal.rotation.y = t * 0.9;
        altarHalo.position.y = crystal.position.y;
        altarHalo.material.opacity = 0.36 + 0.1 * Math.sin(t * 3.4);
      });
      addLight(960, 52, 620, "#ffcf72", 125, 300, 0, 0.05, "castle");
    }

    // Four Standing Brass Lantern Pillars framing the Hero Sanctuary Circle
    for (const lx of [865, 1055]) {
      for (const lz of [540, 700]) {
        const lg = new T.Group();
        blk(lg, 0, 0, 14, 14, 0, 8, "#454c59");
        putMesh(lg, cyl8, getMat("#2e343d"), 0, 26, 0, 3.2, 36, 3.2);
        blk(lg, 0, 0, 12, 12, 43, 3, "#c9a14a");
        blk(lg, 0, 0, 9, 9, 46, 11, "#ffcf75", { emissive: "#ffb347", ei: 0.75 });
        blk(lg, 0, 0, 13, 13, 57, 4, "#3b424d");
        addFlame(lg, 0, 52, 0, 0.55, "#ffba55", "#fff3b8", 28);
        lg.position.set(lx, 0, lz);
        g.add(lg);
        addContact(g, lx, lz, 10, 10, 0.45);
      }
    }

    // Cozy Guild Side-Nook Tables with warm table lanterns & stools
    for (const txPos of [694, 1226]) {
      const tzPos = 718;
      const tg = new T.Group();
      blk(tg, 0, 0, 54, 34, 16, 5, "#6b472d");
      blk(tg, 0, 0, 50, 30, 14, 2, "#4d321f");
      for (const sx of [-20, 20]) for (const sz of [-11, 11]) blk(tg, sx, sz, 5, 5, 0, 15, "#422a1a");
      // Small brass table lantern & parchment scroll
      putMesh(tg, cyl8, getMat("#ffcf75", { emissive: "#ffb347", ei: 0.7 }), -10, 25, 0, 4, 7, 4, false, false);
      addFlame(tg, -10, 26, 0, 0.4, "#ffba55", "#fff3b8", 22);
      blk(tg, 10, 3, 14, 10, 21, 1.5, "#efe2c2");
      // Wooden stools flanking the table
      for (const sz of [-24, 24]) {
        putMesh(tg, cyl8, getMat("#7a5234"), 0, 11, sz, 7, 3, 7);
        putMesh(tg, cyl8, getMat("#4a301e"), 0, 5.5, sz, 3, 11, 3);
      }
      tg.position.set(txPos, 0, tzPos);
      g.add(tg);
      addContact(g, txPos, tzPos, 30, 20, 0.45);
    }

    // Grand Castle Entrance Gatehouse Lanterns (welcoming from the Garden at y=1080)
    for (const gx of [822, 1098]) {
      blk(g, gx, 1094, 24, 24, 0, 74, "#4b5563");
      blk(g, gx, 1094, 28, 28, 74, 6, "#c9a14a");
      addFlame(g, gx, 85, 1094, 0.95, "#ffca6e", "#fff4c6", 36);
    }

    // Warm Garden Lantern Avenue leading up to the Castle Gate
    for (const gz of [1260, 1460, 1780, 2060]) {
      for (const gx of [875, 1045]) {
        const pg = new T.Group();
        blk(pg, 0, 0, 12, 12, 0, 10, "#5e656e");
        putMesh(pg, cyl8, getMat("#434a54"), 0, 24, 0, 3, 28, 3);
        blk(pg, 0, 0, 11, 11, 38, 3, "#8a7a5c");
        blk(pg, 0, 0, 8, 8, 41, 9, "#ffd27d", { emissive: "#ffae42", ei: 0.7 });
        blk(pg, 0, 0, 13, 13, 50, 4, "#3b424d");
        addFlame(pg, 0, 46, 0, 0.5, "#ffc566", "#fff5cc", 26);
        pg.position.set(gx, 0, gz);
        g.add(pg);
        addContact(g, gx, gz, 9, 9, 0.4);
      }
    }
    // Warm night-time garden PointLights illuminating the avenue, fountain, greenhouse, sakura grove, practice yard & pond!
    addLight(960, 72, 1340, "#ffd280", 160, 480, 0, 0.06, "garden");
    addLight(960, 78, 1620, "#a8e6ff", 175, 520, 0, 0.04, "garden");
    addLight(960, 72, 1940, "#ffd280", 160, 480, 0, 0.06, "garden");
    addLight(350, 76, 1340, "#ffe094", 150, 460, 0, 0.05, "garden");
    addLight(1560, 76, 1300, "#ffcce0", 155, 460, 0, 0.05, "garden");
    addLight(385, 76, 1950, "#ffd280", 150, 460, 0, 0.05, "garden");
    addLight(1550, 76, 1980, "#9ce8ff", 155, 460, 0, 0.05, "garden");
  }

  // ============================================================================
  // 5. MAGIC LIBRARY (PHASE 5)
  // ============================================================================
  {
    // North-wall tall wall-aligned library bookcases
    for (const bx of [104, 212, 320, 428, 536]) buildBookshelf(bx, 558, 96, 24, 84, 0);
    // West-wall bookcases
    for (const bz of [710, 822]) buildBookshelf(42, bz, 94, 24, 82, Math.PI / 2);

    // 2 Carved Stone Gothic Columns draped with Royal Crown Banners between the north shelves (240, 622 & 420, 622)
    for (const cx of [240, 420]) {
      const col = new T.Group();
      blk(col, 0, 0, 26, 26, 0, 8, "#4c5362");
      putMesh(col, cyl8, getMat("#666e7d"), 0, 46, 0, 9, 76, 9);
      blk(col, 0, 0, 28, 28, 82, 6, "#4c5362");
      // Royal crimson-gold banner hanging down front of column
      const cloth = new T.Mesh(
        new T.PlaneGeometry(30, 46),
        new T.MeshLambertMaterial({ map: tx(img.hall_banner_new ? "hall_banner_new" : "hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
      );
      cloth.position.set(0, 56, 11);
      cloth.userData._dyn = true;
      col.add(cloth);
      col.position.set(cx, 0, 622);
      g.add(col);
      addContact(g, cx, 622, 18, 16, 0.5);
      animated.push(t => { cloth.rotation.x = Math.sin(t * 1.3 + cx) * 0.03; });
    }

    // Cozy Reading Tables with chairs, stacked tomes, parchment scroll, and glowing Cyan Firefly Potion Bottles!
    function buildReadingTable(x, z) {
      const tg = new T.Group();
      blk(tg, 0, 0, 84, 46, 22, 5, "#5c3922"); // warm dark oak tabletop
      blk(tg, 0, 0, 80, 42, 20, 2, "#3d2415");
      for (const sx of [-35, 35]) for (const sz of [-17, 17]) blk(tg, sx, sz, 6, 6, 0, 22, "#3d2415");
      // Stacked leather tomes on left
      blk(tg, -26, -8, 16, 12, 27, 4, "#4a232b");
      blk(tg, -25, -8, 14, 10, 31, 3, "#2b425c");
      // Open parchment scroll with runes
      blk(tg, -10, 6, 16, 14, 27, 1.5, "#efe2c2");
      blk(tg, 12, 4, 20, 16, 27, 1.5, "#e8d7b0");
      blk(tg, 10, 4, 12, 2, 28.6, 0.8, "#6e4c2e");
      blk(tg, 12, 8, 10, 2, 28.6, 0.8, "#6e4c2e");
      // Glowing Cyan-Blue Firefly Potion Bottle!
      putMesh(tg, cyl12, getMat("#66f2ff", { emissive: "#22d4ff", ei: 0.95 }), 26, 33, -10, 5.5, 10, 5.5, false, false);
      putMesh(tg, cyl8, getMat("#d9c29c"), 26, 39, -10, 2.5, 3, 2.5, false, false);
      const pHalo = glowSprite("#66f2ff", 28); pHalo.position.set(26, 35, -10); pHalo.material.opacity = 0.45; tg.add(pHalo);
      // Wooden study chairs on south side
      for (const [cx, cz, ry] of [[-18, 34, Math.PI], [18, 34, Math.PI]]) {
        const ch = new T.Group();
        blk(ch, 0, 0, 18, 18, 12, 3, "#5c3922");
        blk(ch, 0, 7, 18, 3, 15, 16, "#4a2e1a");
        for (const lx of [-7, 7]) for (const lz of [-7, 7]) blk(ch, lx, lz, 3, 3, 0, 12, "#3d2415");
        ch.position.set(cx, 0, cz); ch.rotation.y = ry; tg.add(ch);
      }
      tg.position.set(x, 0, z);
      g.add(tg);
      addContact(g, x, z, 48, 30, 0.45);
    }
    buildReadingTable(158, 962);
    buildReadingTable(476, 868);

    // Subtle magical blue arcane crystal pedestals in library corners
    function buildMagicCrystal(x, z) {
      const mg = new T.Group();
      blk(mg, 0, 0, 22, 22, 0, 22, "#4b382a");
      blk(mg, 0, 0, 26, 26, 22, 4, "#b89348");
      const crys = putMesh(mg, octGeo, getMat("#66d6ff", { emissive: "#38a6e8", ei: 0.75 }), 0, 38, 0, 7, 13, 7, false, false);
      crys.userData._dyn = true;
      const halo = glowSprite("#66d6ff", 42); halo.position.set(0, 38, 0); halo.material.opacity = 0.32; mg.add(halo);
      mg.position.set(x, 0, z);
      g.add(mg);
      addContact(g, x, z, 15, 12, 0.45);
      const ph = x * 0.09 + z * 0.05;
      animated.push(t => { crys.position.y = 38 + Math.sin(t * 2.4 + ph) * 3; crys.rotation.y = t * 1.1 + ph; });
    }
    buildMagicCrystal(62, 608);
    buildMagicCrystal(572, 608);
    buildMagicCrystal(572, 1028);

    addLight(320, 125, 815, "#ffcf91", 145, 480, 0, 0.018, "castle");

    if (img.libraryWindow) {
      const glass = new T.MeshBasicMaterial({map:tx("libraryWindow"),alphaTest:.5});
      const [lightCanvas, brush] = sheet(48,80);
      brush.imageSmoothingEnabled = false;
      brush.drawImage(img.libraryWindow,0,0,48,80);
      brush.globalCompositeOperation = "destination-in";
      const fade = brush.createLinearGradient(0,0,0,80);
      fade.addColorStop(0,"#fff9"); fade.addColorStop(.65,"#fff7"); fade.addColorStop(1,"#fff0");
      brush.fillStyle = fade;
      brush.fillRect(0,0,48,80);
      const reflection = new T.MeshBasicMaterial({map:texOf(lightCanvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      for (const x of [236,420]) {
        const pane = new T.Mesh(new T.PlaneGeometry(72,88),glass);
        pane.name = "Library stained glass"; pane.position.set(x,108,548); g.add(pane);
        const pool = new T.Mesh(new T.PlaneGeometry(78,144),reflection);
        pool.name = "Library window reflection"; pool.position.set(x,1.1,684); pool.rotation.x = -Math.PI/2;
        pool.renderOrder = 2; pool.userData._dyn = true; g.add(pool);
        animated.push(() => {
          const shift = 18*Math.sin(2*Math.PI*(hubState.time01-.5));
          pool.position.x = x+shift; pool.rotation.z = shift*.004;
        });
      }
      animated.push((t,night) => {
        reflection.opacity = .52-.4*night;
        reflection.color.setRGB(1-.48*night,.90-.26*night,.8+.2*night);
        glass.color.setRGB(1-.27*night,1-.18*night,1);
      });
    }

    const station = HUB.props.find(prop=>prop.kind==="book");
    const seal = new T.Mesh(new T.PlaneGeometry(146,146),new T.MeshBasicMaterial({
      map:tx("p_runecircle"),color:"#bd9aff",transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending
    }));
    seal.name = "Library summoning seal"; seal.rotation.x = -Math.PI/2;
    seal.position.set(station.x,1.7,station.y); seal.userData._dyn = true; g.add(seal);
    animated.push(t => {seal.rotation.z=t*.09;seal.material.opacity=.60+.12*Math.cos(t*1.15)});

    for (let i = 0; i < 5; i++) {
      const bk = new T.Group();
      const cover = ["#7a2636","#2b4f82","#3a6e4a","#6e3d82","#9e6f28"][i];
      blk(bk,-5,0,10,14,0,2,cover).rotation.z=.25;
      blk(bk,5,0,10,14,0,2,cover).rotation.z=-.25;
      const page = blk(bk,-4,0,8,12,1.5,1.2,"#f5ead0");page.rotation.z=.22;
      blk(bk,4,0,8,12,1.5,1.2,"#f5ead0").rotation.z=-.22;
      if (i<2) {
        bk.name = "Shelved grimoire"; bk.rotation.y=(i-1)*.1;
        const bottom = new T.Box3().setFromObject(bk).min.y;
        bk.position.set(i?-18:18,87.05-bottom,0);frontShelves[i].add(bk);
        continue;
      }
      bk.name="Flying library grimoire";bk.scale.setScalar(1.38);
      const glow=glowSprite(i===3?"#ffc584":"#b6a1ff",24);glow.material.opacity=.28;bk.add(glow);
      markDynamic(bk);g.add(bk);
      animated.push(t=>{
        const angle=t*.43+(i-2)*Math.PI*2/3;
        bk.position.set(station.x+(79+5*Math.cos(t*1.15))*Math.cos(angle),47+12*Math.sin(angle*2+t*.6),station.y+62*Math.sin(angle));
        bk.rotation.set(.18+.14*Math.sin(t+i-2),-angle+.4,.14*Math.cos(t*1.1+i-2));
        page.rotation.z=.25+.27*Math.max(0,Math.sin(t*2+i-2));
      });
    }
  }

  // ============================================================================
  // 6. ARCANE FANTASY FORGE & SANCTUARY WORKSHOP (MATCHING REFERENCE DESIGN)
  // ============================================================================
  {
    // North Wall Dark-Oak Timber Beams & Pillars + 4 Firefly Banners + Hanging Green Ivy Vines
    blk(g, 322, 34, 592, 10, 74, 10, "#4a2e1d");
    for (const pxPos of [76, 268, 392, 530]) {
      blk(g, pxPos, 35, 18, 16, 0, 8, "#4c5362");   // stone plinth
      blk(g, pxPos, 35, 14, 12, 8, 70, "#5c3924");  // dark oak beam
    }
    for (const bx of [136, 232, 330, 444]) {
      const bg = new T.Group();
      blk(bg, 0, 0, 36, 6, 54, 4, "#d4a652");
      const cloth = new T.Mesh(
        new T.PlaneGeometry(36, 54),
        new T.MeshLambertMaterial({ map: tx(img.hall_banner_new ? "hall_banner_new" : "hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
      );
      cloth.position.set(0, 27, 2);
      cloth.userData._dyn = true;
      bg.add(cloth);
      bg.position.set(bx, 18, 32);
      g.add(bg);
      animated.push(t => { cloth.rotation.x = Math.sin(t * 1.4 + bx * 0.04) * 0.03; });
    }
    // Hanging emerald pixel ivy vines draping from beams
    for (const [vx, vz, len] of [[54, 38, 42], [468, 38, 48], [496, 38, 34], [36, 260, 38]]) {
      for (let i = 0; i < len; i += 7) {
        const sw = Math.sin(i * 0.5) * 3;
        blk(g, vx + sw, vz, 5, 4, 74 - i, 5, i % 14 === 0 ? "#5ad462" : "#328a42");
      }
    }

    // Handcrafted Pixel-Brick Dwarven Stone Fireplace / Forge at (200, 170) — zero blocky yellow slabs!
    {
      const fg = new T.Group();
      const brickMat = new T.MeshLambertMaterial({ map: H.toTex(img.forge_brick_new || C.castleWall, 2, 2, true) });
      const chimMat = new T.MeshLambertMaterial({ map: H.toTex(img.forge_brick_new || C.castleWall, 1, 2, true) });
      // Stone masonry base & firebox
      putMesh(fg, boxGeo, brickMat, 0, 21, 0, 80, 42, 52);
      blk(fg, 0, 0, 84, 56, 0, 6, "#2c313d");          // dark stone plinth
      blk(fg, 0, 26, 84, 4, 41, 4, "#b88a3e");         // subtle front bronze mantle bar (not a huge flat slab!)
      blk(fg, 0, 0, 82, 54, 42, 3, "#363c4c");         // dark stone mantle cap
      // Tapered stone masonry hood & tall brick chimney
      putMesh(fg, boxGeo, brickMat, 0, 54, -4, 58, 22, 38);
      putMesh(fg, boxGeo, chimMat, 0, 82, -6, 34, 36, 26);
      blk(fg, 0, -6, 38, 30, 98, 4, "#2c313d");
      // Deep arched hearth opening with crossed wood logs & roaring fire
      blk(fg, 0, 25, 44, 6, 5, 28, "#140b09");
      blk(fg, 0, 24, 34, 14, 5, 8, "#ff5c18", { emissive: "#ff4400", ei: 0.95 });
      blk(fg, -6, 25, 16, 5, 8, 5, "#4a2818").rotation.y = 0.3;
      blk(fg, 6, 25, 16, 5, 8, 5, "#4a2818").rotation.y = -0.3;
      addFlame(fg, -7, 20, 24, 1.25, "#ff7828", "#ffe885", 46);
      addFlame(fg, 7, 19, 24, 1.1, "#ff9234", "#fff4b0", 0);
      addFlame(fg, 0, 24, 23, 0.9, "#ffb842", "#fffbe0", 0);
      fg.position.set(200, 0, 170);
      g.add(fg);
      addContact(g, 200, 175, 52, 34, 0.62);
      addLight(200, 48, 212, "#ff9142", 240, 480, 56, 0.14, "castle");
      addLight(330, 72, 260, "#ffd875", 190, 420, 44, 0.06, "castle");
      addLight(510, 88, 165, "#72e6ff", 140, 360, 38, 0.04, "castle");
    }

    // Master Blacksmith Weapon & Shield Trophy Rack in North-Center (330, 128) — replacing pointless dead-end carpet!
    {
      const rg = new T.Group();
      for (const sx of [-54, 54]) blk(rg, sx, 0, 7, 10, 0, 56, "#543522");
      blk(rg, 0, 0, 118, 9, 50, 5, "#664028");
      blk(rg, 0, 0, 118, 9, 16, 4, "#664028");
      // Greatsword, Battleaxe, Fire-Rune Spear & Royal Shield
      blk(rg, -38, 4, 5, 2, 18, 30, "#d4dde8");
      blk(rg, -38, 4, 15, 3, 18, 3, "#d4a652");
      blk(rg, -38, 4, 3, 3, 9, 9, "#4a2f1d");
      blk(rg, -14, 4, 3, 3, 10, 36, "#6b472d");
      blk(rg, -14, 4, 15, 2, 32, 12, "#aeb8c4");
      blk(rg, 12, 4, 3, 3, 8, 40, "#5a3a22");
      blk(rg, 12, 4, 6, 2, 42, 12, "#ff9b42", { emissive: "#ff6a1a", ei: 0.75 });
      putMesh(rg, cyl12, getMat("#c99b49"), 36, 33, 5, 13, 3, 13).rotation.x = Math.PI / 2;
      putMesh(rg, cyl12, getMat("#7a1d2e"), 36, 33, 6.2, 10, 2, 10).rotation.x = Math.PI / 2;
      rg.position.set(330, 0, 128);
      g.add(rg);
      addContact(g, 330, 128, 60, 12, 0.45);
    }

    // Cozy Glowing Runic Coal Brazier & Oak Resting Bench in South-Center (330, 474) — replacing pointless south carpet!
    {
      const sb = new T.Group();
      // Glowing carved stone brazier
      putMesh(sb, cyl8, getMat("#3d4352"), -34, 8, 0, 13, 16, 13);
      putMesh(sb, cyl8, getMat("#c99b49"), -34, 17, 0, 15, 3, 15);
      putMesh(sb, cyl8, getMat("#ff6820", { emissive: "#ff4400", ei: 0.9 }), -34, 21, 0, 10, 3, 10);
      addFlame(sb, -34, 26, 0, 1.0, "#ff9238", "#fff3b8", 38);
      // Warm oak smithy bench beside the brazier
      blk(sb, 24, 0, 66, 22, 14, 5, "#694328");
      for (const sx of [-26, 26]) blk(sb, 24 + sx, 0, 7, 18, 0, 14, "#472c1a");
      sb.position.set(330, 0, 474);
      g.add(sb);
      addContact(g, 330, 474, 58, 16, 0.48);
    }

    // 2 Gold-Banded Treasure Chests (NW beside forge & NE beside amethyst crystal)
    for (const [cx, cz] of [[96, 134], [430, 118]]) {
      const ch = new T.Group();
      blk(ch, 0, 0, 34, 22, 0, 18, "#6b3e22");
      blk(ch, 0, 0, 36, 24, 16, 6, "#7d4928");
      for (const bx of [-12, 12]) blk(ch, bx, 0, 4, 25, 0, 23, "#d9ad52");
      blk(ch, 0, 12, 8, 3, 12, 7, "#f0ce7d"); // golden lock clasp
      ch.position.set(cx, 0, cz);
      g.add(ch);
      addContact(g, cx, cz, 20, 14, 0.5);
    }

    // Northeast Gothic Cyan Stained-Glass Window recessed on the NORTH exterior wall (552, 28) + Soft Cyan Sunbeam + Amethyst + Starlit Quench Basin
    {
      const wg = new T.Group();
      blk(wg, 0, 0, 74, 10, 0, 96, "#3b4252");
      blk(wg, 0, 1, 66, 8, 4, 88, "#222736");
      const glassMap = tx(img.forge_glass_new ? "forge_glass_new" : "hall_glass");
      const pane = new T.Mesh(new T.PlaneGeometry(60, 86), new T.MeshBasicMaterial({ map: glassMap, alphaTest: 0.45 }));
      pane.position.set(0, 48, 5.5);
      wg.add(pane);
      wg.position.set(552, 14, 28);
      g.add(wg);

      // Soft gradient cyan-moonlight / sunlight shaft streaming naturally from the north exterior window
      const [cbC, cbCtx] = sheet(64, 128);
      const cbGr = cbCtx.createLinearGradient(0, 0, 0, 128);
      cbGr.addColorStop(0, "rgba(130, 240, 255, 0.42)");
      cbGr.addColorStop(0.55, "rgba(110, 210, 255, 0.16)");
      cbGr.addColorStop(1, "rgba(110, 210, 255, 0)");
      cbCtx.fillStyle = cbGr;
      cbCtx.fillRect(6, 0, 52, 128);
      const cbTex = new T.CanvasTexture(cbC); cbTex.colorSpace = T.SRGBColorSpace;
      const beamMat = new T.MeshBasicMaterial({ map: cbTex, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const beam = new T.Mesh(new T.PlaneGeometry(72, 168), beamMat);
      beam.position.set(546, 46, 102);
      beam.rotation.x = -0.94;
      beam.renderOrder = 4;
      beam.userData._dyn = true;
      g.add(beam);

      // Glowing Purple Amethyst Crystal Cluster (476, 124)
      const am = new T.Group();
      putMesh(am, octGeo, getMat("#c982ff", { emissive: "#9b4dff", ei: 0.9 }), 0, 14, 0, 9, 18, 9, false, false);
      const c2 = putMesh(am, octGeo, getMat("#e0aaff", { emissive: "#b366ff", ei: 0.85 }), -10, 9, 4, 6, 12, 6, false, false); c2.rotation.z = 0.45;
      const c3 = putMesh(am, octGeo, getMat("#a864ff", { emissive: "#7c3aed", ei: 0.85 }), 10, 10, -2, 6, 13, 6, false, false); c3.rotation.z = -0.4;
      const amHalo = glowSprite("#c982ff", 44); amHalo.position.set(0, 16, 0); amHalo.material.opacity = 0.42; am.add(amHalo);
      am.position.set(476, 0, 124);
      g.add(am);
      addContact(g, 476, 124, 18, 14, 0.45);

      // Carved Stone Starlit Quench Basin (490, 194) with open 4-sided rim & visible sparkling blue water!
      const qb = new T.Group();
      blk(qb, 0, 0, 56, 44, 0, 18, "#4b5263");
      // 4-sided raised stone rim so the glowing blue water inside is clearly visible!
      blk(qb, 0, -20, 60, 6, 18, 8, "#6a7387");
      blk(qb, 0, 20, 60, 6, 18, 8, "#6a7387");
      blk(qb, -27, 0, 6, 36, 18, 8, "#6a7387");
      blk(qb, 27, 0, 6, 36, 18, 8, "#6a7387");
      // Sparkling starlit magical blue water surface
      blk(qb, 0, 0, 48, 34, 21, 2.5, "#3b7ec2", { emissive: "#2868b8", ei: 0.72 });
      for (const [sx, sz] of [[-14, -8], [10, -6], [0, 4], [-8, 10], [15, 8], [-2, -10]]) {
        blk(qb, sx, sz, 3, 3, 23.8, 1, "#fff8cc", { basic: true });
      }
      qb.position.set(490, 0, 194);
      g.add(qb);
      addContact(g, 490, 194, 34, 26, 0.55);
    }

    // 3 Silver-Plumed Royal Knight Armor Stands (2 West Wall + 1 East Wall)
    function buildKnightArmor(x, z, rotY) {
      const ag = new T.Group();
      blk(ag, 0, 0, 24, 24, 0, 6, "#464c5c");
      for (const s of [-5, 5]) putMesh(ag, cyl8, getMat("#a8b4c2"), s, 17, 0, 3.5, 20, 3.5);
      blk(ag, 0, 0, 18, 12, 26, 18, "#bcc8d4");
      blk(ag, 0, 6.2, 10, 2, 30, 10, "#e3b859");
      blk(ag, 0, -6.5, 16, 3, 12, 30, "#851c33");
      putMesh(ag, ico1, getMat("#c4cfd9"), 0, 51, 0, 6.5, 7.5, 6.5);
      blk(ag, 0, 0, 3, 12, 56, 9, "#c92442"); // crimson helmet plume
      ag.position.set(x, 0, z);
      ag.rotation.y = rotY;
      g.add(ag);
      addContact(g, x, z, 16, 14, 0.5);
    }
    buildKnightArmor(54, 224, Math.PI / 2);
    buildKnightArmor(54, 452, Math.PI / 2);
    buildKnightArmor(588, 206, -Math.PI / 2);

    // Enchanted Runic Greatsword Pedestal (SW corner 112, 355) — replacing ugly brown cube!
    {
      const mg = new T.Group();
      putMesh(mg, cyl8, getMat("#363c4d"), 0, 6, 0, 32, 12, 32);
      putMesh(mg, cyl8, getMat("#c99b49"), 0, 13, 0, 34, 2.5, 34);
      putMesh(mg, cyl8, getMat("#464e63"), 0, 18, 0, 20, 10, 20);
      // Floating, slowly rotating Enchanted Rune Greatsword!
      const sw = new T.Group();
      blk(sw, 0, 0, 5, 2, 10, 32, "#9ceeff", { emissive: "#38c6ff", ei: 0.9 });
      blk(sw, 0, 0, 16, 3, 10, 3, "#e3b859");
      blk(sw, 0, 0, 3, 3, 2, 8, "#5a3824");
      sw.position.set(0, 26, 0);
      markDynamic(sw);
      mg.add(sw);
      const swHalo = glowSprite("#6be8ff", 44); swHalo.position.set(0, 42, 0); swHalo.material.opacity = 0.42; mg.add(swHalo);
      mg.position.set(112, 0, 355);
      g.add(mg);
      addContact(g, 112, 355, 36, 36, 0.52);
      animated.push(t => {
        sw.position.y = 26 + Math.sin(t * 2.4) * 4;
        sw.rotation.y = t * 1.1;
        swHalo.position.y = sw.position.y + 16;
      });
    }

    // Southwest Wooden Grimoire, Purple Potion & Melting Candles Table (185, 480)
    {
      const wb = new T.Group();
      blk(wb, 0, 0, 106, 40, 22, 5, "#5c3924");
      for (const sx of [-46, 46]) for (const sz of [-15, 15]) blk(wb, sx, sz, 6, 6, 0, 22, "#3d2416");
      // Open Firefly Grimoire book
      blk(wb, -18, 0, 36, 24, 27, 2.5, "#f2e6c9");
      blk(wb, -18, 0, 2, 24, 28, 2, "#8c6b48");
      blk(wb, -27, 0, 6, 6, 29.5, 1, "#ffbf47", { basic: true });
      blk(wb, -9, 0, 6, 6, 29.5, 1, "#ffbf47", { basic: true });
      // Glowing purple alchemy flask
      putMesh(wb, cyl12, getMat("#b86bff", { emissive: "#9333ea", ei: 0.9 }), 18, 32, -2, 6, 10, 6, false, false);
      putMesh(wb, cyl8, getMat("#e8d6b5"), 18, 38, -2, 3, 4, 3, false, false);
      // 2 cream melting candles with warm flames
      putMesh(wb, cyl8, getMat("#f5ead0"), 36, 33, -6, 3.5, 12, 3.5);
      addFlame(wb, 36, 41, -6, 0.45, "#ffc255", "#fff7cc", 20);
      putMesh(wb, cyl8, getMat("#f5ead0"), 32, 31, 8, 3.5, 8, 3.5);
      addFlame(wb, 32, 37, 8, 0.38, "#ffc255", "#fff7cc", 16);
      wb.position.set(185, 0, 480);
      g.add(wb);
      addContact(g, 185, 480, 56, 24, 0.5);
    }

    // Southeast Glowing Alchemy Potion Shelf (472, 482) & Magical Crystal Staff Rack (576, 434)
    {
      const al = new T.Group();
      blk(al, 0, 0, 114, 32, 22, 5, "#5c3924");
      blk(al, 0, 0, 110, 28, 8, 3, "#472b1a");
      for (const sx of [-52, 52]) for (const sz of [-12, 12]) blk(al, sx, sz, 6, 6, 0, 24, "#3d2416");
      // Warm brass lantern on left of shelf
      blk(al, -38, 0, 12, 12, 27, 14, "#ffcf6e", { emissive: "#ffae42", ei: 0.85 });
      blk(al, -38, 0, 15, 15, 41, 3, "#3b302a");
      addFlame(al, -38, 35, 0, 0.52, "#ffba55", "#fff3b8", 28);
      // 3 Vibrant Glowing Potion Flasks: Golden-Yellow, Electric Cyan, Neon Magenta!
      for (const [pxp, col, em] of [[-12, "#ffe066", "#ffb822"], [14, "#5ce8ff", "#1cb8ff"], [38, "#ff66cc", "#ff2299"]]) {
        putMesh(al, cyl12, getMat(col, { emissive: em, ei: 0.95 }), pxp, 33, 0, 7.5, 12, 7.5, false, false);
        putMesh(al, cyl8, getMat("#e8d6b5"), pxp, 41, 0, 3.5, 4, 3.5, false, false);
        const h = glowSprite(col, 30); h.position.set(pxp, 34, 0); h.material.opacity = 0.42; al.add(h);
      }
      al.position.set(472, 0, 482);
      g.add(al);
      addContact(g, 472, 482, 60, 20, 0.5);

      // East Corner Staff & Elixir Stand (576, 434)
      const st = new T.Group();
      blk(st, 0, 0, 34, 88, 22, 5, "#5c3924");
      for (const sz of [-38, 38]) blk(st, 0, sz, 30, 6, 0, 22, "#3d2416");
      // Glowing Gold & Emerald elixirs
      putMesh(st, cyl12, getMat("#ffe066", { emissive: "#ffb822", ei: 0.95 }), -2, 34, -26, 7, 13, 7, false, false);
      putMesh(st, cyl12, getMat("#5cff9d", { emissive: "#22d466", ei: 0.95 }), -2, 33, -6, 6.5, 11, 6.5, false, false);
      // 2 Tall Magical Wooden Staves topped with glowing emerald crystals
      for (const [sz, tilt] of [[14, 0.12], [28, -0.08]]) {
        const staff = new T.Group();
        putMesh(staff, cyl8, getMat("#634128"), 0, 28, 0, 2.2, 54, 2.2);
        putMesh(staff, octGeo, getMat("#6effa8", { emissive: "#22e673", ei: 0.95 }), 0, 58, 0, 5.5, 8, 5.5, false, false);
        staff.position.set(2, 0, sz); staff.rotation.x = tilt;
        st.add(staff);
      }
      st.position.set(576, 0, 434);
      g.add(st);
      addContact(g, 576, 434, 22, 46, 0.5);
    }

    // Controlled Welding Sparks & Steam Puffs in Workshop!
    const sparkPool = [];
    for (let i = 0; i < 12; i++) {
      const sp = putMesh(g, octGeo, getMat("#ffe27a", { basic: true }), 112, -50, 355, 2, 2, 2, false, false);
      sp.userData._dyn = true;
      sparkPool.push({ m: sp, phase: i / 12, a: (i * 2.399), spd: 22 + (i % 4) * 9 });
    }
    const steamPool = [];
    for (let i = 0; i < 8; i++) {
      const st = glowSprite("#dfe8f0", 26); st.material.opacity = 0; g.add(st);
      steamPool.push({ s: st, phase: i / 8, x0: i < 4 ? 200 : 95, z0: i < 4 ? 162 : 42, y0: i < 4 ? 90 : 62 });
    }
    animated.push(t => {
      const welding = Math.sin(t * 1.3) > -0.2;
      for (const p of sparkPool) {
        const k = (t * 1.9 + p.phase) % 1;
        if (!welding) { p.m.visible = false; continue; }
        p.m.visible = true;
        p.m.position.set(112 + Math.cos(p.a) * k * p.spd, 26 + k * 24 - k * k * 34, 355 + Math.sin(p.a) * k * p.spd);
        p.m.scale.setScalar(Math.max(0.2, 2.2 * (1 - k)));
      }
      for (const st of steamPool) {
        const k = (t * 0.45 + st.phase) % 1;
        st.s.position.set(st.x0 + Math.sin(t * 1.5 + st.phase * 6) * 8, st.y0 + k * 46, st.z0);
        const sc = 18 + k * 28;
        st.s.scale.set(sc, sc, 1);
        st.s.material.opacity = Math.sin(k * Math.PI) * 0.16;
      }
    });
  }

  // ============================================================================
  // 7. RITUAL CHAMBER & GOTHIC BALCONY PORTAL (PHASE 5)
  // ============================================================================
  {
    // Ritual Chamber: Central Gothic Moonlit Window, Torches, Banners, Columns, Chests, Crystals & Purple Rune Dais!
    {
      // Central Gothic Moonlit Window on North Wall (1570, 28)
      const mw = new T.Group();
      blk(mw, 0, 0, 76, 10, 0, 96, "#3b4252");
      blk(mw, 0, 1, 68, 8, 4, 88, "#1c2233");
      const mTex = tx(img.moon_window_new ? "moon_window_new" : "hall_glass");
      const pane = new T.Mesh(new T.PlaneGeometry(62, 86), new T.MeshBasicMaterial({ map: mTex, alphaTest: 0.45 }));
      pane.position.set(0, 48, 5.5); mw.add(pane);
      mw.position.set(1570, 14, 28); g.add(mw);

      // 2 Warm Wall Torches flanking the Moonlit Window + West/East Wall Torches
      for (const [txp, tzp, ry] of [[1495, 30, 0], [1645, 30, 0], [1310, 165, Math.PI / 2], [1888, 225, -Math.PI / 2]]) {
        const tg = new T.Group();
        blk(tg, 0, 0, 8, 6, 36, 14, "#3b3430");
        putMesh(tg, cyl8, getMat("#c99b49"), 0, 50, 6, 5, 4, 5);
        addFlame(tg, 0, 56, 6, 0.95, "#ffa442", "#fff2b5", 36);
        tg.position.set(txp, 0, tzp); tg.rotation.y = ry; g.add(tg);
      }
      // Royal Crimson-Gold Crown Banners on North & East Walls
      for (const [bx, bz, ry] of [[1425, 31, 0], [1715, 31, 0], [1886, 215, -Math.PI / 2]]) {
        const bg = new T.Group();
        blk(bg, 0, 0, 36, 6, 54, 4, "#d4a652");
        const cloth = new T.Mesh(
          new T.PlaneGeometry(36, 54),
          new T.MeshLambertMaterial({ map: tx(img.hall_banner_new ? "hall_banner_new" : "hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
        );
        cloth.position.set(0, 27, 2); cloth.userData._dyn = true; bg.add(cloth);
        bg.position.set(bx, 18, bz); bg.rotation.y = ry; g.add(bg);
        animated.push(t => { cloth.rotation.x = Math.sin(t * 1.4 + bx * 0.03) * 0.03; });
      }
      // 2 Carved Stone Gothic Columns in NE & SE corners
      for (const cz of [106, 412]) {
        const col = new T.Group();
        blk(col, 0, 0, 26, 26, 0, 8, "#3e4659");
        putMesh(col, cyl8, getMat("#525c73"), 0, 48, 0, 9, 76, 9);
        blk(col, 0, 0, 28, 28, 84, 6, "#3e4659");
        col.position.set(1856, 0, cz); g.add(col);
        addContact(g, 1856, cz, 18, 16, 0.5);
      }
      // 4 Gold-Banded Treasure Chests in NW & NE corners
      for (const [cx, cz, ry] of [[1398, 108, 0], [1338, 168, Math.PI / 2], [1792, 108, 0], [1854, 178, -Math.PI / 2]]) {
        const ch = new T.Group();
        blk(ch, 0, 0, 34, 22, 0, 18, "#6b3e22");
        blk(ch, 0, 0, 36, 24, 16, 6, "#7d4928");
        for (const bx of [-12, 12]) blk(ch, bx, 0, 4, 25, 0, 23, "#d9ad52");
        blk(ch, 0, 12, 8, 3, 12, 7, "#f0ce7d");
        ch.position.set(cx, 0, cz); ch.rotation.y = ry; g.add(ch);
        addContact(g, cx, cz, 20, 14, 0.5);
      }
      // 4 Corner Crystal Clusters (Cyan in NW & SW, Purple Amethyst in SE)
      for (const [cx, cz, mc, ec] of [[1345, 118, "#5cf2ff", "#1cc8ff"], [1336, 470, "#5cf2ff", "#1cc8ff"], [1856, 472, "#c47aff", "#9333ea"], [1804, 488, "#a855f7", "#7c3aed"]]) {
        const cr = new T.Group();
        putMesh(cr, octGeo, getMat(mc, { emissive: ec, ei: 0.9 }), 0, 16, 0, 9, 20, 9, false, false);
        const s1 = putMesh(cr, octGeo, getMat(mc, { emissive: ec, ei: 0.85 }), -10, 10, 4, 6, 13, 6, false, false); s1.rotation.z = 0.45;
        const s2 = putMesh(cr, octGeo, getMat(mc, { emissive: ec, ei: 0.85 }), 10, 11, -3, 6, 14, 6, false, false); s2.rotation.z = -0.38;
        const h = glowSprite(mc, 42); h.position.set(0, 18, 0); h.material.opacity = 0.4; cr.add(h);
        cr.position.set(cx, 0, cz); g.add(cr);
        addContact(g, cx, cz, 18, 14, 0.45);
      }
    }

    // Stepped Octagonal Obsidian Sanctuary Dais around (1570, 295) with Vivid Purple Rune Labyrinth
    putMesh(g, cyl8, getMat("#1c172b"), 1570, 3, 295, 122, 6, 122);
    putMesh(g, cyl8, getMat("#2a2042"), 1570, 6.5, 295, 114, 2, 114);
    if (img.p_runecircle) {
      const rune = new T.Mesh(
        new T.PlaneGeometry(188, 188),
        new T.MeshBasicMaterial({ map: tx("p_runecircle"), color: "#c066ff", transparent: true, opacity: 0.88, depthWrite: false, blending: T.AdditiveBlending })
      );
      rune.rotation.x = -Math.PI / 2; rune.position.set(1570, 8.2, 295); g.add(rune);
      animated.push(t => { rune.rotation.z = t * 0.16; rune.material.opacity = 0.72 + 0.18 * Math.sin(t * 2.2); });
    }
    addLight(1570, 74, 295, "#b866ff", 195, 420, 0, 0.06, "castle");
    // 4 Gold-Rimmed Lavender Incense Pedestal Bowls around the Dais
    for (const [bx, bz] of [[1462, 195], [1678, 195], [1462, 415], [1678, 415]]) {
      putMesh(g, cyl12, getMat("#3e3552"), bx, 12, bz, 13, 24, 13);
      putMesh(g, cyl12, getMat("#d9ad52"), bx, 25, bz, 16, 4, 16);
      putMesh(g, cyl12, getMat("#a988e8", { emissive: "#8a5cf5", ei: 0.75 }), bx, 27, bz, 12, 2, 12);
      const bh = glowSprite("#c99eff", 30); bh.position.set(bx, 31, bz); bh.material.opacity = 0.36; g.add(bh);
    }
    // 10 colorful fluttering fireflies (gold, emerald-cyan, violet) drifting over the Ritual Dais
    {
      const rMotes = [];
      for (let i = 0; i < 10; i++) {
        const col = ["#ffe875", "#66f2ff", "#e085ff"][i % 3];
        const m = putMesh(g, octGeo, getMat(col, { basic: true }), 1570, 32, 295, 2.4, 2.4, 2.4, false, false);
        m.userData._dyn = true;
        rMotes.push({ m, a: i * 0.63, r: 34 + (i % 4) * 20, ph: i / 10 });
      }
      animated.push(t => {
        for (const s of rMotes) {
          const ang = t * 0.75 + s.a;
          s.m.position.set(1570 + Math.cos(ang) * s.r, 18 + ((t * 15 + s.ph * 56) % 56), 295 + Math.sin(ang) * s.r);
          s.m.scale.setScalar(1 + 0.4 * Math.sin(t * 6 + s.a));
        }
      });
    }

    // Dungeon Portal Room: North Banners, Torches, NE Gothic Column, Hanging Lanterns, Crystals & Treasure Chests!
    for (const bx of [1500, 1620]) {
      const bg = new T.Group();
      blk(bg, 0, 0, 38, 6, 56, 4, "#d4a652");
      const cloth = new T.Mesh(
        new T.PlaneGeometry(38, 56),
        new T.MeshLambertMaterial({ map: tx(img.hall_banner_new ? "hall_banner_new" : "hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
      );
      cloth.position.set(0, 28, 2);
      cloth.userData._dyn = true;
      bg.add(cloth);
      bg.position.set(bx, 20, 552);
      g.add(bg);
      animated.push(t => { cloth.rotation.x = Math.sin(t * 1.4 + bx * 0.03) * 0.03; });
    }
    for (const txp of [1432, 1688]) {
      const tg = new T.Group();
      blk(tg, 0, 0, 8, 6, 36, 14, "#3b3430");
      putMesh(tg, cyl8, getMat("#c99b49"), 0, 50, 6, 5, 4, 5);
      addFlame(tg, 0, 56, 6, 0.95, "#ffa442", "#fff2b5", 36);
      tg.position.set(txp, 0, 552);
      g.add(tg);
    }
    // NE Carved Stone Gothic Column with Gold Capital & Base (1856, 588)
    {
      const col = new T.Group();
      blk(col, 0, 0, 30, 30, 0, 8, "#3e4659");
      blk(col, 0, 0, 26, 26, 8, 4, "#d4a652");
      putMesh(col, cyl8, getMat("#525c73"), 0, 50, 0, 10, 76, 10);
      blk(col, 0, 0, 28, 28, 86, 4, "#d4a652");
      blk(col, 0, 0, 32, 32, 90, 6, "#3e4659");
      col.position.set(1856, 0, 588);
      g.add(col);
      addContact(g, 1856, 588, 22, 20, 0.52);
    }
    // West & East Warm Hanging Brass Lanterns
    for (const [lx, lz] of [[1318, 695], [1318, 860], [1852, 742]]) {
      const lg = new T.Group();
      blk(lg, 0, 0, 12, 12, 26, 14, "#ffcf72", { emissive: "#ffae42", ei: 0.9 });
      blk(lg, 0, 0, 15, 15, 40, 3, "#362b26");
      blk(lg, 0, 0, 14, 14, 24, 3, "#c99b49");
      addFlame(lg, 0, 33, 0, 0.55, "#ffba55", "#fff3b8", 32);
      lg.position.set(lx, 0, lz);
      g.add(lg);
      addLight(lx, 38, lz, "#ffc46e", 115, 280, 0, 0.08, "castle");
    }
    // 3 Gold-Banded Treasure Chests along East Wall & SE Corner
    for (const [cx, cz, ry] of [[1858, 680, -Math.PI / 2], [1858, 935, -Math.PI / 2], [1788, 1030, 0]]) {
      const ch = new T.Group();
      blk(ch, 0, 0, 34, 22, 0, 18, "#6b3e22");
      blk(ch, 0, 0, 36, 24, 16, 6, "#7d4928");
      for (const bx of [-12, 12]) blk(ch, bx, 0, 4, 25, 0, 23, "#d9ad52");
      blk(ch, 0, 12, 8, 3, 12, 7, "#f0ce7d");
      ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      g.add(ch);
      addContact(g, cx, cz, 20, 14, 0.5);
    }
    // Corner Glowing Cyan & Purple Crystal Clusters + Firefly Glass Jar beside Tea Rug
    function buildCornerCrystal(x, z, mainCol, emCol, subCol) {
      const cr = new T.Group();
      putMesh(cr, octGeo, getMat(mainCol, { emissive: emCol, ei: 0.9 }), 0, 16, 0, 9, 20, 9, false, false);
      const s1 = putMesh(cr, octGeo, getMat(subCol || mainCol, { emissive: emCol, ei: 0.85 }), -10, 10, 4, 6, 13, 6, false, false); s1.rotation.z = 0.45;
      const s2 = putMesh(cr, octGeo, getMat(mainCol, { emissive: emCol, ei: 0.85 }), 10, 11, -3, 6, 14, 6, false, false); s2.rotation.z = -0.38;
      const h = glowSprite(mainCol, 42); h.position.set(0, 18, 0); h.material.opacity = 0.4; cr.add(h);
      cr.position.set(x, 0, z); g.add(cr);
      addContact(g, x, z, 18, 14, 0.45);
    }
    buildCornerCrystal(1352, 628, "#5cf2ff", "#1cc8ff", "#c47aff");
    buildCornerCrystal(1326, 1025, "#5cf2ff", "#1cc8ff", "#72f5e6");
    buildCornerCrystal(1858, 1022, "#c47aff", "#9333ea", "#e0aaff");
    // Glowing Firefly Glass Jar (1334, 960)
    putMesh(g, cyl12, getMat("#85e6ff", { emissive: "#48b8ff", ei: 0.75 }), 1334, 10, 960, 7, 14, 7, false, false);
    putMesh(g, cyl8, getMat("#c99b49"), 1334, 18, 960, 4, 3, 4);
    const jarHalo = glowSprite("#ffe885", 28); jarHalo.position.set(1334, 12, 960); jarHalo.material.opacity = 0.5; g.add(jarHalo);

    // Gothic Stone Balustrade along south edge of balcony (z=1062)
    for (let x = 1350; x <= 1850; x += 44) {
      putMesh(g, cyl8, getMat("#5a6472"), x, 14, 1064, 4.5, 24, 4.5);
    }
    blk(g, 1600, 1064, 530, 12, 26, 6, "#788290");
    blk(g, 1600, 1064, 530, 14, 0, 5, "#464f5c");

    // Cozy Blood-Rose Tea Table with Rich Crimson Velvet Cloth & Gold Trim at (1400, 995)
    putMesh(g, cyl12, getMat("#4a2d24"), 1400, 12, 995, 16, 24, 16);
    putMesh(g, cyl12, getMat("#a31932"), 1400, 24.5, 995, 20, 4, 20);
    putMesh(g, cyl12, getMat("#e3bd68"), 1400, 22.5, 995, 20.5, 2, 20.5);
  }

  // ============================================================================
  // 8. INTERACTIVE STATIONS (ALIGNED EXACTLY WITH HUB.props & HUB.interact)
  // ============================================================================
  for (const { kind, x, y: z } of HUB.props) {
    if (kind === "anvil") {
      const ag = new T.Group();
      blk(ag, 0, 0, 48, 30, 0, 14, "#4d3220");       // heavy oak stump
      blk(ag, 0, 0, 50, 32, 4, 3, "#2f343d");        // iron stump band
      blk(ag, 0, 0, 34, 18, 14, 8, "#3e4552");       // anvil waist
      blk(ag, 0, 0, 56, 22, 22, 10, "#5c6575");      // anvil face
      putMesh(ag, cyl8, getMat("#5c6575"), 34, 27, 0, 4, 16, 8).rotation.z = Math.PI / 2; // horn
      // Glowing Golden Brass Lantern perched right on top of the Anvil (matching reference!)
      blk(ag, 0, 0, 14, 14, 32, 3, "#c99b49");
      blk(ag, 0, 0, 11, 11, 35, 13, "#ffe285", { emissive: "#ffb838", ei: 0.95 });
      blk(ag, 0, 0, 15, 15, 48, 3, "#362b26");
      blk(ag, 0, 0, 9, 9, 51, 3, "#c99b49");
      addFlame(ag, 0, 42, 0, 0.65, "#ffc955", "#fffbe0", 38);
      // Gleaming Forged Silver Battle-Axe resting across the left horn
      blk(ag, -26, 2, 18, 3, 30, 3, "#6b472d");
      blk(ag, -36, 2, 14, 14, 29, 4, "#cdd6e3");
      ag.position.set(x, 0, z);
      g.add(ag);
      addContact(g, x, z, 34, 22, 0.58);
      // Floating golden fireflies orbiting gently above the rune circle
      const anvilSparks = [];
      for (let i = 0; i < 10; i++) {
        const sp = putMesh(g, octGeo, getMat("#ffe885", { basic: true }), x, 35, z, 2.2, 2.2, 2.2, false, false);
        sp.userData._dyn = true;
        anvilSparks.push({ m: sp, ph: i / 10, a: i * 2.399, r: 24 + (i % 4) * 14 });
      }
      animated.push(t => {
        for (const s of anvilSparks) {
          const ang = t * 0.7 + s.a;
          s.m.position.set(x + Math.cos(ang) * s.r, 18 + ((t * 14 + s.ph * 48) % 48), z + Math.sin(ang) * s.r);
          s.m.scale.setScalar(1.1 + 0.5 * Math.sin(t * 5 + s.a));
        }
      });
    } else if (kind === "upgrade") {
      // Levitating Arcane Upgrade Crystal on Carved Pedestal
      const ug = new T.Group();
      putMesh(ug, cyl8, getMat("#463a5c"), 0, 16, 0, 22, 32, 22);
      putMesh(ug, cyl8, getMat("#9d82cc"), 0, 33, 0, 26, 4, 26);
      const crystal = putMesh(ug, octGeo, getMat("#c59cff", { emissive: "#8a52ff", ei: 0.75 }), 0, 60, 0, 16, 24, 16, true, false);
      crystal.userData._dyn = true;
      const orbitG = new T.Group(); orbitG.position.y = 60; ug.add(orbitG);
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3;
        putMesh(orbitG, octGeo, getMat("#85f0e8", { emissive: "#48d8cc", ei: 0.7 }), Math.cos(a) * 28, 0, Math.sin(a) * 28, 4.5, 8, 4.5, false, false);
      }
      markDynamic(orbitG);
      ug.position.set(x, 6, z);
      g.add(ug);
      addLight(x, 68, z, "#b88aff", 115, 360, 56, 0.08, "castle");
      animated.push(t => {
        crystal.position.y = 60 + Math.sin(t * 2) * 4;
        crystal.rotation.y = t * 0.9;
        orbitG.rotation.y = -t * 1.4;
      });
    } else if (kind === "book") {
      // Carved Oak Library Lectern with Radiant Golden Open Grimoire & Fluttering Magic Butterflies/Fireflies!
      const lg = new T.Group();
      blk(lg, 0, 0, 34, 28, 0, 6, "#3d2415");
      blk(lg, 0, 0, 18, 18, 6, 27, "#54341e");
      const desk = blk(lg, 0, 0, 62, 42, 33, 5, "#6b4226"); desk.rotation.x = 0.2;
      if (img.libraryFolio) {
        const map=tx("libraryFolio");map.repeat.set(1/3,1);
        const book=new T.Mesh(new T.PlaneGeometry(43,31),new T.MeshLambertMaterial({map,alphaTest:.45}));
        book.name="library-desk-folio"; book.rotation.x=.2-Math.PI/2;
        book.position.set(0,38.28,.55);book.receiveShadow=true;lg.add(book);
        const npc=hubState.npcs.find(n=>n.kind==="librarian");
        let readingTime=0,lastTime;
        animated.push(t=>{
          const reading=!npc.talking && npc.act==="tend" && Math.hypot(npc.x-x,npc.y-z)<85;
          if(reading && lastTime!==undefined)readingTime+=Math.max(0,Math.min(.1,t-lastTime));
          lastTime=t;
          const beat=reading?readingTime%4.8:0;
          map.offset.x=beat>3.85 && beat<4.65 ? (beat>4.08 && beat<4.42 ? 2/3 : 1/3) : 0;
        });
      } else {
        for(const side of [-1,1]){
          const page=blk(lg,side*13,0,24,30,38,2.8,"#fff8d6");
          page.rotation.set(.2,0,-side*.08);
        }
      }
      lg.position.set(x, 0, z);
      g.add(lg);
      addContact(g, x, z, 36, 26, 0.54);
      addLight(x, 62, z, "#ffe094", 165, 340, 0, 0.05, "castle");
      // 6 fluttering golden & cyan arcane fireflies rising off the glowing open Grimoire!
      const motes = [];
      for (let i = 0; i < 6; i++) {
        const col = i % 2 === 0 ? "#ffe875" : "#66f2ff";
        const m = putMesh(g, octGeo, getMat(col, { basic: true }), x, 46, z, 2.4, 2.4, 2.4, false, false);
        m.userData._dyn = true;
        motes.push({ m, a: i * 1.05, r: 16 + (i % 3) * 14, ph: i / 6 });
      }
      animated.push(t => {
        for (const s of motes) {
          const ang = t * 0.95 + s.a;
          s.m.position.set(x + Math.cos(ang) * s.r, 42 + ((t * 14 + s.ph * 36) % 36), z + Math.sin(ang) * s.r);
          s.m.scale.setScalar(1 + 0.4 * Math.sin(t * 7 + s.a));
        }
      });
    } else if (kind === "chest") {
      // Ornate Royal Gold-Trimmed Treasure Chest on Crimson Mat
      const cg = new T.Group();
      blk(cg, 0, 0, 50, 34, 0, 20, "#6e3d24");
      blk(cg, 0, 0, 52, 36, 18, 4, "#cfa652");
      putMesh(cg, cyl12, getMat("#7e482b"), 0, 22, 0, 17, 50, 17).rotation.z = Math.PI / 2;
      for (const sx of [-18, 0, 18]) blk(cg, sx, 0, 4, 37, 2, 34, "#cfa652");
      blk(cg, 0, 18, 10, 4, 15, 10, "#ebd07e");
      cg.position.set(x, 0, z);
      g.add(cg);
      addContact(g, x, z, 32, 22, 0.52);
    } else if (kind === "portal") {
      // Grand Circular Gold-Trimmed Galaxy Dungeon Portal (matching reference!)
      const pg = new T.Group();
      // Stepped circular obsidian & antique-gold dais platform
      putMesh(pg, cyl16, getMat("#2a3245"), 0, 4, 0, 76, 8, 76);
      putMesh(pg, cyl16, getMat("#c99b49"), 0, 8.5, 0, 74, 2, 74);
      putMesh(pg, cyl16, getMat("#364059"), 0, 10.5, 0, 66, 2.5, 66);
      // Heavy circular stone & gold portal arch ring inlaid with glowing rune gems
      const arch = new T.Mesh(new T.TorusGeometry(54, 10, 8, 28), getMat("#3e4861"));
      arch.position.set(0, 58, 0); arch.castShadow = true; pg.add(arch);
      const goldTrim = new T.Mesh(new T.TorusGeometry(54, 3, 6, 28), getMat("#d9ad52"));
      goldTrim.position.set(0, 58, 8); pg.add(goldTrim);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const gemCol = i % 2 === 0 ? "#66f2ff" : "#ffe066";
        putMesh(pg, octGeo, getMat(gemCol, { emissive: gemCol, ei: 0.9 }), Math.cos(a) * 54, 58 + Math.sin(a) * 54, 9.5, 4.5, 4.5, 4.5, false, false);
      }
      // Swirling Violet-Magenta Galaxy Vortex inside the portal!
      const vortexTex = img.portal_vortex_new ? texOf(img.portal_vortex_new, 1, 1, false) : null;
      const vortexMat = vortexTex
        ? new T.MeshBasicMaterial({ map: vortexTex, transparent: true, side: T.DoubleSide })
        : getMat("#9c38e8", { basic: true });
      const vortex = new T.Mesh(new T.CircleGeometry(47, 32), vortexMat);
      vortex.position.set(0, 58, 1.5);
      vortex.userData._dyn = true;
      pg.add(vortex);
      const pHalo = glowSprite("#c866ff", 110); pHalo.position.set(0, 58, 6); pHalo.material.opacity = 0.45; pg.add(pHalo);
      pg.position.set(x, 0, z);
      g.add(pg);
      addLight(x, 62, z + 26, "#b866ff", 185, 420, 0, 0.08, "castle");
      // 10 colorful fluttering fireflies / arcane butterflies (gold, magenta, cyan) drifting around portal
      const pMotes = [];
      for (let i = 0; i < 10; i++) {
        const col = ["#ffe875", "#ff66cc", "#66f2ff"][i % 3];
        const m = putMesh(g, octGeo, getMat(col, { basic: true }), x, 48, z, 2.5, 2.5, 2.5, false, false);
        m.userData._dyn = true;
        pMotes.push({ m, a: i * 0.63, r: 36 + (i % 4) * 16, ph: i / 10 });
      }
      animated.push(t => {
        vortex.rotation.z = -t * 1.4;
        pHalo.material.opacity = 0.38 + 0.1 * Math.sin(t * 3.2);
        for (const s of pMotes) {
          const ang = t * 0.8 + s.a;
          s.m.position.set(x + Math.cos(ang) * s.r, 24 + ((t * 16 + s.ph * 72) % 72), z + Math.sin(ang) * s.r * 0.65);
          s.m.scale.setScalar(1 + 0.4 * Math.sin(t * 6 + s.a));
        }
      });
    } else if (kind === "herb") {
      // Cozy Timber-Edged Herb Greenhouse Planter with Wooden Trellis & Lush Herbs
      const hg = new T.Group();
      blk(hg, 0, 0, 184, 86, 0, 9, "#6a472c");
      blk(hg, 0, 0, 172, 74, 6, 4, "#4b3423");
      // Wooden trellis arch at north side of bed
      for (const sx of [-78, 0, 78]) blk(hg, sx, -38, 6, 6, 8, 52, "#785234");
      blk(hg, 0, -38, 166, 5, 56, 5, "#785234");
      blk(hg, 0, -38, 166, 3, 38, 3, "#785234");
      // Lush green herb clumps inside planter
      const leafMat = new T.MeshLambertMaterial({ map: TX.foliageHedge });
      for (let i = 0; i < 18; i++) {
        const hx = -70 + (i % 6) * 28, hz = -20 + Math.floor(i / 6) * 20;
        putMesh(hg, ico0, leafMat, hx, 12, hz, 7.5, 6, 7.5, false, true);
        if (i % 3 === 0) putMesh(hg, ico0, getMat(["#b0f2a0", "#e6c2f0", "#f7e088"][i % 3]), hx, 17, hz, 3, 3, 3, false, false);
      }
      hg.position.set(x, 0, z);
      g.add(hg);
    } else if (kind === "pet") {
      // Charming Timber-Framed Shingled Pet Pavilion (roof fades smoothly on occlusion!)
      const pg = new T.Group();
      // Stone floor plinth + timber posts
      blk(pg, 0, 0, 140, 94, 0, 4, "#8a857a");
      for (const sx of [-62, 62]) for (const sz of [-38, 38]) blk(pg, sx, sz, 10, 10, 4, 50, "#634128");
      blk(pg, 0, -38, 126, 8, 4, 48, "#744e31"); // back timber wall
      // Cozy pet hay bed & wooden food bowl inside
      putMesh(pg, cyl12, getMat("#c9a85c"), -24, 6, -12, 22, 4, 16);
      putMesh(pg, cyl12, getMat("#a34e38"), 28, 7, 10, 9, 5, 9);
      // Shingled gable roof (registered as occluder!)
      const roofG = new T.Group();
      const shMat = new T.MeshLambertMaterial({ map: TX.shingles });
      for (const s of [-1, 1]) {
        const slope = new T.Mesh(new T.BoxGeometry(82, 8, 108), shMat);
        slope.position.set(s * 36, 62, 0);
        slope.rotation.z = -s * 0.26;
        slope.castShadow = slope.receiveShadow = true;
        roofG.add(slope);
      }
      blk(roofG, 0, 0, 12, 110, 70, 6, "#543222"); // ridge beam
      markDynamic(roofG);
      pg.add(roofG);
      registerOccluder(roofG, 0.22, 24);
      pg.position.set(x, 0, z);
      g.add(pg);
    } else if (kind === "pond") {
      // Natural Stone-Rimmed Koi Pond — organic oval water surface (ZERO square corners!)
      const pg = new T.Group();
      const waterMat = new T.MeshLambertMaterial({ map: TX.water, emissive: "#164454", emissiveIntensity: 0.25 });
      const pool = new T.Mesh(new T.CircleGeometry(1, 32), waterMat);
      pool.rotation.x = -Math.PI / 2; pool.scale.set(122, 62, 1); pool.position.set(0, 2.2, 0); pool.receiveShadow = true; pg.add(pool);
      // Natural stone boulders ringing the pond perimeter
      for (let i = 0; i < 28; i++) {
        const a = i * Math.PI / 14;
        paintedProp(pg, "boulder", Math.cos(a) * 124, Math.sin(a) * 63, 18 + (i % 4) * 3);
      }
      // Small wooden fishing pier on west bank
      blk(pg, -118, 0, 32, 46, 2, 4, "#744e31");
      for (const pz of [-18, 18]) blk(pg, -104, pz, 6, 6, 0, 12, "#543620");
      // Floating lily pads & pink lotus flowers
      for (const [lx, lz, hasFlower] of [[-46, -24, true], [-32, -16, false], [58, 22, true], [74, 14, false], [26, -30, false]]) {
        putMesh(pg, cyl12, getMat("#3e7c3e"), lx, 2.8, lz, 10, 1, 10, false, true);
        if (hasFlower) putMesh(pg, ico0, getMat("#f6b4c8"), lx, 5, lz, 4, 3.5, 4, false, false);
      }
      // Animated swimming orange-and-white koi fish!
      const koiList = [];
      for (let i = 0; i < 4; i++) {
        const koi = new T.Group();
        putMesh(koi, ico1, getMat(i % 2 ? "#f26a2e" : "#f5ebe0"), 0, 0, 0, 6.5, 2.2, 2.6, false, false);
        putMesh(koi, octGeo, getMat("#ff984a"), -6, 0, 0, 3.5, 2, 2.2, false, false);
        markDynamic(koi);
        pg.add(koi);
        koiList.push({ m: koi, rx: 52 + i * 12, rz: 24 + (i % 2) * 12, spd: 0.35 + i * 0.1, ph: i * 1.7 });
      }
      // Subtle expanding water ripples
      const rip = new T.Mesh(new T.RingGeometry(0.88, 1, 32), new T.MeshBasicMaterial({ color: "#b6f0f5", transparent: true, opacity: 0.45, depthWrite: false }));
      rip.rotation.x = -Math.PI / 2; rip.position.y = 3; pg.add(rip);
      pg.position.set(x, 0, z);
      g.add(pg);
      animated.push(t => {
        TX.water.offset.set(t * 0.03, Math.sin(t * 0.3) * 0.04);
        const k = (t * 0.45) % 1;
        rip.scale.setScalar(14 + k * 42); rip.material.opacity = (1 - k) * 0.42;
        for (const f of koiList) {
          const a = t * f.spd + f.ph;
          f.m.position.set(Math.cos(a) * f.rx, 1.8, Math.sin(a) * f.rz);
          f.m.rotation.y = -a - Math.PI / 2;
        }
      });
    } else if (kind === "bench") {
      // Carved Garden Stone & Timber Bench
      const bg = new T.Group();
      for (const sx of [-26, 26]) blk(bg, sx, 0, 10, 20, 0, 14, "#9c988e");
      blk(bg, 0, 0, 72, 22, 13, 4, "#805737");
      blk(bg, 0, -9, 72, 4, 17, 14, "#6e492d");
      bg.position.set(x, 0, z);
      g.add(bg);
      addContact(g, x, z, 40, 16, 0.48);
    } else if (kind === "dummy") {
      // Handcrafted Training Straw Dummy on Timber Post
      const dg = new T.Group();
      putMesh(dg, cyl8, getMat("#5a3b24"), 0, 22, 0, 3.5, 44, 3.5);
      blk(dg, 0, 0, 34, 5, 32, 5, "#6b472b"); // cross-arm
      putMesh(dg, cyl12, getMat("#c9a760"), 0, 32, 0, 10, 22, 9); // straw torso
      putMesh(dg, ico1, getMat("#d4b46e"), 0, 48, 0, 8, 9, 8); // straw head
      blk(dg, 0, 0, 22, 12, 26, 3, "#8a282e"); // red training sash
      dg.position.set(x, 0, z);
      g.add(dg);
      addContact(g, x, z, 16, 12, 0.5);
    }
  }

  // ============================================================================
  // 9. ROYAL GARDEN: MULTI-TIER STONE FOUNTAIN & REDESIGNED 3D SAKURA / OAK TREES (PHASE 4)
  // ============================================================================
  {
    // Handcrafted Multi-Tiered Royal Stone Fountain at (960, 1620) — matches HUB.solids fountain [882,1542,156,156]
    const fg = new T.Group();
    // Hollow carved limestone basin wall + molded outer lip (water cleanly visible inside!)
    const rimWall = new T.Mesh(new T.CylinderGeometry(84, 86, 13, 24, 1, true), getMat("#9e9a90"));
    rimWall.position.y = 6.5; rimWall.castShadow = rimWall.receiveShadow = true; fg.add(rimWall);
    const rimLip = new T.Mesh(new T.TorusGeometry(81, 6.2, 8, 28), getMat("#cbc5b8"));
    rimLip.rotation.x = Math.PI / 2; rimLip.position.y = 12.5; rimLip.castShadow = rimLip.receiveShadow = true; fg.add(rimLip);
    // Shimmering basin water surface (cleanly above basin floor, inside hollow rim!)
    const basinWater = new T.Mesh(
      new T.CircleGeometry(78, 32),
      new T.MeshLambertMaterial({ map: TX.water, emissive: "#237892", emissiveIntensity: 0.34 })
    );
    basinWater.rotation.x = -Math.PI / 2; basinWater.position.y = 11.2; basinWater.receiveShadow = true; fg.add(basinWater);
    // Tier 1 sculpted pedestal & mid bowl (hollow rim + turquoise water!)
    putMesh(fg, cyl12, getMat("#b5b0a4"), 0, 25, 0, 17, 28, 17);
    const midBowl = new T.Mesh(new T.CylinderGeometry(38, 24, 8, 20), getMat("#c9c3b6"));
    midBowl.position.y = 40; midBowl.castShadow = midBowl.receiveShadow = true; fg.add(midBowl);
    const midLip = new T.Mesh(new T.TorusGeometry(37, 3.2, 6, 22), getMat("#dcd6c8"));
    midLip.rotation.x = Math.PI / 2; midLip.position.y = 44.5; fg.add(midLip);
    const midWater = new T.Mesh(new T.CircleGeometry(35, 24), new T.MeshBasicMaterial({ color: "#6ad8ea" }));
    midWater.rotation.x = -Math.PI / 2; midWater.position.y = 45.2; fg.add(midWater);
    // Tier 2 upper spire & finial bowl
    putMesh(fg, cyl12, getMat("#beb8ab"), 0, 56, 0, 10, 22, 10);
    const topLip = new T.Mesh(new T.TorusGeometry(17, 2.5, 6, 18), getMat("#dcd6c8"));
    topLip.rotation.x = Math.PI / 2; topLip.position.y = 67; fg.add(topLip);
    const topWater = new T.Mesh(new T.CircleGeometry(15.5, 18), new T.MeshBasicMaterial({ color: "#8ae8f6" }));
    topWater.rotation.x = -Math.PI / 2; topWater.position.y = 67.5; fg.add(topWater);
    putMesh(fg, ico1, getMat("#d4ae55"), 0, 76, 0, 6.5, 8.5, 6.5); // golden crown finial
    // Animated cascading water streams + double expanding ripples + subtle sparkle mist
    const jets = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const jet = putMesh(fg, cyl8, getMat("#aeeeff", { basic: true, op: 0.72 }), Math.cos(a) * 22, 54, Math.sin(a) * 22, 1.8, 24, 1.8, false, false);
      jet.rotation.z = -Math.cos(a) * 0.42; jet.rotation.x = Math.sin(a) * 0.42;
      jet.userData._dyn = true;
      jets.push(jet);
      const lowerJet = putMesh(fg, cyl8, getMat("#9ae6f8", { basic: true, op: 0.62 }), Math.cos(a + 0.5) * 42, 27, Math.sin(a + 0.5) * 42, 2.0, 32, 2.0, false, false);
      lowerJet.rotation.z = -Math.cos(a + 0.5) * 0.25; lowerJet.rotation.x = Math.sin(a + 0.5) * 0.25;
      lowerJet.userData._dyn = true;
      jets.push(lowerJet);
    }
    const fRip1 = new T.Mesh(new T.RingGeometry(0.9, 1, 36), new T.MeshBasicMaterial({ color: "#d6f8ff", transparent: true, opacity: 0.55, depthWrite: false }));
    const fRip2 = new T.Mesh(new T.RingGeometry(0.9, 1, 36), new T.MeshBasicMaterial({ color: "#d6f8ff", transparent: true, opacity: 0.55, depthWrite: false }));
    fRip1.rotation.x = fRip2.rotation.x = -Math.PI / 2; fRip1.position.y = fRip2.position.y = 12.0;
    fg.add(fRip1, fRip2);
    fg.position.set(960, 0, 1620);
    g.add(fg);
    animated.push(t => {
      const k1 = (t * 0.55) % 1, k2 = (t * 0.55 + 0.5) % 1;
      fRip1.scale.setScalar(28 + k1 * 46); fRip1.material.opacity = (1 - k1) * 0.56;
      fRip2.scale.setScalar(28 + k2 * 46); fRip2.material.opacity = (1 - k2) * 0.56;
      jets.forEach((j, i) => { j.scale.y = (i % 2 ? 30 : 22) + Math.sin(t * 9 + i) * 2.8; });
    });

    function gardenTree(x, z, kind, scale, occ) {
      const sakura = kind === "sakura";
      const tree = paintedProp(g, sakura ? "sakura_tree_layered" : "oak3", x, z,
        (sakura ? 148 : 128) * scale);
      addContact(g, x, z, 36 * scale, 20 * scale, 0.42);
      if (occ) {
        markDynamic(tree);
        registerOccluder(tree, 0.32, 6);
      }
    }

    // All playable-area trees from HUB.props (exact trunk positions!)
    for (const { kind, x, y: z } of HUB.props) {
      if (kind !== "tree") continue;
      // Sakura groves in east garden & flanking the central fountain plaza; lush oaks in west garden
      const isSakura = (x >= 1200 && z < 1600) || (x === 680 && z === 1440) || (x === 1235 && z === 1840);
      const sc = 0.88 + ((x * 7 + z * 13) % 10) * 0.02;
      gardenTree(x, z, isSakura ? "sakura" : "oak", sc, true);
    }

    // Scenic backdrop trees OUTSIDE the perimeter fence so boundaries feel lush & handcrafted!
    for (const [bx, bz, bk, bsc] of [
      [-110, 1250, "oak", 1.15], [-130, 1580, "sakura", 1.1], [-100, 1940, "oak", 1.2], [-90, 2290, "oak", 1.1],
      [2040, 1240, "sakura", 1.2], [2060, 1590, "sakura", 1.15], [2030, 1950, "oak", 1.1], [2010, 2290, "sakura", 1.05],
      [240, 2360, "oak", 1.15], [620, 2370, "sakura", 1.1], [1300, 2370, "sakura", 1.15], [1680, 2360, "oak", 1.1],
      [-120, 320, "oak", 1.1], [-120, 780, "oak", 1.15], [2040, 340, "oak", 1.1], [2040, 800, "oak", 1.1]
    ]) {
      gardenTree(bx, bz, bk, bsc, false);
    }

    // Curved organic flowerbeds & flowering shrubs framing the fountain plaza & garden corners
    for (const [fx, fz] of [
      [818, 1215], [1102, 1215], [818, 1390], [1102, 1390],
      [818, 1845], [1102, 1845], [818, 2060], [1102, 2060],
      [1350, 1210], [1760, 1200], [1360, 1410], [1790, 1430],
      [140, 1525], [560, 1525], [1390, 1835], [1780, 1835]
    ]) {
      paintedProp(g, "p_flowerbush", fx, fz, 24);
    }

    // Archery Range Bullseye Targets at (1265, 1790/1905/2020)
    for (const tz of [1790, 1905, 2020]) {
      paintedProp(g, "p_target", 1265, tz, 42);
      addContact(g, 1265, tz, 14, 12, 0.45);
    }

    // Carved Stone Garden Lanterns (subtle warm golden glow at night!)
    function buildGardenLantern(x, z, hasLight = false) {
      paintedProp(g, "p_stonelamp", x, z, 46);
      const halo = glowSprite("#ffcb78", 44);
      halo.position.set(x, 32, z); halo.material.opacity = 0.28; g.add(halo);
      addContact(g, x, z, 14, 10, 0.45);
      if (hasLight) addLight(x, 42, z, "#ffc97a", 95, 320, 0, 0.06, "garden");
    }
    buildGardenLantern(828, 1310, false);
    buildGardenLantern(1092, 1310, false);
    buildGardenLantern(828, 1965, true);
    buildGardenLantern(1092, 1965, false);
    buildGardenLantern(655, 1555, false);
    buildGardenLantern(1265, 1555, true);

    // Grand Castle Entrance Wrought-Iron Lamp Posts
    for (const lx of [792, 1128]) {
      putMesh(g, cyl8, getMat("#2f353d"), lx, 34, 1128, 3.5, 68, 3.5);
      blk(g, lx, 1128, 14, 14, 68, 14, "#ffe29a", { emissive: "#ffba55", ei: 0.85 });
      blk(g, lx, 1128, 20, 20, 82, 5, "#2b3038");
      addLight(lx, 76, 1128, "#ffcf82", 120, 380, 52, 0.06, "garden");
    }

    // Gently Drifting Sakura Petals across the Royal Garden & Sakura Grove (controlled budget: 32 petals)
    const petalMat = new T.MeshBasicMaterial({ color: "#f8c8d8", side: T.DoubleSide, transparent: true, opacity: 0.88 });
    const petalGeo = new T.PlaneGeometry(4.5, 3);
    const petals = [];
    for (let i = 0; i < 32; i++) {
      const m = new T.Mesh(petalGeo, petalMat);
      m.userData._dyn = true;
      g.add(m);
      const inGrove = i >= 16;
      petals.push({
        m,
        cx: inGrove ? 1560 : 960,
        cz: inGrove ? 1320 : 1620,
        r: 90 + (i % 8) * 34,
        a: i * 0.77,
        sp: 0.14 + (i % 5) * 0.03
      });
    }
    animated.push(t => {
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        const k = (t * pt.sp + i / petals.length) % 1;
        pt.m.position.set(
          pt.cx + Math.cos(pt.a + t * 0.25) * pt.r + Math.sin(t * 1.8 + i) * 16,
          145 * (1 - k) + 4,
          pt.cz + Math.sin(pt.a + t * 0.25) * pt.r * 0.65 + k * 24
        );
        pt.m.rotation.set(t * 2 + i, t * 1.4, t * 2.3 + i);
      }
    });

    // Ambient Garden Fireflies (gentle golden motes hovering over flowerbeds, brighter at night!)
    const ambFlies = [];
    for (let i = 0; i < 18; i++) {
      const af = glowSprite("#ffe896", 14);
      g.add(af);
      ambFlies.push({ s: af, x: 180 + (i * 97) % 1560, z: 1180 + (i * 131) % 980, ph: i * 1.3 });
    }
    animated.push((t, nightFactor = 0) => {
      const visOp = 0.22 + nightFactor * 0.68;
      for (const af of ambFlies) {
        af.s.position.set(af.x + Math.sin(t * 0.9 + af.ph) * 26, 20 + Math.sin(t * 1.7 + af.ph) * 10, af.z + Math.cos(t * 0.7 + af.ph) * 22);
        af.s.material.opacity = visOp * (0.55 + 0.45 * Math.sin(t * 3.2 + af.ph));
      }
    });
  }

  // ============================================================================
  // 10. GROWING HERB STAGES, FISHING BOBBER & HUB NPCs (CONNECTED TO hubState)
  // ============================================================================
  const herbFigs = hubState.herbs.map(h => {
    const m = new T.Group(), halo = glowSprite("#c8ff9a", 38);
    const lMat = new T.MeshLambertMaterial({ map: TX.foliageHedge });
    const stages = [1, 2, 3].map(k => {
      const st = new T.Group();
      putMesh(st, ico0, lMat, 0, k * 4.5, 0, 5 + k * 2.5, 4 + k * 3, 5 + k * 2.5, false, true);
      if (k === 3) putMesh(st, ico0, getMat("#e8ff9c", { emissive: "#a4e85a", ei: 0.6 }), 0, 17, 0, 4, 4, 4, false, false);
      m.add(st);
      return st;
    });
    halo.position.y = 18; m.add(halo);
    m.position.set(h.x, 9, h.y + 10);
    markDynamic(m);
    g.add(m);
    return [h, m, stages, halo];
  });

  const bobber = new T.Group(), splashGeo = new T.RingGeometry(8, 10, 20);
  {
    const top = new T.Mesh(new T.SphereGeometry(4, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: "#e8343c" }));
    const bot = new T.Mesh(new T.SphereGeometry(4, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new T.MeshBasicMaterial({ color: "#f4f0e8" }));
    bobber.add(top, bot);
    markDynamic(bobber);
    g.add(bobber);
  }
  animated.push(t => {
    for (const [h, m, stages, halo] of herbFigs) {
      m.visible = h.stage > 0;
      stages.forEach((st, i) => { st.visible = i + 1 === h.stage; });
      halo.visible = h.stage === 3;
      halo.material.opacity = 0.4 + 0.25 * Math.sin(t * 4);
    }
    const f = hubState.fishing;
    bobber.visible = f.state !== "none";
    bobber.position.set(f.x, f.state === "bite" ? 2 + Math.sin(t * 30) * 2 : 5 + Math.sin(t * 2.5) * 1.5, f.y);
    if (f.state === "bite" && Math.random() < 0.2) flat(splashGeo, "#cfefff", f.x, f.y, 0, 0.5, true);
  });

  for (const npc of hubState.npcs) {
    const figure = makeNpcFigure(npc.kind);
    markDynamic(figure);
    g.add(figure);
    people.push([npc, figure]);
  }

  // Phase 8: Automatic Static Instancing Batcher — merges all identical static (geometry, material)
  // meshes into GPU InstancedMeshes, slashing draw calls by ~70% with 100% identical visuals!
  {
    g.updateMatrixWorld(true);
    const buckets = new Map();
    g.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.userData._dyn || o.children.length || Array.isArray(o.material)) return;
      const key = o.geometry.uuid + "|" + o.material.uuid + "|" + (o.castShadow ? 1 : 0) + "|" + (o.receiveShadow ? 1 : 0);
      let list = buckets.get(key);
      if (!list) { list = []; buckets.set(key, list); }
      list.push(o);
    });
    for (const list of buckets.values()) {
      if (list.length < 3) continue;
      const sample = list[0];
      const inst = new T.InstancedMesh(sample.geometry, sample.material, list.length);
      inst.castShadow = sample.castShadow;
      inst.receiveShadow = sample.receiveShadow;
      for (let i = 0; i < list.length; i++) {
        inst.setMatrixAt(i, list[i].matrixWorld);
        if (list[i].parent) list[i].parent.remove(list[i]);
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      g.add(inst);
    }
  }

  return {
    g,
    hubLights,
    update(t, nightFactor = 0) {
      for (const fn of animated) fn(t, nightFactor);
      // Dynamic day-night light modulation: castle stays warmly & brightly lit at night; garden lanterns glow warmly at night
      for (const L of hubLights) {
        const boost = L.zone === "garden" ? (0.22 + nightFactor * 1.45) : (0.78 + nightFactor * 0.92);
        const flick = 1 + L.flicker * Math.sin(t * 8.5 + L.phase);
        L.light.intensity = L.baseI * boost * flick;
        if (L.halo) L.halo.material.opacity = L.baseOp * Math.min(1.35, boost) * (0.9 + 0.1 * Math.sin(t * 9 + L.phase));
      }
      for (const [n, m] of people) {
        m.position.set(n.x, 0, n.y);
        const moving = Math.hypot(n.x - (m.lx ?? n.x), n.y - (m.ly ?? n.y)) > 0.05;
        m.lx = n.x; m.ly = n.y;
        const f = (moving ? Math.floor(t * 6) : Math.floor(t * 1.2) % 3 === 0 ? 1 : 0) % 2;
        if (m.isVoxelNpc && actionPose) {
          m.rotation.y = n.dir || 0;
          const row = n.act === "hammer" ? 5 : n.act === "tend" ? 10 : 0;
          actionPose(m.parts, row, t + (n.x * 0.01), moving);
        } else if (m.isSprite) {
          const tex = tx("npc_" + m.npcKind + (f ? "_b" : "_a"));
          if (m.spr.material.map !== tex) {
            m.spr.material.map = tex; m.spr.material.needsUpdate = true;
            if (m.spr.customDepthMaterial) m.spr.customDepthMaterial.map = tex;
          }
          if (moving && Math.abs(Math.sin(n.dir)) > 0.25) m.spr.scale.x = Math.sin(n.dir) < 0 ? -1 : 1;
        }
      }
    }
  };
};
