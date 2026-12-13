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

  // Expanded rustic farmyard earth for the 6-plot Royal Herb Farm (Vườn thảo dược)
  b.save();
  b.beginPath();
  b.roundRect(118, 1158, 418, 278, 32);
  b.clip();
  fillPat(C.soil, 118, 1158, 418, 278);
  b.restore();
  // Soft grassy soil border
  b.strokeStyle = "rgba(42, 74, 38, 0.55)";
  b.lineWidth = 10;
  b.beginPath(); b.roundRect(118, 1158, 418, 278, 32); b.stroke();
  // Central stone stepping path running between Row 1 and Row 2 of the 6 herb plots
  for (let sx = 152; sx <= 548; sx += 34) {
    b.fillStyle = "rgba(74, 62, 48, 0.55)";
    b.fillRect(sx - 12, 1288, 24, 20);
    b.fillStyle = "#a39c8e";
    b.fillRect(sx - 10, 1290, 20, 16);
  }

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
    ctx2 => ctx2.arc(960, 1620, 252, 0, Math.PI * 2),   // Colossal Royal Sanctuary Plaza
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

  // Crisp pixel-stepped stone & double gold mosaic inlay rings around the Colossal Royal Sanctuary Plaza
  b.save();
  b.strokeStyle = "rgba(214, 176, 92, 0.52)";
  b.lineWidth = 4;
  b.setLineDash([16, 8]);
  b.beginPath(); b.arc(960, 1620, 198, 0, Math.PI * 2); b.stroke();
  b.setLineDash([]);
  b.strokeStyle = "rgba(180, 152, 92, 0.36)";
  b.lineWidth = 2.5;
  b.beginPath(); b.arc(960, 1620, 182, 0, Math.PI * 2); b.stroke();
  b.restore();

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

  // Cozy Library Study Rugs: Central Sanctuary Rug + 2 Symmetrical South Reading Nook Rugs
  function drawStudyRug(x, z, w, d, src = C.studyRug) {
    b.fillStyle = "rgba(14,8,4,.42)";
    b.fillRect(x - 3, z - 3, w + 6, d + 6);
    b.drawImage(src, x, z, w, d);
  }
  drawStudyRug(186, 720, 268, 164, img.libraryRug || C.studyRug);
  drawStudyRug(76, 918, 176, 128, img.libraryRug || C.studyRug);
  drawStudyRug(382, 918, 176, 128, img.libraryRug || C.studyRug);
  // Subtle inlaid oak & gold perimeter border around the central library sanctuary rug
  b.save();
  b.strokeStyle = "rgba(196, 154, 78, 0.36)";
  b.lineWidth = 3;
  b.strokeRect(178, 712, 284, 180);
  b.restore();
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

  // (Dynamic crisp pixel-art window reflections are rendered in 3D per exterior window below)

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
    // Carved stone planter curb + lush continuous 3D voxel-sculpted royal hedge with flower tufts
    blk(g, x + w / 2, z + d / 2, w + 4, d + 4, 0, 7, "#6c685f");
    blk(g, x + w / 2, z + d / 2, w + 6, d + 6, 7, 2.5, "#9c9688");
    // Continuous dense 3D voxel foliage core (zero gaps, zero coplanar z-fighting!)
    blk(g, x + w / 2, z + d / 2, w - 2, d - 2, 9, 14, "#274c2e");
    const count = Math.max(2, Math.round(w / 24));
    const step = w / count;
    const bloomCols = ["#f5a8c4", "#ffe07d", "#c9a8ff", "#ff9ab8"];
    for (let i = 0; i < count; i++) {
      const hx = x + (i + 0.5) * step;
      const hz = z + d / 2 + ((i % 3) - 1) * 2.4;
      const yBase = 10.2 + (i % 4) * 0.45;
      const hMid = 13.5 + ((i * 5) % 4) * 1.6;
      const topY = yBase + hMid;
      // Mid-layer sculpted leaf block (unique y & topY per neighbor -> zero z-fighting)
      blk(g, hx, hz, step + 2.5, d + 1.5 - (i % 3) * 0.6, yBase, hMid, i % 2 ? "#35653a" : "#3f7442");
      // Upper sunlit voxel foliage crown
      blk(g, hx + ((i % 2) ? 2 : -2), hz - 1.5, step * 0.7, d * 0.68, topY - 0.5, 4.8 + (i % 3) * 0.7, i % 3 === 0 ? "#5a9650" : "#4b8546");
      // Delicate pixel blossom accents sitting cleanly above crown
      if (i % 2 === 1) {
        const crownTop = topY + 4.3 + (i % 3) * 0.7;
        blk(g, hx - 4, hz + 3, 4.5, 4.5, crownTop - 0.5, 3.2, bloomCols[i % bloomCols.length]);
        blk(g, hx + 5, hz - 2, 3.5, 3.5, crownTop - 0.2, 2.8, bloomCols[(i + 1) % bloomCols.length]);
      }
    }
    addContact(g, x + w / 2, z + d / 2, w * 0.52, d * 0.65, 0.38);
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
      frontShelves.push(buildBookshelf(cx, cz, w, d, 64));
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
  // SHARED 3D PIXEL-VOXEL GOTHIC CASTLE WINDOWS & ROYAL KNIGHT ARMOR GUARDS
  // ============================================================================
  const castleWindows = [];
  function makeStainedGlassCanvas(theme) {
    const [cv, c] = sheet(24, 32);
    c.imageSmoothingEnabled = false;
    const pal = {
      royal:  { bg1: "#3c5fa8", bg2: "#6ea4e8", mid: "#f7d472", hi: "#fff6cc", acc: "#d64d68" },
      forge:  { bg1: "#245b78", bg2: "#56b8d6", mid: "#ffd266", hi: "#e6fbff", acc: "#9d6bff" },
      ritual: { bg1: "#2d2866", bg2: "#6b54b8", mid: "#d9b8ff", hi: "#f6ecff", acc: "#5ce0ff" }
    }[theme] || { bg1: "#3c5fa8", bg2: "#6ea4e8", mid: "#f7d472", hi: "#fff6cc", acc: "#d64d68" };
    // Arched gothic stained-glass silhouette (transparent outside arch corners)
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 24; x++) {
        const dx = (x - 11.5) / 11.2, dy = (y - 10) / 10.2;
        if (y < 10 && dx * dx + dy * dy > 1.02) continue;
        // Lead border
        if (x === 0 || x === 23 || y === 31 || (y < 10 && dx * dx + dy * dy > 0.82)) {
          c.fillStyle = "#1c2230"; c.fillRect(x, y, 1, 1); continue;
        }
        // Vertical gradient + stained-glass diamond mosaic
        let col = y < 12 ? pal.bg1 : y < 23 ? pal.bg2 : pal.bg1;
        if ((x + y) % 6 === 0 || (x - y + 32) % 6 === 0) col = pal.bg2;
        // Central rose/firefly medallion
        const r2 = (x - 11.5) ** 2 + (y - 11) ** 2;
        if (r2 < 11) col = pal.hi;
        else if (r2 < 23) col = pal.mid;
        else if (Math.abs(x - 11.5) < 1.8 && y >= 15 && y <= 27) col = pal.mid;
        else if ((y === 19 || y === 25) && x > 4 && x < 19) col = pal.acc;
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
    return cv;
  }

  function buildCastleWindow(x, z, rotY, theme, w = 58, h = 66, baseY = 12, castFloor = true) {
    const wg = new T.Group();
    // Carved 3D stepped stone gothic frame (fits strictly below wall cornice, zero protrusion!)
    blk(wg, 0, 0, w + 12, 9, 0, h + 8, "#4b5466");
    blk(wg, 0, 1, w + 6, 7, 3, h + 2, "#242a38");
    // Stepped gothic crown cap & keystone
    blk(wg, 0, 2, w + 16, 10, h + 7, 4, "#667185");
    blk(wg, 0, 3.5, 10, 11, h + 5, 7, "#828da3");
    // Protruding carved stone sill & 2 corbels
    blk(wg, 0, 4, w + 18, 12, -2, 4, "#747f94");
    for (const sx of [-w * 0.36, w * 0.36]) blk(wg, sx, 4, 7, 9, -6, 4, "#566073");

    // Crisp pixel-art stained-glass pane
    const srcCanvas = (theme === "library" && img.libraryWindow) ? img.libraryWindow : makeStainedGlassCanvas(theme);
    const glassTex = texOf(srcCanvas, 1, 1, false);
    const glassMat = new T.MeshBasicMaterial({ map: glassTex, alphaTest: 0.45 });
    const pane = new T.Mesh(new T.PlaneGeometry(w, h), glassMat);
    pane.name = "Castle stained glass";
    pane.position.set(0, h / 2 + 4, 4.9);
    wg.add(pane);

    // True 3D voxel dark-iron mullions & transoms (sitting cleanly in front of glass)
    blk(wg, 0, 5.8, 2.4, 2, 4, h - 2, "#1f2533");
    for (const my of [h * 0.36 + 4, h * 0.68 + 4]) blk(wg, 0, 5.8, w - 2, 2, my, 2.2, "#1f2533");

    wg.position.set(x, baseY, z);
    wg.rotation.y = rotY;
    g.add(wg);

    // Crisp pixel-art arched stained-glass floor reflection ONLY (zero floating sunbeam tape above the wall!)
    let pool = null, poolMat = null;
    if (castFloor) {
      const [pc, pctx] = sheet(24, 36);
      pctx.imageSmoothingEnabled = false;
      pctx.drawImage(srcCanvas, 0, 0, 24, 36);
      // Mullion shadow bars on the floor reflection
      pctx.fillStyle = "rgba(12, 16, 26, 0.72)";
      pctx.fillRect(11, 0, 2, 36);
      pctx.fillRect(0, 12, 24, 2);
      pctx.fillRect(0, 24, 24, 2);
      pctx.globalCompositeOperation = "destination-in";
      const fade = pctx.createLinearGradient(0, 0, 0, 36);
      fade.addColorStop(0, "#fff2"); fade.addColorStop(0.2, "#fffa"); fade.addColorStop(0.75, "#fff7"); fade.addColorStop(1, "#fff0");
      pctx.fillStyle = fade;
      pctx.fillRect(0, 0, 24, 36);
      poolMat = new T.MeshBasicMaterial({ map: texOf(pc, 1, 1, false), transparent: true, opacity: 0.46, depthWrite: false, blending: T.AdditiveBlending });
      const dirX = Math.sin(rotY), dirZ = Math.cos(rotY);
      const poolLen = 128;
      pool = new T.Mesh(new T.PlaneGeometry(w * 1.15, poolLen), poolMat);
      pool.name = "Castle window reflection";
      pool.position.set(x + dirX * (poolLen * 0.58 + 10), 1.05, z + dirZ * (poolLen * 0.58 + 10));
      pool.rotation.set(-Math.PI / 2, 0, rotY ? -rotY : 0);
      pool.renderOrder = 2;
      pool.userData._dyn = true;
      g.add(pool);
      castleWindows.push({ x, z, rotY, dirX, dirZ, poolLen, glassMat, pool, poolMat, theme });
    } else {
      castleWindows.push({ x, z, rotY, glassMat, theme });
    }
  }

  // Unified day/dusk/night animation for ALL castle windows & floor reflections
  {
    const cDay = new T.Color("#fff2cc"), cDusk = new T.Color("#ff9d4f"), cMoon = new T.Color("#78aaff"), cTmp = new T.Color();
    animated.push((t, night) => {
      const day = 1 - night;
      const dusk = Math.max(0, 1 - Math.abs(day - 0.5) * 3.2);
      const shift = Math.sin(2 * Math.PI * (hubState.time01 - 0.5)) * 18;
      cTmp.copy(cDay).lerp(cDusk, dusk * 0.8).lerp(cMoon, night);
      for (const w of castleWindows) {
        w.glassMat.color.setRGB(1 - 0.32 * night, 1 - 0.22 * night, 1 - 0.04 * night);
        if (w.pool && w.poolMat) {
          w.poolMat.color.copy(cTmp);
          w.poolMat.opacity = (0.48 * day + 0.14 * dusk + 0.18 * night) * (0.96 + 0.04 * Math.sin(t * 1.2 + w.x));
          const perpX = Math.cos(w.rotY), perpZ = -Math.sin(w.rotY);
          const baseX = w.x + w.dirX * (w.poolLen * 0.58 + 10);
          const baseZ = w.z + w.dirZ * (w.poolLen * 0.58 + 10);
          w.pool.position.set(baseX + perpX * shift, 1.05, baseZ + perpZ * shift);
        }
      }
    });
  }

  // TRUE 3D PIXEL-VOXEL ROYAL KNIGHT ARMOR GUARD (zero smooth spheres/cylinders! Matches Người Gác Đèn & voxel NPCs!)
  function buildVoxelKnightGuard(x, z, rotY = 0, withHalberd = true) {
    const ag = new T.Group();
    // Carved dark-oak & antique-gold display pedestal
    blk(ag, 0, 0, 26, 26, 0, 5, "#423328");
    blk(ag, 0, 0, 28, 28, 4.5, 2, "#c99b49");
    blk(ag, 0, 0, 22, 22, 6.5, 2, "#594536");
    // 3D voxel armored boots & greaves
    for (const s of [-4.8, 4.8]) {
      blk(ag, s, 1, 6.5, 9, 8.5, 4.5, "#4b5563");      // steel sabaton boot
      blk(ag, s, 0, 5.5, 6, 13, 12, "#9aa6b5");        // silver shin greave
      blk(ag, s, 2.2, 6.2, 3, 19, 4.5, "#cfd8e3");     // kneecap plate
    }
    // Royal crimson tabard skirt + waist belt + sculpted steel breastplate
    blk(ag, 0, 0, 16, 11, 24, 7, "#8c1c30");           // crimson tasset skirt
    blk(ag, 0, 0, 17, 11.5, 25, 2, "#d9ad52");         // gold hem trim
    blk(ag, 0, 0, 17.5, 11.5, 29, 3, "#3b424d");       // dark steel belt
    blk(ag, 0, 6, 5, 2, 29.5, 3, "#e0b858");           // gold belt buckle
    blk(ag, 0, 0, 18, 12, 32, 13, "#b6c2cf");          // sculpted steel cuirass
    blk(ag, 0, 6.3, 10, 2, 35, 8, "#d9ad52");          // golden firefly chest crest
    blk(ag, 0, 6.8, 4, 1.5, 37, 4, "#fff2b2");
    // Royal crimson cape draped down back
    blk(ag, 0, -6.8, 16, 2.5, 14, 30, "#751729");
    blk(ag, 0, -7.2, 16, 1.5, 14, 2.5, "#cfa652");
    // Stepped 3D voxel shoulder pauldrons & armored arms/gauntlets
    for (const s of [-11.5, 11.5]) {
      blk(ag, s, 0, 7, 9, 39, 6.5, "#c4ced9");         // upper pauldron
      blk(ag, s * 1.04, 0, 6, 7.5, 36.5, 3, "#8c98a6");// lower pauldron rim
      blk(ag, s, 0.5, 5, 5.5, 27, 9.5, "#7e8a99");     // vambrace arm
      blk(ag, s, 1.5, 5.5, 6, 24, 4, "#4b5563");       // gauntlet
    }
    // 3D voxel Knight Greathelm with dark visor slit, gold brow & stepped crimson plume!
    blk(ag, 0, 0, 13, 13, 45, 12, "#bcc8d4");          // helmet body
    blk(ag, 0, 0, 11, 11, 57, 2.5, "#cfd8e3");         // crown top
    blk(ag, 0, 6.7, 10, 1.5, 49.5, 3, "#1b212b");      // dark visor slit
    blk(ag, 0, 6.7, 11, 1.5, 53, 2, "#e0b858");        // golden brow band
    blk(ag, 0, 6.8, 2.2, 1.5, 46.5, 6, "#d9ad52");     // vertical nasal bar
    // Bold stepped 3D voxel crimson horsehair plume
    blk(ag, 0, -1, 3.6, 13, 58, 5, "#b81d38");
    blk(ag, 0, -3, 3.2, 11, 62, 4, "#e03450");
    blk(ag, 0, -7, 3.2, 5, 55, 6, "#9c1830");
    // Royal Halberd (right) & Kite Shield (left)
    if (withHalberd) {
      blk(ag, 14.5, 3, 2.6, 2.6, 8, 60, "#5e3e26");    // oak halberd shaft
      blk(ag, 14.5, 3, 4, 4, 52, 3, "#d9ad52");        // gold collar
      blk(ag, 14.5, 3, 2.5, 2.5, 68, 9, "#dbe4ee");    // spear tip
      blk(ag, 18.5, 3, 7, 2, 56, 11, "#cdd6e0");       // curved axe blade
      blk(ag, 11.5, 3, 4, 2, 60, 4, "#aeb8c4");        // rear spike
    }
    // Royal Kite Shield resting at left side
    blk(ag, -13.5, 4, 2.5, 12, 16, 18, "#bcc8d4");
    blk(ag, -14.8, 4, 1.4, 9.5, 17.5, 15, "#8c1c30");
    blk(ag, -15.4, 4, 1.2, 3, 20, 10, "#e0b858");
    blk(ag, -15.4, 4, 1.2, 7, 24, 2.5, "#e0b858");

    ag.position.set(x, 0, z);
    ag.rotation.y = rotY;
    g.add(ag);
    addContact(g, x, z, 18, 14, 0.5);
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

    // Unified 3D Pixel-Voxel Gothic Stained-Glass Windows on North Exterior Hall Wall
    buildCastleWindow(712, 28, 0, "royal", 60, 68, 12, true);
    buildCastleWindow(1208, 28, 0, "royal", 60, 68, 12, true);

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

    // Handcrafted 3D Pixel-Voxel Twin-Lantern Royal Hall Stands (replacing flat tilted hall25_lamp cards!)
    function buildCandelabra(x, z) {
      const lg = new T.Group();
      // Stepped carved stone plinth & gold collar
      blk(lg, 0, 0, 20, 14, 0, 5, "#3a384a");
      blk(lg, 0, 0, 14, 10, 5, 3, "#524f66");
      blk(lg, 0, 0, 8, 8, 8, 2.5, "#c99b49");
      // Tall dark-oak vertical post with gold mid-band & stepped brackets
      blk(lg, 0, 0, 5.5, 5.5, 10.5, 40, "#4a2e1c");
      blk(lg, 0, 0, 7.5, 7.5, 25, 3, "#d4a652");
      blk(lg, 0, 0, 12, 4.5, 42, 4, "#3b2315");
      // Horizontal oak crossbar with upturned tips & golden finial crown
      blk(lg, 0, 0, 42, 4.5, 46, 4.5, "#593822");
      for (const s of [-20, 20]) blk(lg, s, 0, 3.5, 4.5, 50.5, 3, "#4a2e1c");
      blk(lg, 0, 0, 7, 7, 50.5, 3, "#c99b49");
      blk(lg, 0, 0, 4.5, 4.5, 53.5, 3.5, "#e6c36a");
      // Twin hanging 3D voxel brass & amber-glass lanterns
      for (const sx of [-15, 15]) {
        blk(lg, sx, 0, 2, 2, 41, 5, "#3b424d"); // iron chain
        blk(lg, sx, 0, 10, 10, 39, 2.5, "#2c313b"); // lantern cap
        blk(lg, sx, 0, 8, 8, 37.5, 1.8, "#d4a652"); // upper gold rim
        blk(lg, sx, 0, 7.2, 7.2, 28, 9.5, "#ffcf75", { emissive: "#ffb347", ei: 0.82 }); // glowing amber glass
        blk(lg, sx, 0, 8.2, 8.2, 26.2, 2, "#c99b49"); // lower gold rim
        blk(lg, sx, 0, 3.5, 3.5, 23.5, 2.7, "#3b424d"); // bottom finial
        addFlame(lg, sx, 32.5, 0, 0.36, "#ffbe55", "#fff5c8", 22);
      }
      lg.position.set(x, 0, z);
      g.add(lg);
      addContact(g, x, z, 16, 10, 0.45);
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

    // 4 Handcrafted 3D Pixel-Voxel Royal Knight Armor Guards flanking Throne Hall & Main Entrance
    buildVoxelKnightGuard(682, 175, 0.4, true);
    buildVoxelKnightGuard(1238, 175, -0.4, true);
    buildVoxelKnightGuard(785, 1052, 0.25, true);
    buildVoxelKnightGuard(1135, 1052, -0.25, true);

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

    // Handcrafted 3D Pixel-Voxel Royal Curved-Arm Streetlamps along the Garden Promenade
    for (const gz of [1240, 1385, 1855, 2060]) {
      for (const gx of [875, 1045]) {
        const dir = gx < 960 ? 1 : -1;
        const pg = new T.Group();
        // Carved limestone & wrought-iron stepped plinth
        blk(pg, 0, 0, 14, 14, 0, 6, "#6d737d");
        blk(pg, 0, 0, 10, 10, 6, 5, "#363d48");
        blk(pg, 0, 0, 8, 8, 11, 2.5, "#cfa652");
        // Slender dark wrought-iron fluted post
        blk(pg, 0, 0, 4.5, 4.5, 13.5, 44, "#242a34");
        blk(pg, 0, 0, 6.5, 6.5, 34, 2.5, "#c99b49"); // mid gold ring
        // Curved/stepped bracket arm reaching inward over the cobblestone avenue
        blk(pg, dir * 4, 0, 10, 3.5, 53, 3.5, "#2b323e");
        blk(pg, dir * 10, 0, 10, 3.5, 56, 3.5, "#2b323e");
        blk(pg, dir * 5, 0, 6, 2.5, 48, 4, "#cfa652"); // decorative gold scroll brace
        blk(pg, 0, 0, 6, 6, 57.5, 4, "#cfa652"); // post crown finial
        // Suspended 3D voxel royal hanging lantern
        const lx = dir * 13;
        blk(pg, lx, 0, 2, 2, 52, 4, "#3b424d"); // chain
        blk(pg, lx, 0, 12, 12, 50, 2.5, "#232933"); // gothic hood
        blk(pg, lx, 0, 8, 8, 52.5, 2.5, "#343c4a");
        blk(pg, lx, 0, 4, 4, 55, 2.5, "#e0b858"); // gold cap finial
        blk(pg, lx, 0, 9, 9, 48.5, 1.8, "#d4a652"); // upper brass rim
        blk(pg, lx, 0, 8.2, 8.2, 38.5, 10, "#ffd884", { emissive: "#ffae42", ei: 0.88 }); // warm glowing amber glass
        blk(pg, lx, 0, 9.4, 9.4, 36.5, 2, "#c99b49"); // lower brass rim
        blk(pg, lx, 0, 4, 4, 33.5, 3, "#2b323e"); // bottom drop finial
        addFlame(pg, lx, 43.5, 0, 0.44, "#ffc566", "#fff5cc", 30);
        pg.position.set(gx, 0, gz);
        g.add(pg);
        addContact(g, gx, gz, 11, 10, 0.44);
      }
    }
    // Warm night-time garden PointLights illuminating the avenue, grand monument, herb farm, sakura grove, practice yard & pond!
    addLight(960, 72, 1340, "#ffd280", 160, 480, 0, 0.06, "garden");
    addLight(960, 92, 1620, "#ffd68a", 210, 560, 0, 0.04, "garden");
    addLight(960, 72, 1940, "#ffd280", 160, 480, 0, 0.06, "garden");
    addLight(350, 76, 1340, "#ffe094", 150, 460, 0, 0.05, "garden");
    addLight(1560, 76, 1300, "#ffcce0", 155, 460, 0, 0.05, "garden");
    addLight(385, 76, 1950, "#ffd280", 150, 460, 0, 0.05, "garden");
    addLight(1550, 76, 1980, "#9ce8ff", 155, 460, 0, 0.05, "garden");
  }

  // ============================================================================
  // 5. MAGIC LIBRARY (REDESIGNED: EXTERIOR WEST STAINED-GLASS WINDOWS, LAYERED OAK ARCHIVES & SYMMETRICAL STUDY NOOKS)
  // ============================================================================
  {
    // North interior wall: 5 continuous built-in grand bookcases unified with dark-oak crown & brass rail
    for (const bx of [104, 212, 320, 428, 536]) buildBookshelf(bx, 558, 98, 24, 80, 0);
    blk(g, 320, 558, 548, 28, 82, 5, "#422717"); // continuous crown cornice
    blk(g, 320, 571, 536, 2.5, 62, 2.5, "#c99b49"); // brass library ladder rail
    // Central Royal Archive Tapestry Crest on the north interior wall (no fake outdoor windows!)
    {
      const crest = new T.Group();
      blk(crest, 0, 0, 42, 6, 54, 4, "#cfa652");
      const cloth = new T.Mesh(
        new T.PlaneGeometry(34, 48),
        new T.MeshLambertMaterial({ map: tx(img.hall_banner_new ? "hall_banner_new" : "hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
      );
      cloth.position.set(0, 27, 2.5);
      cloth.userData._dyn = true;
      crest.add(cloth);
      crest.position.set(320, 26, 571);
      g.add(crest);
      animated.push(t => { cloth.rotation.x = Math.sin(t * 1.2) * 0.025; });
    }
    // 2 Warm Brass Wall Sconces flanking the north archive bays
    for (const sx of [158, 482]) {
      blk(g, sx, 568, 8, 6, 56, 12, "#4a301e");
      blk(g, sx, 573, 6, 6, 64, 4, "#c99b49");
      addFlame(g, sx, 71, 574, 0.72, "#ffba55", "#fff4c6", 30);
    }

    // West exterior wall: central bookcase at z=800 cleanly flanked by 2 recessed Gothic Stained-Glass Windows!
    buildBookshelf(40, 800, 76, 22, 74, Math.PI / 2);

    // 2 Slender Carved Oak & Brass Library Lantern Pedestals between the 3 island bookcases (240, 631 & 420, 631)
    for (const lx of [240, 420]) {
      const lp = new T.Group();
      blk(lp, 0, 0, 18, 18, 0, 8, "#3d2415");
      blk(lp, 0, 0, 14, 14, 8, 3, "#c99b49");
      putMesh(lp, cyl8, getMat("#593722"), 0, 32, 0, 4.5, 42, 4.5);
      blk(lp, 0, 0, 12, 12, 53, 3, "#c99b49");
      blk(lp, 0, 0, 9, 9, 56, 11, "#ffd27a", { emissive: "#ffb347", ei: 0.8 });
      blk(lp, 0, 0, 13, 13, 67, 4, "#3d2415");
      addFlame(lp, 0, 62, 0, 0.56, "#ffba55", "#fff3b8", 28);
      lp.position.set(lx, 0, 631);
      g.add(lp);
      addContact(g, lx, 631, 12, 12, 0.45);
    }

    // Symmetrical Cozy Reading Tables centered cleanly on their southwest & southeast rugs!
    function buildReadingTable(x, z) {
      const tg = new T.Group();
      blk(tg, 0, 0, 84, 46, 22, 5, "#5c3922"); // warm dark oak tabletop
      blk(tg, 0, 0, 80, 42, 20, 2, "#3d2415");
      for (const sx of [-35, 35]) for (const sz of [-17, 17]) blk(tg, sx, sz, 6, 6, 0, 22, "#3d2415");
      // Stacked leather tomes on left
      blk(tg, -26, -8, 16, 12, 27, 4, "#5c222e");
      blk(tg, -25, -8, 14, 10, 31, 3, "#2b425c");
      // Open parchment & rune manuscript in center
      blk(tg, -4, 4, 24, 16, 27, 1.5, "#efe2c2");
      blk(tg, -6, 3, 14, 2, 28.6, 0.8, "#6e4c2e");
      blk(tg, -4, 7, 12, 2, 28.6, 0.8, "#6e4c2e");
      // Warm brass reading candle + small glowing cyan arcane inkwell
      putMesh(tg, cyl8, getMat("#c99b49"), 24, 28, -9, 4.5, 2, 4.5);
      putMesh(tg, cyl8, getMat("#f5ead0"), 24, 33, -9, 2.6, 9, 2.6);
      addFlame(tg, 24, 39, -9, 0.42, "#ffc255", "#fff7cc", 22);
      putMesh(tg, cyl12, getMat("#66e8ff", { emissive: "#22c4ff", ei: 0.85 }), 16, 30, 8, 3.8, 6, 3.8, false, false);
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
    buildReadingTable(164, 968);
    buildReadingTable(470, 968);

    // Carved Oak & Brass Arcane Crystal Reading Pedestals in library corners
    function buildMagicCrystal(x, z) {
      const mg = new T.Group();
      blk(mg, 0, 0, 22, 22, 0, 20, "#4b301e");
      blk(mg, 0, 0, 26, 26, 20, 4, "#c99b49");
      const crys = putMesh(mg, octGeo, getMat("#7ce0ff", { emissive: "#48a8f0", ei: 0.78 }), 0, 36, 0, 6.5, 12, 6.5, false, false);
      crys.userData._dyn = true;
      const halo = glowSprite("#7ce0ff", 38); halo.position.set(0, 36, 0); halo.material.opacity = 0.30; mg.add(halo);
      mg.position.set(x, 0, z);
      g.add(mg);
      addContact(g, x, z, 15, 12, 0.45);
      const ph = x * 0.09 + z * 0.05;
      animated.push(t => { crys.position.y = 36 + Math.sin(t * 2.4 + ph) * 2.8; crys.rotation.y = t * 1.1 + ph; });
    }
    buildMagicCrystal(62, 595);
    buildMagicCrystal(578, 595);
    buildMagicCrystal(578, 1028);

    addLight(320, 120, 810, "#ffcf91", 150, 500, 0, 0.018, "castle");

    // 2 Unified 3D Pixel-Voxel Gothic Stained-Glass Windows on the REAL WEST EXTERIOR WALL (x=24, z=700 & z=900)
    buildCastleWindow(24, 700, Math.PI / 2, "library", 58, 60, 10, true);
    buildCastleWindow(24, 900, Math.PI / 2, "library", 58, 60, 10, true);

    const station = HUB.props.find(prop => prop.kind === "book");
    const seal = new T.Mesh(new T.PlaneGeometry(144, 144), new T.MeshBasicMaterial({
      map: tx("p_runecircle"), color: "#caa8ff", transparent: true, opacity: 0.54, depthWrite: false, blending: T.AdditiveBlending
    }));
    seal.name = "Library summoning seal"; seal.rotation.x = -Math.PI / 2;
    seal.position.set(station.x, 1.7, station.y); seal.userData._dyn = true; g.add(seal);
    const innerRing = new T.Mesh(new T.RingGeometry(42, 46, 32), new T.MeshBasicMaterial({
      color: "#ffdc8a", transparent: true, opacity: 0.34, depthWrite: false, blending: T.AdditiveBlending
    }));
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(station.x, 1.85, station.y);
    innerRing.userData._dyn = true;
    g.add(innerRing);
    animated.push(t => {
      seal.rotation.z = t * 0.09;
      seal.material.opacity = 0.48 + 0.12 * Math.cos(t * 1.15);
      innerRing.material.opacity = 0.28 + 0.1 * Math.sin(t * 1.6);
    });

    // 2 Open Shelved Grimoires on front-row island shelves (h=64 -> top at 69.05) + 3 Floating Grimoires orbiting the lectern
    for (let i = 0; i < 5; i++) {
      const bk = new T.Group();
      const cover = ["#7a2636", "#2b4f82", "#3a6e4a", "#6e3d82", "#9e6f28"][i];
      blk(bk, -5, 0, 10, 14, 0, 2, cover).rotation.z = 0.25;
      blk(bk, 5, 0, 10, 14, 0, 2, cover).rotation.z = -0.25;
      blk(bk, 0, 0, 2.2, 14.4, -0.4, 2.2, "#d4a652"); // golden spine binding
      const page = blk(bk, -4, 0, 8, 12, 1.5, 1.2, "#f5ead0"); page.rotation.z = 0.22;
      blk(bk, 4, 0, 8, 12, 1.5, 1.2, "#f5ead0").rotation.z = -0.22;
      if (i < 2) {
        bk.name = "Shelved grimoire"; bk.rotation.y = (i - 1) * 0.1;
        const bottom = new T.Box3().setFromObject(bk).min.y;
        bk.position.set(i ? -18 : 18, 69.05 - bottom, 0);
        frontShelves[i].add(bk);
        continue;
      }
      bk.name = "Flying library grimoire"; bk.scale.setScalar(1.38);
      const glow = glowSprite(i === 3 ? "#ffc584" : "#b6a1ff", 24); glow.material.opacity = 0.28; bk.add(glow);
      markDynamic(bk); g.add(bk);
      animated.push(t => {
        const angle = t * 0.43 + (i - 2) * Math.PI * 2 / 3;
        bk.position.set(station.x + (79 + 5 * Math.cos(t * 1.15)) * Math.cos(angle), 47 + 12 * Math.sin(angle * 2 + t * 0.6), station.y + 62 * Math.sin(angle));
        bk.rotation.set(0.18 + 0.14 * Math.sin(t + i - 2), -angle + 0.4, 0.14 * Math.cos(t * 1.1 + i - 2));
        page.rotation.z = 0.25 + 0.27 * Math.max(0, Math.sin(t * 2 + i - 2));
      });
    }
    // Dress the 3rd island shelf top with stacked leather tomes & a small warm brass candle
    if (frontShelves[2]) {
      blk(frontShelves[2], -18, 0, 14, 11, 69.05, 3, "#5c222e");
      blk(frontShelves[2], -17, 0, 12, 9, 72.05, 2.5, "#2b4f82");
      putMesh(frontShelves[2], cyl8, getMat("#c99b49"), 20, 70, 0, 4, 2, 4);
      putMesh(frontShelves[2], cyl8, getMat("#f5ead0"), 20, 74, 0, 2.2, 7, 2.2);
      addFlame(frontShelves[2], 20, 79, 0, 0.36, "#ffc255", "#fff7cc", 18);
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

    // Northeast 3D Pixel-Voxel Gothic Window on North Exterior Wall (552, 28) + Amethyst + Starlit Quench Basin
    {
      buildCastleWindow(552, 28, 0, "forge", 58, 66, 12, true);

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

    // 3 Handcrafted 3D Pixel-Voxel Royal Knight Armor Guards (2 West Wall + 1 East Wall)
    buildVoxelKnightGuard(54, 224, Math.PI / 2, true);
    buildVoxelKnightGuard(54, 452, Math.PI / 2, true);
    buildVoxelKnightGuard(588, 206, -Math.PI / 2, true);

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
      // Central 3D Pixel-Voxel Gothic Moonlit Window on North Exterior Wall (1570, 28)
      buildCastleWindow(1570, 28, 0, "ritual", 62, 68, 12, true);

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
      // Static perimeter farmyard details built once (dynamic 6 unlockable plots are built in Section 10 below!)
      if (x === 195 && z === 1230) {
        // Rustic low split-rail wooden fence along north edge of the 6-plot farmyard
        for (let fx = 136; fx <= 516; fx += 76) blk(g, fx, 1154, 6, 6, 0, 20, "#543620");
        blk(g, 326, 1154, 384, 3.5, 14, 3.5, "#744e31");
        blk(g, 326, 1154, 384, 3.5, 6, 3.5, "#634128");
        // Rustic herb harvest crate & water barrel beside the east entrance of the farm
        blk(g, 542, 1384, 22, 18, 0, 12, "#7a5233");
        blk(g, 542, 1384, 18, 14, 11, 3.5, "#4a8a47");
        putMesh(g, cyl8, getMat("#634128"), 542, 9, 1356, 8, 18, 8);
        putMesh(g, cyl8, getMat("#4e8fa8"), 542, 17.5, 1356, 6.5, 1.5, 6.5, false, false);
        // Warm rustic wooden farm lantern post welcoming into Vườn thảo dược
        blk(g, 542, 1266, 7, 7, 0, 42, "#543620");
        blk(g, 542, 1266, 12, 12, 42, 3, "#744e31");
        blk(g, 542, 1266, 9, 9, 45, 10, "#ffd47e", { emissive: "#ffae42", ei: 0.85 });
        blk(g, 542, 1266, 13, 13, 55, 3.5, "#3d2415");
        addFlame(g, 542, 50, 1266, 0.48, "#ffbf5e", "#fff4c6", 28);
      }
      addContact(g, x, z, 56, 45, 0.34);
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
      // Handcrafted 3D Pixel-Voxel Royal Koi Pond: recessed shoreline, emerald-jade water, cascade rockery,
      // reeds & irises, warm lantern fishing pier with bamboo rod, 3D voxel Koi fish & lotus pads!
      const pg = new T.Group();
      // Recessed wet-earth & mossy pebble outer shoreline apron
      const bank = new T.Mesh(new T.CircleGeometry(1, 32), getMat("#3e4d3a"));
      bank.rotation.x = -Math.PI / 2; bank.scale.set(134, 72, 1); bank.position.set(0, 0.7, 0); bank.receiveShadow = true; pg.add(bank);
      // Shallow turquoise-jade water rim + deep emerald-teal center
      const shallowMat = new T.MeshLambertMaterial({ map: TX.water, color: "#4fb9b8", emissive: "#104c52", emissiveIntensity: 0.36 });
      const pool = new T.Mesh(new T.CircleGeometry(1, 32), shallowMat);
      pool.rotation.x = -Math.PI / 2; pool.scale.set(122, 62, 1); pool.position.set(0, 1.8, 0); pool.receiveShadow = true; pg.add(pool);
      const deepCenter = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: "#0e4954", transparent: true, opacity: 0.55, depthWrite: false }));
      deepCenter.rotation.x = -Math.PI / 2; deepCenter.scale.set(88, 42, 1); deepCenter.position.set(4, 2.1, 0); pg.add(deepCenter);

      // Organic multi-tiered 3D voxel river boulders ringing the pond (strictly unique heights -> zero z-fighting!)
      const rockCols = ["#636b73", "#788087", "#525a63", "#858a8e"];
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI * 2 / 36;
        const bx = Math.cos(a) * 123, bz = Math.sin(a) * 63;
        if (bx < -98 && Math.abs(bz) < 28) continue; // clear space for wooden fishing pier
        const rw = 15 + ((i * 5) % 4) * 3.5, rd = 13 + ((i * 3) % 3) * 3.5;
        const rh = 6.5 + ((i * 7) % 6) * 1.65 + (i % 2) * 0.4;
        blk(pg, bx, bz, rw, rd, 0, rh, rockCols[i % rockCols.length]);
        if (i % 3 === 0) blk(pg, bx + 1, bz - 1, rw * 0.62, rd * 0.62, rh, 2.8 + (i % 2) * 0.6, "#467540");
        if (i % 5 === 1) blk(pg, bx * 1.06, bz * 1.06, rw * 0.55, rd * 0.55, 0, rh * 0.52, "#4a5159");
      }

      // Miniature 3D Voxel Cascade Waterfall Rockery on NE bank (+86, -46)
      {
        const wf = new T.Group();
        blk(wf, 0, 0, 44, 30, 0, 16, "#5c646d");
        blk(wf, -4, -3, 34, 22, 16, 12, "#6d757e");
        blk(wf, -10, -5, 20, 14, 28, 9, "#7d858e");
        blk(wf, -10, -5, 16, 10, 37, 3, "#487842"); // mossy top cap
        blk(wf, 14, 4, 16, 14, 16, 8, "#525a63");
        // Sparkling cascading water chute + animated foam pool at base
        const chute = blk(wf, 2, 12, 12, 5, 4, 24, "#7be8f5", { emissive: "#38c6e0", ei: 0.72, noShadow: true });
        chute.rotation.x = 0.28;
        const foam = blk(wf, 2, 20, 18, 12, 2.2, 2.2, "#e0fbff", { basic: true, op: 0.78 });
        foam.userData._dyn = true;
        wf.position.set(86, 0, -46);
        wf.rotation.y = -0.35;
        pg.add(wf);
        animated.push(t => {
          const s = 0.88 + 0.18 * Math.sin(t * 7.5);
          foam.scale.set(18 * s, 2.2, 12 * s);
        });
      }

      // 3D Voxel Cattails / Reeds & Purple Water Irises clustered along NW & SE banks
      for (const [rx, rz, hasIris] of [[-78, -50, true], [-64, -56, false], [88, 46, true], [74, 54, false], [-76, 52, true], [116, 14, false]]) {
        for (let k = 0; k < 3; k++) {
          const ox = (k - 1) * 5.5, oz = (k % 2) * 4 - 2;
          const sh = 17 + k * 4.5;
          blk(pg, rx + ox, rz + oz, 2.2, 2.2, 1, sh, k % 2 ? "#356e39" : "#4b8c47");
          if (k === 1) blk(pg, rx + ox, rz + oz, 3.6, 3.6, 1 + sh - 5, 6.5, "#6b3d22"); // cattail head
        }
        if (hasIris) {
          blk(pg, rx + 7, rz + 3, 2, 2, 1, 13, "#3c7a3e");
          blk(pg, rx + 7, rz + 3, 4.8, 4.8, 14, 4.5, "#b388ff");
        }
      }

      // Detailed 3D Voxel Wooden Fishing Pier on West Bank with Lantern, Bait Bucket & Bamboo Rod!
      blk(pg, -118, 0, 42, 50, 3.2, 3.6, "#69452a");
      for (let i = 0; i < 6; i++) {
        const pz = -20 + i * 8;
        blk(pg, -118, pz, 40, 6.2, 6.8 + (i % 2) * 0.25, 1.5, i % 2 ? "#875c3a" : "#7a5233");
      }
      for (const pz of [-22, 22]) {
        blk(pg, -99, pz, 6, 6, 0, 20, "#4a2e1a");
        blk(pg, -135, pz, 6, 6, 0, 15, "#4a2e1a");
        blk(pg, -117, pz, 34, 3, 12.5, 2.5, "#634026"); // low timber side rail
      }
      // Warm brass pier lantern on north post
      blk(pg, -99, -22, 9, 9, 20, 10, "#ffd47a", { emissive: "#ffae42", ei: 0.85 });
      blk(pg, -99, -22, 12, 12, 30, 3, "#3b302a");
      addFlame(pg, -99, 25, -22, 0.45, "#ffba55", "#fff3b8", 24);
      // Wooden bait bucket & leaning bamboo fishing rod on south corner of pier
      putMesh(pg, cyl8, getMat("#6e492c"), -107, 11.5, 16, 4.8, 7, 4.8);
      putMesh(pg, cyl8, getMat("#52b6cf"), -107, 14.8, 16, 3.8, 1, 3.8, false, false);
      const rod = blk(pg, -104, 10, 2, 2, 8, 38, "#c9a65b");
      rod.rotation.set(0.18, 0, -0.58);

      // Floating 3D Voxel Lily Pads (notched leaf shape) & Sculpted Pink/Cream Lotus Blossoms
      const pads = [[-46, -24, true], [-30, -14, false], [54, 24, true], [72, 16, false], [22, -30, false], [-22, 28, true], [38, -18, true]];
      pads.forEach(([lx, lz, hasFlower], i) => {
        const py = 2.4 + (i % 3) * 0.25;
        blk(pg, lx, lz, 14, 12, py, 1.3, "#2f7336");
        blk(pg, lx + 1.5, lz - 1, 9.5, 8, py + 1.3, 0.9, "#489649");
        if (hasFlower) {
          blk(pg, lx, lz, 7, 7, py + 2.2, 2.6, i % 2 ? "#f79ec2" : "#ffdae8");
          blk(pg, lx, lz, 3.6, 3.6, py + 4.8, 2.2, "#ffe87a");
        }
      });

      // Multi-segment 3D Voxel Koi Fish (calico orange/white, gold, crimson) with wagging tails!
      const koiList = [];
      const koiPal = [["#f25c24", "#fff5e6", "#ff8c42"], ["#ffd24c", "#fff6cc", "#f2a624"], ["#fff5e6", "#d92b3a", "#f5a4a4"], ["#f58220", "#2a2420", "#ffb25c"]];
      for (let i = 0; i < 4; i++) {
        const koi = new T.Group();
        const [c1, c2, c3] = koiPal[i];
        blk(koi, 2, 0, 7, 3.4, 0, 2.4, c1);        // head & front body
        blk(koi, -2.5, 0, 5, 2.8, 0.2, 2.0, c2);   // calico saddle
        blk(koi, 1, -2.2, 2.6, 2.2, 0.4, 0.8, c3); // left fin
        blk(koi, 1, 2.2, 2.6, 2.2, 0.4, 0.8, c3);  // right fin
        const tail = new T.Group();
        tail.position.set(-5.2, 1.0, 0);
        blk(tail, -2.4, 0, 4.8, 1.8, -0.6, 1.6, c3);
        koi.add(tail);
        markDynamic(koi);
        pg.add(koi);
        koiList.push({ m: koi, tail, rx: 46 + i * 11, rz: 20 + (i % 2) * 11, spd: 0.34 + i * 0.09, ph: i * 1.65 });
      }

      // Subtle expanding water ripples (strictly inside pond)
      const rip = new T.Mesh(new T.RingGeometry(0.88, 1, 32), new T.MeshBasicMaterial({ color: "#b6f0f5", transparent: true, opacity: 0.42, depthWrite: false }));
      rip.rotation.x = -Math.PI / 2; rip.position.y = 2.6; pg.add(rip);
      pg.position.set(x, 0, z);
      g.add(pg);
      animated.push(t => {
        TX.water.offset.set(t * 0.025, Math.sin(t * 0.3) * 0.035);
        const k = (t * 0.45) % 1;
        rip.scale.setScalar(12 + k * 34); rip.material.opacity = (1 - k) * 0.36;
        for (const f of koiList) {
          const a = t * f.spd + f.ph;
          f.m.position.set(Math.cos(a) * f.rx, 1.9, Math.sin(a) * f.rz);
          f.m.rotation.y = -a - Math.PI / 2;
          f.tail.rotation.y = Math.sin(t * 9 + f.ph) * 0.45;
        }
      });
    } else if (kind === "bench") {
      // Handcrafted 3D Voxel Royal Timber & Wrought-Iron Garden Bench (slatted seat, armrests & stone plinths)
      const bg = new T.Group();
      for (const sx of [-28, 28]) {
        blk(bg, sx, 0, 10, 22, 0, 12, "#8a857a");
        blk(bg, sx, 0, 5, 22, 12, 9, "#2d333d"); // wrought-iron armrest frame
      }
      // Slatted warm oak seat planks
      for (const sz of [-6, 0, 6]) blk(bg, 0, sz, 72, 4.5, 12, 3, "#8a5d38");
      // Slatted oak backrest
      blk(bg, 0, -9, 72, 3.5, 18, 4.5, "#744c2d");
      blk(bg, 0, -9, 72, 3.5, 24, 4.5, "#8a5d38");
      bg.position.set(x, 0, z);
      g.add(bg);
      addContact(g, x, z, 40, 16, 0.48);

      // Hero-Specific Gathering Aura & Particles when sitting on the bench (10 unique hero themes)
      const benchAura = glowSprite("#ffe48c", 0, 120);
      benchAura.position.set(x, 26, z + 2);
      g.add(benchAura);
      const benchFlies = [];
      for (let fi = 0; fi < 18; fi++) {
        const sp = glowSprite("#ffffff", 0, 12 + (fi % 4) * 3.5);
        sp.position.set(x, 22, z);
        g.add(sp);
        benchFlies.push({
          sp,
          baseS: 12 + (fi % 4) * 3.5,
          r: 22 + (fi % 6) * 8.5,
          h: 14 + (fi % 5) * 9.5,
          spd: (fi % 2 ? 1 : -1) * (0.65 + (fi % 5) * 0.16),
          ph: fi * 1.13,
          idx: fi,
          wake: (fi / 18) * 0.72
        });
      }
      let benchGather = 0, lastBenchT = 0, lastBenchHero = "";
      animated.push((t) => {
        const dtB = lastBenchT ? Math.min(0.1, Math.max(0, t - lastBenchT)) : 0.016;
        lastBenchT = t;
        const b = hubState.bench;
        const sitting = !!(b && b.sitting);
        const hId = b?.hero || "den";
        const th = (typeof BENCH_THEMES !== "undefined" && BENCH_THEMES[hId]) || { aura: "#ffe48c", cols: ["#fff08c", "#ffbe55", "#8cf7e8"], mode: "orbit" };
        if (hId !== lastBenchHero) {
          lastBenchHero = hId;
          benchAura.material.color.set(th.aura);
          for (const f of benchFlies) f.sp.material.color.set(th.cols[f.idx % th.cols.length]);
        }
        benchGather += ((sitting ? 1 : 0) - benchGather) * Math.min(1, dtB * (sitting ? 0.55 : 2.2));
        const giftAge = b ? (t - (b.lastGiftAt ?? -99)) : 99;
        const giftPulse = giftAge >= 0 && giftAge < 1.4 ? Math.sin((1 - giftAge / 1.4) * Math.PI) : 0;
        benchAura.material.opacity = benchGather * (0.24 + 0.08 * Math.sin(t * 2.2) + giftPulse * 0.36);
        const auraS = 110 + benchGather * 36 + giftPulse * 55;
        benchAura.scale.set(auraS, auraS, 1);
        const m = th.mode;
        for (const f of benchFlies) {
          const vis = Math.max(0, Math.min(1, (benchGather - f.wake) / 0.28));
          if (vis <= 0.01) { f.sp.visible = false; continue; }
          f.sp.visible = true;
          let px, py, pz, opMod = 0.65 + 0.35 * Math.sin(t * 5.2 + f.ph);
          if (m === "snow") {
            const fall = 1 - ((t * 0.28 + f.ph * 0.17) % 1);
            const drift = Math.sin(t * 1.6 + f.ph) * 14;
            px = x + Math.cos(f.ph * 2.1) * f.r + drift;
            py = 8 + fall * 58 + giftPulse * 14;
            pz = z + Math.sin(f.ph * 2.1) * f.r * 0.65;
          } else if (m === "rise" || m === "bubble") {
            const lift = (t * (m === "rise" ? 0.55 : 0.38) + f.ph * 0.19) % 1;
            const wob = Math.sin(t * (m === "rise" ? 4.5 : 2.8) + f.ph) * (m === "rise" ? 9 : 6);
            px = x + Math.cos(f.ph * 1.9) * (f.r * 0.85) + wob;
            py = 10 + lift * 56 + giftPulse * 16;
            pz = z + Math.sin(f.ph * 1.9) * (f.r * 0.55);
            opMod = Math.sin(lift * Math.PI) * 0.95;
          } else if (m === "swirl" || m === "swoop") {
            const a = t * (m === "swirl" ? 2.4 : 1.9) * Math.sign(f.spd) + f.ph;
            const rad = (f.r * (m === "swoop" ? 1.15 : 0.95)) * (1.35 - 0.35 * vis) + giftPulse * 16;
            px = x + Math.cos(a) * rad;
            py = f.h + Math.sin(a * 2 + f.ph) * 10 + giftPulse * 16;
            pz = z + Math.sin(a) * rad * 0.65;
          } else if (m === "sparks") {
            const a = t * 1.45 * Math.sign(f.spd) + f.ph;
            const snap = Math.round(a * 4) / 4;
            const rad = f.r * (1.3 - 0.3 * vis) + (Math.sin(t * 9 + f.ph) > 0.6 ? 8 : 0) + giftPulse * 14;
            px = x + Math.cos(snap) * rad;
            py = f.h + Math.sin(t * 6 + f.ph) * 5 + giftPulse * 14;
            pz = z + Math.sin(snap) * rad * 0.65;
            opMod = 0.55 + 0.45 * Math.abs(Math.sin(t * 11 + f.ph));
          } else if (m === "moon") {
            const a = t * 0.72 + f.ph;
            const rad = (34 + (f.idx % 3) * 12) + giftPulse * 14;
            px = x + Math.cos(a) * rad;
            py = 22 + Math.sin(a) * 14 + Math.sin(t * 2 + f.ph) * 5 + giftPulse * 16;
            pz = z + Math.sin(a) * rad * 0.62;
          } else if (m === "wisp") {
            const a = t * 0.52 * Math.sign(f.spd) + f.ph;
            const rad = f.r * 1.05 + Math.sin(t * 0.9 + f.ph) * 10 + giftPulse * 14;
            px = x + Math.cos(a) * rad;
            py = 18 + Math.sin(t * 1.5 + f.ph) * 14 + giftPulse * 16;
            pz = z + Math.sin(a) * rad * 0.7;
          } else {
            const a = t * f.spd + f.ph;
            const rad = f.r * (1.55 - 0.55 * vis) + Math.sin(t * 1.4 + f.ph) * 6 + giftPulse * 14;
            px = x + Math.cos(a) * rad;
            py = f.h + Math.sin(t * 2.3 + f.ph) * 7 + giftPulse * 18;
            pz = z + Math.sin(a) * rad * 0.68;
          }
          f.sp.position.set(px, py, pz);
          const sc = f.baseS * (0.65 + 0.35 * vis + giftPulse * 0.55);
          f.sp.scale.set(sc, sc, 1);
          f.sp.material.opacity = vis * opMod;
        }
      });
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
  // 9. ROYAL GARDEN: MYTHIC ANCIENT-TREE-ENCIRCLED GRAND FOUNTAIN SANCTUARY, 3D VOXEL TREES, FLOWERBEDS & LANTERNS
  // ============================================================================
  {
    // MYTHIC LIVING-CATHEDRAL FOUNTAIN at (960, 1620) — matches HUB.solids [882,1542,156,156]
    // Open-center grand crystal-and-gold spring fountain (100% visible from top-down camera!)
    // ENCIRCLED by 4 colossal ancient gnarled trees at the 4 diagonal corners whose sweeping
    // luminous boughs & golden fairy lanterns arch around the glowing central sun-crystal!
    const mg = new T.Group();

    // 1) Grand Octagonal Carved Marble & Antique-Gold Fountain Basin (r=84)
    const rimWall = new T.Mesh(new T.CylinderGeometry(84, 88, 13, 8, 1, true), getMat("#58626e"));
    rimWall.position.y = 6.5; rimWall.castShadow = rimWall.receiveShadow = true; mg.add(rimWall);
    const rimLip = new T.Mesh(new T.TorusGeometry(82, 5.4, 6, 8), getMat("#c4c9c7"));
    rimLip.rotation.x = Math.PI / 2; rimLip.position.y = 13.2; rimLip.castShadow = rimLip.receiveShadow = true; mg.add(rimLip);
    const goldRim = new T.Mesh(new T.TorusGeometry(82, 1.8, 6, 8), getMat("#e0b858"));
    goldRim.rotation.x = Math.PI / 2; goldRim.position.y = 17.8; mg.add(goldRim);

    // Radiant turquoise-emerald spring water + rotating golden sacred rune circle shining through the water!
    const springWater = new T.Mesh(
      new T.CircleGeometry(78, 24),
      new T.MeshLambertMaterial({ map: TX.water, color: "#4ed2de", emissive: "#12687a", emissiveIntensity: 0.48 })
    );
    springWater.rotation.x = -Math.PI / 2; springWater.position.y = 11.2; springWater.receiveShadow = true; mg.add(springWater);
    let waterRune = null;
    if (img.p_runecircle) {
      waterRune = new T.Mesh(
        new T.PlaneGeometry(132, 132),
        new T.MeshBasicMaterial({ map: tx("p_runecircle"), color: "#ffe48a", transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending })
      );
      waterRune.rotation.x = -Math.PI / 2; waterRune.position.y = 11.5; waterRune.userData._dyn = true; mg.add(waterRune);
    }

    // 2) Open-Center Grand 2-Tier Crystal Spire & Levitating Firefly Sun-Crystal (100% unobstructed from above!)
    const ped1 = new T.Mesh(new T.CylinderGeometry(28, 34, 14, 8), getMat("#4e5866"));
    ped1.position.y = 14; ped1.castShadow = ped1.receiveShadow = true; mg.add(ped1);
    const ped1Gold = new T.Mesh(new T.TorusGeometry(28, 2.4, 6, 8), getMat("#e0b858"));
    ped1Gold.rotation.x = Math.PI / 2; ped1Gold.position.y = 21.5; mg.add(ped1Gold);
    const ped2 = new T.Mesh(new T.CylinderGeometry(16, 22, 12, 8), getMat("#6a7585"));
    ped2.position.y = 27; ped2.castShadow = true; mg.add(ped2);
    const ped2Gold = new T.Mesh(new T.TorusGeometry(16, 2, 6, 8), getMat("#f0cb6e"));
    ped2Gold.rotation.x = Math.PI / 2; ped2Gold.position.y = 33.5; mg.add(ped2Gold);

    // Levitating Colossal Golden Firefly Sun-Crystal + Triple Orbiting Astrolabe Rings + Skyward Sacred Light Pillar!
    const centerCrystal = putMesh(mg, octGeo, getMat("#fff6bd", { emissive: "#ffc43d", ei: 1.0 }), 0, 58, 0, 13, 22, 13, false, false);
    centerCrystal.userData._dyn = true;
    const astro1 = new T.Mesh(new T.TorusGeometry(27, 2.2, 6, 24), getMat("#f5d478", { emissive: "#d9a028", ei: 0.65 }));
    astro1.rotation.x = Math.PI / 2; astro1.position.y = 58; astro1.userData._dyn = true; mg.add(astro1);
    const astro2 = new T.Mesh(new T.TorusGeometry(20, 1.6, 6, 20), getMat("#8cf5ff", { emissive: "#28c8e8", ei: 0.72 }));
    astro2.rotation.x = 0.72; astro2.position.y = 58; astro2.userData._dyn = true; mg.add(astro2);
    const astro3 = new T.Mesh(new T.TorusGeometry(33, 1.4, 6, 24), getMat("#ffe89c", { emissive: "#e8aa30", ei: 0.55 }));
    astro3.rotation.x = -0.55; astro3.position.y = 58; astro3.userData._dyn = true; mg.add(astro3);
    // Radiant Skyward Sacred Light Pillar ascending from the crystal into the heavens!
    const beamMat = new T.MeshBasicMaterial({ color: "#ffe99e", transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const skyBeam = new T.Mesh(new T.CylinderGeometry(16, 6, 170, 16, 1, true), beamMat);
    skyBeam.position.y = 128; skyBeam.renderOrder = 4; skyBeam.userData._dyn = true; mg.add(skyBeam);
    const innerBeamMat = new T.MeshBasicMaterial({ color: "#9cf6ff", transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const innerBeam = new T.Mesh(new T.CylinderGeometry(6, 3, 165, 12, 1, true), innerBeamMat);
    innerBeam.position.y = 126; innerBeam.renderOrder = 4; innerBeam.userData._dyn = true; mg.add(innerBeam);
    const centerHalo = glowSprite("#ffe082", 118);
    centerHalo.position.set(0, 60, 0); centerHalo.material.opacity = 0.62; mg.add(centerHalo);

    // 8 Sparkling Arcing Water Jets spraying from the central spire out into the spring pool!
    const jets = [];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const cx = Math.cos(a), cz = Math.sin(a);
      const jet = putMesh(mg, cyl8, getMat("#c2f8ff", { basic: true, op: 0.82 }), cx * 36, 22, cz * 36, 2.5, 28, 2.5, false, false);
      jet.rotation.z = -cx * 0.68; jet.rotation.x = cz * 0.68;
      jet.userData._dyn = true;
      jets.push(jet);
    }
    // 4 Cardinal Ceremonial Stone & Gold Fire Braziers on N/S/E/W rims (keeping sightlines wide open!)
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const bx = Math.cos(a) * 82, bz = Math.sin(a) * 82;
      blk(mg, bx, bz, 15, 15, 0, 19, "#66707a");
      blk(mg, bx, bz, 17, 17, 19, 3, "#d9ad52");
      blk(mg, bx, bz, 12, 12, 22, 5, "#2b2420");
      blk(mg, bx, bz, 9, 9, 26, 2.5, "#ff8828", { emissive: "#ff5500", ei: 0.92 });
      addFlame(mg, bx, 31, bz, 0.95, "#ffbe55", "#fff5c8", 40);
    }
    // Gentle expanding ripples strictly inside the spring pool
    const fRip1 = new T.Mesh(new T.RingGeometry(0.9, 1, 28), new T.MeshBasicMaterial({ color: "#d6faff", transparent: true, opacity: 0.48, depthWrite: false }));
    const fRip2 = new T.Mesh(new T.RingGeometry(0.9, 1, 28), new T.MeshBasicMaterial({ color: "#d6faff", transparent: true, opacity: 0.48, depthWrite: false }));
    fRip1.rotation.x = fRip2.rotation.x = -Math.PI / 2; fRip1.position.y = fRip2.position.y = 11.7;
    mg.add(fRip1, fRip2);

    // 3) 4 COLOSSAL ANCIENT GUARDIAN TREES ENCIRCLING THE FOUNTAIN AT THE 4 DIAGONAL CORNERS (NE, NW, SE, SW)!
    // Sweeping gnarled roots hug the stone basin; massive trunks rise outside the pool;
    // arching ancient boughs & luminous emerald-gold-sakura canopies form a living cathedral ring!
    const canopyG = new T.Group();
    const barkD = "#331e14", barkM = "#4c2e1d", barkH = "#66402a";
    const leafPal = ["#183b26", "#295e37", "#428547", "#6fb85c"];
    for (let c = 0; c < 4; c++) {
      const a = c * Math.PI / 2 + Math.PI / 4;
      const dx = Math.cos(a), dz = Math.sin(a);
      const tx = dx * 76, tz = dz * 76; // rooted firmly on the 4 diagonal corners of the fountain rim!

      // Gnarled ancient roots gripping the stone basin rim & plunging into the water
      blk(mg, tx, tz, 22, 22, 0, 22, barkD);
      blk(mg, tx - dx * 12, tz - dz * 12, 13, 13, 8 + c * 0.4, 15, barkM);
      blk(mg, tx + dx * 10, tz + dz * 10, 12, 12, 0, 11 + c * 0.3, barkD);
      // Side root tendrils hugging the octagonal rim
      const px = -dz, pz = dx;
      for (const s of [-1, 1]) {
        blk(mg, tx + px * s * 15, tz + pz * s * 15, 10, 10, 4 + c * 0.3, 12, barkM);
      }
      // Massive leaning ancient trunk rising majestically & curving slightly inward over the spring!
      blk(mg, tx, tz, 19, 19, 20, 26, barkM);
      blk(mg, tx - dx * 5, tz - dz * 5, 16, 16, 44, 26, barkM);
      blk(mg, tx - dx * 12, tz - dz * 12, 13, 13, 68, 22, barkH);
      // Glowing golden rune sap crystals embedded in each ancient trunk facing the fountain!
      blk(mg, tx - dx * 10, tz - dz * 10, 3.5, 3.5, 36 + c * 2, 10, "#ffe082", { emissive: "#ffae30", ei: 0.9 });

      // Grand arching bough reaching gracefully inward toward the central crystal (forming a living dome frame!)
      blk(canopyG, tx - dx * 24, tz - dz * 24, 11, 11, 86 + c * 1.4, 10, barkH);
      blk(canopyG, tx - dx * 36, tz - dz * 36, 8.5, 8.5, 94 + c * 1.4, 8, barkH);

      // Lush sweeping 3D pixel-voxel ancient canopy with woven side-boughs framing the open cathedral center!
      const cx0 = tx - dx * 10, cz0 = tz - dz * 10;
      blk(canopyG, cx0, cz0, 52, 46, 84 + c * 2.1, 22, leafPal[0]);
      blk(canopyG, cx0 + dx * 14, cz0 + dz * 14, 40, 38, 92 + c * 2.2, 20, leafPal[1]);
      blk(canopyG, cx0 - dx * 14, cz0 - dz * 14, 38, 36, 98 + c * 2.3, 19, leafPal[1]);
      blk(canopyG, cx0 + px * 22, cz0 + pz * 22, 34, 32, 95 + c * 2.1, 18, leafPal[1]);
      blk(canopyG, cx0 - px * 22, cz0 - pz * 22, 34, 32, 101 + c * 2.2, 18, leafPal[2]);
      blk(canopyG, cx0 - dx * 4, cz0 - dz * 4, 36, 34, 114 + c * 2.3, 16, leafPal[2]);
      blk(canopyG, cx0 - dx * 6, cz0 - dz * 6, 20, 18, 129 + c * 2.1, 10, leafPal[3]);
      // Radiant golden, sakura & aquamarine sacred blossoms crowning each ancient tree!
      blk(canopyG, cx0 - dx * 18, cz0 - dz * 18, 12, 12, 117 + c * 2.4, 7.5, "#ffe68c", { emissive: "#e8b438", ei: 0.45 });
      blk(canopyG, cx0 + px * 14, cz0 + pz * 14, 11, 11, 123 + c * 2.2, 7, "#f7b5ce", { emissive: "#e07aa0", ei: 0.35 });
      blk(canopyG, cx0 - px * 14, cz0 - pz * 14, 10, 10, 120 + c * 2.3, 6.5, "#9cf5d8", { emissive: "#48d8b8", ei: 0.32 });
      // Cascading luminous golden willow strands hanging from the outer boughs
      for (const s of [-1, 1]) {
        blk(canopyG, cx0 + px * s * 28, cz0 + pz * s * 28, 2.2, 2.2, 54 + c * 2, 38, "#d9b85c", { emissive: "#c9962c", ei: 0.35 });
      }

      // Hanging Golden Fairy Lantern suspended from the inward-arching bough over the spring water!
      const lx = tx - dx * 36, lz = tz - dz * 36;
      blk(canopyG, lx, lz, 2.4, 2.4, 66, 28, "#4a7840");
      blk(canopyG, lx, lz, 10, 10, 56, 11, "#ffe48a", { emissive: "#ffae34", ei: 0.96 });
      blk(canopyG, lx, lz, 12, 12, 67, 2.5, "#3b2415");
      addFlame(canopyG, lx, 61.5, lz, 0.52, "#ffc866", "#fff8d6", 34);
    }

    // Double Grand Luminous Golden Halo Arches connecting all 4 ancient boughs high above the open fountain center!
    const catHalo = new T.Mesh(
      new T.TorusGeometry(62, 2.8, 6, 32),
      getMat("#ffe896", { emissive: "#ebad32", ei: 0.72 })
    );
    catHalo.rotation.x = Math.PI / 2;
    catHalo.position.y = 108;
    canopyG.add(catHalo);
    const catHalo2 = new T.Mesh(
      new T.TorusGeometry(46, 1.6, 6, 28),
      getMat("#9cf6ff", { emissive: "#38c8e8", ei: 0.55 })
    );
    catHalo2.rotation.x = Math.PI / 2;
    catHalo2.position.y = 122;
    canopyG.add(catHalo2);

    markDynamic(canopyG);
    mg.add(canopyG);
    registerOccluder(canopyG, 0.25, 22);

    // 32 Golden, Turquoise & Blossom Fireflies spiralling grandly around the living cathedral fountain & skyward beam!
    const monMotes = [];
    for (let i = 0; i < 32; i++) {
      const col = i % 3 === 0 ? "#7cf2ff" : i % 3 === 1 ? "#ffe680" : "#ffd0e2";
      const m = putMesh(mg, octGeo, getMat(col, { basic: true }), 0, 40, 0, 2.8, 2.8, 2.8, false, false);
      m.userData._dyn = true;
      monMotes.push({ m, a: i * (Math.PI * 2 / 32), r: 22 + (i % 7) * 14, ph: i / 32 });
    }
    mg.position.set(960, 0, 1620);
    mg.scale.setScalar(1.56);
    g.add(mg);
    animated.push(t => {
      const k1 = (t * 0.5) % 1, k2 = (t * 0.5 + 0.5) % 1;
      fRip1.scale.setScalar(26 + k1 * 48); fRip1.material.opacity = (1 - k1) * 0.48;
      fRip2.scale.setScalar(26 + k2 * 48); fRip2.material.opacity = (1 - k2) * 0.48;
      jets.forEach((j, i) => { j.scale.y = 26 + Math.sin(t * 9 + i) * 3; });
      if (waterRune) waterRune.rotation.z = t * 0.09;
      centerCrystal.position.y = 58 + Math.sin(t * 2.2) * 3.8;
      centerCrystal.rotation.y = t * 0.9;
      astro1.rotation.z = t * 0.65;
      astro2.rotation.y = -t * 0.9;
      astro3.rotation.z = -t * 0.45;
      catHalo.rotation.z = -t * 0.22;
      catHalo2.rotation.z = t * 0.34;
      beamMat.opacity = 0.14 + 0.05 * Math.sin(t * 2.1);
      innerBeamMat.opacity = 0.16 + 0.06 * Math.cos(t * 2.7);
      centerHalo.material.opacity = 0.52 + 0.16 * Math.sin(t * 2.8);
      for (const s of monMotes) {
        const ang = t * 0.5 + s.a;
        s.m.position.set(Math.cos(ang) * s.r, 18 + ((t * 18 + s.ph * 145) % 145), Math.sin(ang) * s.r);
        s.m.scale.setScalar(0.9 + 0.45 * Math.sin(t * 5.2 + s.a));
      }
    });

    // TRUE 3D PIXEL-VOXEL SAKURA & ROYAL OAK TREES (sculpted trunks, roots, branches & layered voxel foliage matching Người Gác Đèn!)
    function gardenTree(x, z, kind, scale, occ) {
      const sakura = kind === "sakura";
      const s = scale;
      const seed = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      const rotBase = seed * Math.PI * 2;
      const trunkG = new T.Group();
      const barkDark = sakura ? "#3a2220" : "#3a2518";
      const barkMid  = sakura ? "#52322e" : "#543724";
      const barkHi   = sakura ? "#68423d" : "#6b482f";

      // Flared 3D voxel roots & mossy base stones
      for (let i = 0; i < 4; i++) {
        const a = rotBase + i * Math.PI / 2 + 0.3;
        blk(trunkG, Math.cos(a) * 10 * s, Math.sin(a) * 10 * s, 9 * s, 9 * s, 0, 7 * s, barkDark);
      }
      // Sturdy stepped 3D voxel trunk + upper branches
      blk(trunkG, 0, 0, 15 * s, 15 * s, 0, 24 * s, barkMid);
      blk(trunkG, 1.5 * s, -1 * s, 12 * s, 12 * s, 22 * s, 28 * s, barkMid);
      blk(trunkG, -1.5 * s, 1 * s, 9 * s, 9 * s, 44 * s, 18 * s, barkHi);
      for (let i = 0; i < 3; i++) {
        const a = rotBase + i * Math.PI * 2 / 3;
        const bx = Math.cos(a) * 14 * s, bz = Math.sin(a) * 14 * s;
        blk(trunkG, bx, bz, 8 * s, 8 * s, 46 * s, 10 * s, barkDark);
      }
      trunkG.position.set(x, 0, z);
      g.add(trunkG);

      // Multi-tiered 3D voxel-pixel foliage canopy (4 shaded tones, natural asymmetric silhouettes!)
      const canopyG = new T.Group();
      const pal = sakura
        ? ["#8c3d5d", "#c8668d", "#ef9fbc", "#ffdce9"]
        : ["#21402a", "#326439", "#4c8a47", "#74b258"];

      // Lower shadow foliage skirt (5 overlapping lobes, each with strictly unique y & topY -> zero z-fighting!)
      for (let i = 0; i < 5; i++) {
        const a = rotBase + i * Math.PI * 2 / 5;
        const distR = (22 + ((i * 7) % 6)) * s;
        const w = (30 + (i % 3) * 4.5) * s, d = (27 + ((i + 1) % 3) * 4.5) * s;
        const y0 = (50 + i * 1.7) * s, h = (17 + ((i * 3) % 5) * 1.4) * s;
        blk(canopyG, Math.cos(a) * distR, Math.sin(a) * distR, w, d, y0, h, pal[0]);
      }
      // Mid-tier lush volumetric foliage clusters (6 sculpted lobes, strictly distinct elevations & heights)
      for (let i = 0; i < 6; i++) {
        const a = rotBase + 0.35 + i * Math.PI / 3;
        const distR = (18 + ((i * 5) % 7)) * s;
        const w = (31 + (i % 3) * 3.8) * s, d = (28.5 + ((i + 2) % 3) * 3.8) * s;
        const y0 = (64 + i * 1.9) * s, h = (18.5 + ((i * 5) % 6) * 1.15) * s;
        blk(canopyG, Math.cos(a) * distR, Math.sin(a) * distR, w, d, y0, h, pal[1]);
      }
      // Upper sunlit crown clusters (4 layered lobes, each strictly staggered in y & h)
      for (let i = 0; i < 4; i++) {
        const a = rotBase + 0.7 + i * Math.PI / 2;
        const distR = (12 + (i % 2) * 4.5) * s;
        const y0 = (81 + i * 2.1) * s, h = (14.5 + i * 1.3) * s;
        blk(canopyG, Math.cos(a) * distR, Math.sin(a) * distR, (25 + i * 0.8) * s, (23 + (3 - i) * 0.8) * s, y0, h, pal[2]);
      }
      // Sunlit central crown cap & crisp pixel blossom/leaf highlight tufts (strictly above upper lobes)
      blk(canopyG, 0, -2 * s, 29 * s, 27 * s, 91.5 * s, 13.5 * s, pal[2]);
      blk(canopyG, -3 * s, -3 * s, 17 * s, 15 * s, 104.5 * s, 7.5 * s, pal[3]);
      for (let i = 0; i < 5; i++) {
        const a = rotBase + i * 1.25;
        const rr = (16 + (i % 3) * 6.5) * s;
        blk(canopyG, Math.cos(a) * rr, Math.sin(a) * rr, 8.5 * s, 8.5 * s, (93 + i * 2.2) * s, 5.5 * s, pal[3]);
      }
      // Delicate drooping blossom clusters under sakura canopy
      if (sakura) {
        for (let i = 0; i < 4; i++) {
          const a = rotBase + i * Math.PI / 2 + 0.5;
          blk(canopyG, Math.cos(a) * 32 * s, Math.sin(a) * 30 * s, 7 * s, 7 * s, (44 + i * 1.3) * s, 7.5 * s, pal[2]);
        }
      }

      canopyG.position.set(x, 0, z);
      g.add(canopyG);
      addContact(g, x, z, 42 * s, 32 * s, 0.44);
      if (occ) {
        markDynamic(canopyG);
        registerOccluder(canopyG, 0.28, 12);
        // Gentle breeze sway on playable-area canopies
        const ph = x * 0.017 + z * 0.011;
        animated.push(t => {
          canopyG.rotation.z = Math.sin(t * 1.15 + ph) * 0.016;
          canopyG.rotation.x = Math.cos(t * 0.9 + ph) * 0.012;
        });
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

    // Sculpted 3D Voxel Stone-Edged Flowerbeds framing the fountain plaza & garden corners
    function buildFlowerbed(fx, fz, idx) {
      const fb = new T.Group();
      blk(fb, 0, 0, 32, 24, 0, 4, "#8a857a");
      blk(fb, 0, 0, 26, 18, 3, 2, "#4a3322");
      blk(fb, -5, -2, 13, 11, 4.5, 6.5, "#2f5e34");
      blk(fb, 6, 1, 12, 11, 4.5, 7.5, "#3e753f");
      blk(fb, 0, 3, 14, 9, 5, 5.5, "#4d8a49");
      const cols = [["#f79ec0", "#ffe484"], ["#c99cff", "#ffe484"], ["#8ce0ff", "#f7a8c8"], ["#ffb07a", "#fff0a8"]][idx % 4];
      for (const [bx, bz, h, c] of [[-7, -3, 11, cols[0]], [5, -2, 12, cols[1]], [0, 4, 10.5, cols[0]], [8, 4, 10, cols[1]], [-2, -4, 11.5, cols[1]]]) {
        blk(fb, bx, bz, 4.5, 4.5, h, 3.5, c);
      }
      fb.position.set(fx, 0, fz);
      g.add(fb);
      addContact(g, fx, fz, 18, 14, 0.34);
    }
    [
      [818, 1215], [1102, 1215], [818, 1390], [1102, 1390],
      [818, 1845], [1102, 1845], [818, 2060], [1102, 2060],
      [1350, 1210], [1760, 1200], [1360, 1410], [1790, 1430],
      [140, 1525], [560, 1525], [1390, 1835], [1780, 1835]
    ].forEach(([fx, fz], i) => buildFlowerbed(fx, fz, i));

    // Handcrafted 3D Pixel-Voxel Archery Range Bullseye Targets (angled SW so bullseye faces read clearly in 2.5D!)
    [[1296, 1786], [1265, 1905], [1265, 2020]].forEach(([txp, tz], idx) => {
      const tg = new T.Group();
      // Sturdy 3D oak A-frame tripod stand (2 front legs, rear support strut & crossbeam)
      const legL = blk(tg, -2, -10, 4, 4, 0, 26, "#543520"); legL.rotation.x = 0.16;
      const legR = blk(tg, -2, 10, 4, 4, 0, 26, "#543520"); legR.rotation.x = -0.16;
      const legB = blk(tg, 11, 0, 4, 4, 0, 25, "#3f2616"); legB.rotation.z = 0.34;
      blk(tg, -1, 0, 4.5, 22, 11, 3.2, "#6b452a");
      // Woven straw target drum tilted slightly back for crisp top-down 2.5D readability
      const board = new T.Group();
      board.position.set(0, 26, 0);
      board.rotation.z = -0.32;
      blk(board, 2, 0, 7, 26, -13, 26, "#caa256");   // thick straw drum backing
      blk(board, -1.8, 0, 1.2, 23, -11.5, 23, "#f5efe0"); // outer white ring
      blk(board, -2.7, 0, 1.2, 17, -8.5, 17, "#c92a34");  // red ring
      blk(board, -3.6, 0, 1.2, 11, -5.5, 11, "#f5efe0");  // inner white ring
      blk(board, -4.5, 0, 1.2, 5.5, -2.75, 5.5, "#a81924"); // bullseye center
      // 1-2 voxel arrows stuck cleanly into the target!
      const arr1 = new T.Group();
      blk(arr1, -6, 0, 12, 1.5, -0.75, 1.5, "#7d5332");
      blk(arr1, -12, 0, 3.5, 3.2, -1.6, 3.2, "#f5efe0"); // fletching
      arr1.position.set(-4, idx === 1 ? 0 : 3, idx === 0 ? -2 : 2);
      arr1.rotation.z = 0.12;
      board.add(arr1);
      if (idx !== 2) {
        const arr2 = new T.Group();
        blk(arr2, -6, 0, 11, 1.4, -0.7, 1.4, "#7d5332");
        blk(arr2, -11.5, 0, 3.2, 3, -1.5, 3, "#e86452");
        arr2.position.set(-4, -4, -3);
        arr2.rotation.z = -0.08;
        board.add(arr2);
      }
      tg.add(board);
      tg.position.set(txp, 0, tz);
      tg.rotation.y = 1.05; // angle SW toward camera so bullseye rings & arrows read cleanly!
      g.add(tg);
      addContact(g, txp, tz, 16, 14, 0.45);
    });

    // Unified Carved 3D Voxel Royal Stone Garden Lanterns (warm amber glow matching castle & avenue lamps!)
    function buildGardenLantern(x, z, hasLight = false) {
      const lg = new T.Group();
      blk(lg, 0, 0, 16, 16, 0, 6, "#6e737a");
      blk(lg, 0, 0, 10, 10, 6, 16, "#878c92");
      blk(lg, 0, 0, 14, 14, 22, 3, "#a8a397");
      blk(lg, 0, 0, 9, 9, 25, 11, "#ffd47e", { emissive: "#ffae42", ei: 0.85 });
      for (const sx of [-5, 5]) for (const sz of [-5, 5]) blk(lg, sx, sz, 2.2, 2.2, 25, 11, "#4e535c");
      blk(lg, 0, 0, 18, 18, 36, 4, "#6a6f78");
      blk(lg, 0, 0, 12, 12, 40, 4, "#858a92");
      blk(lg, 0, 0, 5, 5, 44, 3, "#cfa856"); // golden finial
      addFlame(lg, 0, 31, 0, 0.48, "#ffbf5e", "#fff4c6", 32);
      lg.position.set(x, 0, z);
      g.add(lg);
      addContact(g, x, z, 12, 10, 0.45);
      if (hasLight) addLight(x, 42, z, "#ffc97a", 95, 320, 0, 0.06, "garden");
    }
    buildGardenLantern(828, 1310, false);
    buildGardenLantern(1092, 1310, false);
    buildGardenLantern(828, 1965, true);
    buildGardenLantern(1092, 1965, false);
    buildGardenLantern(655, 1555, false);
    buildGardenLantern(1265, 1555, true);

    // Grand Castle Entrance 3D Pixel-Voxel Twin-Arm Royal Streetlamps (flanking the gatehouse at z=1128)
    for (const lx of [792, 1128]) {
      const eg = new T.Group();
      blk(eg, 0, 0, 18, 18, 0, 8, "#5d6470");
      blk(eg, 0, 0, 12, 12, 8, 6, "#2c323d");
      blk(eg, 0, 0, 10, 10, 14, 3, "#d4a652");
      blk(eg, 0, 0, 5.5, 5.5, 17, 56, "#222832");
      blk(eg, 0, 0, 8, 8, 44, 3, "#cfa652");
      blk(eg, 0, 0, 32, 4, 69, 4, "#2a303c"); // twin horizontal crossbar
      blk(eg, 0, 0, 7, 7, 73, 5, "#e0b858"); // golden crown finial
      for (const sx of [-13, 13]) {
        blk(eg, sx, 0, 2, 2, 65, 4, "#3b424d");
        blk(eg, sx, 0, 11, 11, 63, 2.5, "#232933");
        blk(eg, sx, 0, 8.5, 8.5, 52.5, 10.5, "#ffe08a", { emissive: "#ffae42", ei: 0.9 });
        blk(eg, sx, 0, 9.5, 9.5, 50.5, 2, "#c99b49");
        addFlame(eg, sx, 58, 0, 0.45, "#ffc566", "#fff5cc", 28);
      }
      eg.position.set(lx, 0, 1128);
      g.add(eg);
      addContact(g, lx, 1128, 14, 12, 0.48);
      addLight(lx, 76, 1128, "#ffcf82", 120, 380, 0, 0.06, "garden");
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
  // 10. EXPANDABLE 6-PLOT HERB FARM (LOCKED / UNLOCKED / 3 GROWTH STAGES), FISHING BOBBER & HUB NPCs
  // ============================================================================
  const herbFigs = hubState.herbs.map((h, idx) => {
    const root = new T.Group();
    root.position.set(h.x, 0, h.y);

    // A) LOCKED PLOT VISUAL: Wild mossy grass patch + rustic stakes + wooden fence rails + lock signpost
    const lockedG = new T.Group();
    blk(lockedG, 0, 0, 104, 82, 0, 3, "#3c5432");
    blk(lockedG, 0, 0, 96, 74, 2.5, 1.8, "#4b693c");
    // Wild weed tufts
    for (const [wx, wz, wh] of [[-32, -20, 7], [28, -18, 6], [-24, 22, 8], [30, 18, 6.5], [0, -24, 6]]) {
      blk(lockedG, wx, wz, 10, 10, 4, wh, "#335931");
      blk(lockedG, wx + 2, wz - 1, 6, 6, 4 + wh, 3.5, "#4d7c43");
    }
    // 4 corner stakes + perimeter rustic rail bars
    for (const sx of [-50, 50]) for (const sz of [-39, 39]) blk(lockedG, sx, sz, 6, 6, 0, 15, "#593b24");
    for (const sz of [-39, 39]) blk(lockedG, 0, sz, 102, 3, 10, 3, "#6e4b2f");
    for (const sx of [-50, 50]) blk(lockedG, sx, 0, 3, 80, 10, 3, "#6e4b2f");
    // Central wooden unlock signpost (gold emblem lights up when this is the next unlockable plot!)
    blk(lockedG, 0, 0, 5, 5, 0, 22, "#4d311d");
    blk(lockedG, 0, 2, 22, 4, 15, 13, "#7a5233");
    const goldSign = blk(lockedG, 0, 4.5, 10, 2, 18, 8, "#e6bd5c", { emissive: "#c9962c", ei: 0.45 });
    const ironSign = blk(lockedG, 0, 4.5, 10, 2, 18, 8, "#7e858c");
    const buyHalo = glowSprite("#ffe082", 34); buyHalo.position.set(0, 23, 4); buyHalo.material.opacity = 0.35; lockedG.add(buyHalo);
    root.add(lockedG);

    // B) UNLOCKED PLOT VISUAL: Weathered oak raised border + 4 stakes + 3 tilled soil furrows
    const unlockedG = new T.Group();
    blk(unlockedG, 0, 0, 108, 86, 0, 8, "#6a472c");
    blk(unlockedG, 0, 0, 112, 90, 7, 2.2, "#875d3b");
    for (const sx of [-52, 52]) for (const sz of [-41, 41]) blk(unlockedG, sx, sz, 6.5, 6.5, 0, 13, "#4f321d");
    blk(unlockedG, 0, 0, 96, 74, 5, 3.8, "#3a2518");
    for (const fz of [-21, 0, 21]) blk(unlockedG, 0, fz, 88, 14, 8, 2.8, "#4f3421");
    root.add(unlockedG);

    // C) 3 GROWTH STAGES (3x3 = 9 lush 3D voxel herb plants along the 3 furrows!)
    const bloomCols = ["#a6f29b", "#d6a8ff", "#ffe27a", "#85e8d6"];
    const stages = [1, 2, 3].map(k => {
      const st = new T.Group();
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const px = -28 + c * 28, pz = -21 + r * 21;
          if (k === 1) {
            blk(st, px, pz, 6, 6, 10.5, 4.5, "#59a84c");
            blk(st, px + 1.5, pz - 1, 3.5, 3.5, 14.5, 2.5, "#82d468");
          } else if (k === 2) {
            blk(st, px, pz, 11, 10, 10.5, 7, "#38723d");
            blk(st, px + (c % 2 ? 1.5 : -1.5), pz - 1, 7.5, 7.5, 17, 4, "#569c4e");
          } else {
            blk(st, px, pz, 13, 12, 10.5, 9, "#2f6435");
            blk(st, px + (c % 2 ? 1.5 : -1.5), pz - 1, 9, 9, 19, 5, "#4c9147");
            const bc = bloomCols[(idx + r + c) % bloomCols.length];
            blk(st, px - 2, pz + 2, 4.5, 4.5, 23, 4, bc, { emissive: bc, ei: 0.28 });
            blk(st, px + 2.5, pz - 2, 3.5, 3.5, 22, 3.2, "#fff3b8");
          }
        }
      }
      root.add(st);
      return st;
    });
    const halo = glowSprite("#c8ff9a", 62);
    halo.position.set(0, 24, 0);
    root.add(halo);

    markDynamic(root);
    g.add(root);
    return { h, idx, lockedG, unlockedG, goldSign, ironSign, buyHalo, stages, halo };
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
    const unlockedCount = hubState.herbs.filter(x => x.unlocked).length;
    for (const f of herbFigs) {
      const unlocked = !!f.h.unlocked;
      f.lockedG.visible = !unlocked;
      f.unlockedG.visible = unlocked;
      if (!unlocked) {
        const isNext = f.idx === unlockedCount;
        f.goldSign.visible = isNext;
        f.ironSign.visible = !isNext;
        f.buyHalo.visible = isNext;
        if (isNext) f.buyHalo.material.opacity = 0.25 + 0.16 * Math.sin(t * 3.2);
      }
      f.stages.forEach((st, i) => { st.visible = unlocked && i + 1 === f.h.stage; });
      f.halo.visible = unlocked && f.h.stage === 3;
      if (f.halo.visible) f.halo.material.opacity = 0.35 + 0.22 * Math.sin(t * 4);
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
