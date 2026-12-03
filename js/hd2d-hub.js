// Complete Handcrafted HD-2D Hub World Builder (Castle Hall, Library, Mech Workshop,
// Ritual Chamber, Gothic Balcony, Royal Garden, Redesigned Sakura Trees, Map Boundaries & Animations)
// Strictly read-only on simulation data (HUB, hubState) per CONTRACTS.md.
"use strict";

window.buildHD2DHub = function buildHD2DHub(ctx) {
  const { T, HUB, hubState, img, tx, texOf, sheet, glowSprite, contactTex, registerOccluder, makeNpcFigure, flat, scene } = ctx;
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

  function fillPat(canvasSrc, x, z, w, d) {
    const pat = b.createPattern(canvasSrc, "repeat");
    pat.setTransform(new DOMMatrix([2, 0, 0, 2, 0, 0]));
    b.fillStyle = pat;
    b.fillRect(x, z, w, d);
  }

  // Base zones
  fillPat(C.royalFloor, 0, 0, 1920, 1100);
  fillPat(C.workshopFloor, 24, 24, 596, 496);
  fillPat(C.woodFloor, 24, 544, 596, 536);
  fillPat(C.ritualFloor, 1300, 24, 596, 496);
  fillPat(C.balconyFloor, 1300, 544, 596, 536);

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

  // Dark-iron maintenance floor mat under workshop robot bay
  b.fillStyle = "rgba(32, 36, 42, 0.55)";
  b.beginPath(); b.arc(112, 355, 62, 0, Math.PI * 2); b.fill();
  b.strokeStyle = "rgba(197, 152, 75, 0.45)";
  b.lineWidth = 3;
  b.beginPath(); b.arc(112, 355, 58, 0, Math.PI * 2); b.stroke();

  // Ten inset guild seals flank the runner, five on each side of the nave.
  fillPat(img.hall_stone, 644, 28, 632, 1052);
  b.fillStyle = "#342332";
  b.fillRect(844, 130, 232, 956);
  b.fillStyle = "#652d43";
  b.fillRect(850, 132, 220, 950);
  for (const x of [854, 1046]) {
    fillPat(img.hall_runner, x, 132, 20, 950);
    b.fillStyle = "#be9159";
    b.fillRect(x - 2, 132, 2, 950);
  }
  const guilds = ["den", "lua", "suong", "hon", "gio", "ninja", "kysu", "kim", "cung", "nguyet"];
  for (let i = 0; i < guilds.length; i++) {
    const x = i % 2 ? 1022 : 898, z = 220 + Math.floor(i / 2) * 188;
    b.fillStyle = "#aa8053";
    b.fillRect(x - 15, z - 15, 30, 30);
    b.fillStyle = "#30233b";
    b.fillRect(x - 13, z - 13, 26, 26);
    b.drawImage(img["ff_" + guilds[i] + "_a"], x - 12, z - 12, 24, 24);
  }
  for (let x = 850; x < 1070; x += 8) {
    b.fillStyle = "#c6a365"; b.fillRect(x, 1082, 4, 8);
  }
  // A woven guild crest marks the gathering place halfway along the runner.
  for (const [radius, color] of [[66, "#aa8053"], [62, "#392d46"], [57, "#4d425c"]]) {
    b.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i + 0.5) * Math.PI / 4;
      const x = 960 + Math.round(Math.cos(angle) * radius), z = 502 + Math.round(Math.sin(angle) * radius);
      if (i === 0) b.moveTo(x, z); else b.lineTo(x, z);
    }
    b.closePath(); b.fillStyle = color; b.fill();
  }
  b.drawImage(img.hall_banner, 928, 460, 64, 84);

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

  // Cozy Library Study Rugs (breaks up wooden floor into intentional reading zones!)
  function drawStudyRug(x, z, w, d) {
    b.fillStyle = "rgba(14,8,4,.35)";
    b.fillRect(x - 3, z - 3, w + 6, d + 6);
    b.drawImage(C.studyRug, x, z, w, d);
  }
  drawStudyRug(218, 742, 204, 138); // central lectern study rug
  drawStudyRug(72, 916, 178, 128);  // SW cozy reading nook rug
  drawStudyRug(388, 910, 184, 130); // SE frost-practice/study rug
  // Balcony crimson tea rug
  drawStudyRug(1344, 944, 136, 106);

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
    const colG = new T.Group();
    // Carved stepped marble plinth
    blk(colG, 0, 0, 38, 38, 0, 8, "#8e9196");
    blk(colG, 0, 0, 32, 32, 8, 6, "#c9c3b6");
    blk(colG, 0, 0, 28, 28, 14, 3, "#c49c48");
    // Fluted marble shaft
    const shaftMat = new T.MeshLambertMaterial({ map: TX.marble });
    putMesh(colG, cyl12, shaftMat, 0, 56, 0, 12.5, 78, 12.5, true, true);
    // Refined antique-gold collar + sculpted ivory-marble Corinthian capital (no flat yellow square cap!)
    putMesh(colG, cyl12, getMat("#c49c48"), 0, 95, 0, 14.5, 3.5, 14.5, true, true);
    blk(colG, 0, 0, 30, 30, 97, 5, "#cec8ba");
    blk(colG, 0, 0, 36, 36, 102, 5, "#ded8ca");
    blk(colG, 0, 0, 22, 22, 107, 1.5, "#c9a350"); // subtle inlaid gold crest on marble capital
    colG.position.set(cx, 0, cz);
    g.add(colG);
    addContact(g, cx, cz, 26, 20, 0.5);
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
  function buildBookshelf(x, z, w = 96, d = 28, h = 82, rotY = 0) {
    const sg = new T.Group();
    const oakSide = getMat("#4e301d");
    const oakDark = getMat("#3b2314");
    const frontMat = new T.MeshLambertMaterial({ map: TX.bookshelf });
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), [oakSide, oakSide, oakDark, oakDark, frontMat, oakDark]);
    m.position.set(0, h / 2, 0);
    m.castShadow = m.receiveShadow = true;
    sg.add(m);
    // Crown cornice & top book stacks
    blk(sg, 0, 0, w + 6, d + 4, h, 5, "#5e3b24");
    blk(sg, 0, 0, w + 2, d + 2, 0, 5, "#362013");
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
      buildBookshelf(cx, cz, w, d, 82, 0);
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
    // Raised 2-step royal marble & gold throne dais at (960, 118)
    blk(g, 960, 122, 224, 128, 0, 5, "#b8b1a2");
    blk(g, 960, 122, 228, 132, 4.5, 1.5, "#caa24d");
    blk(g, 960, 110, 184, 96, 5, 6, "#cfc8b9");
    blk(g, 960, 110, 188, 100, 10.5, 1.5, "#dfc06c");
    // Crimson throne runner on dais
    blk(g, 960, 118, 116, 116, 11, 1, "#7d1827");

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

    // True 3D Handcrafted Royal Throne at (960, 120) matching HUB.solids throne [912,86,96,74]
    const th = new T.Group();
    blk(th, 0, 0, 68, 44, 0, 16, "#b58d3e");       // golden base
    blk(th, 0, 2, 56, 36, 16, 6, "#8c1b2c");        // crimson velvet cushion
    blk(th, 0, -18, 64, 12, 16, 66, "#b58d3e");     // tall gold frame back
    blk(th, 0, -14, 48, 8, 22, 54, "#7a1625");      // tufted crimson backrest
    blk(th, 0, -12, 20, 4, 44, 20, "#e3c373");      // gold diamond inlay
    for (const s of [-1, 1]) {
      blk(th, s * 32, 2, 10, 44, 14, 22, "#c9a14a"); // carved armrests
      putMesh(th, ico1, getMat("#ebd07e"), s * 32, 38, 22, 5.5, 5.5, 5.5);
      putMesh(th, ico1, getMat("#ebd07e"), s * 30, 86, -18, 5, 7, 5);
    }
    putMesh(th, octGeo, getMat("#ffdb7d", { emissive: "#e3a73b", ei: 0.4 }), 0, 90, -18, 8, 10, 5);
    th.position.set(960, 11, 118);
    g.add(th);
    addContact(g, 960, 122, 46, 34, 0.55);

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
    buildWindow(712, 28, 0, tx("hall_glass"), 64, 96);
    buildWindow(1208, 28, 0, tx("hall_glass"), 64, 96);

    // Royal Tapestry Banners (flush against walls, zero awkward leaning!)
    function buildBanner(x, z, rotY = 0) {
      const bg = new T.Group();
      blk(bg, 0, 0, 38, 6, 56, 5, "#c9a14a");
      for (const s of [-1, 1]) putMesh(bg, ico1, getMat("#e3c373"), s * 20, 58.5, 0, 3.5, 3.5, 3.5);
      const cloth = new T.Mesh(
        new T.PlaneGeometry(38, 57),
        new T.MeshLambertMaterial({ map: tx("hall_banner"), alphaTest: 0.5, side: T.DoubleSide })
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
    for (const x of [754, 1164]) {
      for (const z of [276, 526, 786, 1011]) {
        buildBanner(x, z + 14);
      }
    }
    for (const bz of [430, 650, 940]) {
      buildBanner(647, bz, Math.PI / 2);
      buildBanner(1273, bz, -Math.PI / 2);
    }

    // Ornate Wall-Mounted Torch Sconces & Brass Candelabras (replacing cyan toilet bowls & wooden sticks!)
    function buildCandelabra(x, z) {
      const cg = new T.Group();
      putMesh(cg, cyl12, getMat("#9e7932"), 0, 3, 0, 10, 6, 10);
      putMesh(cg, cyl8, getMat("#c9a14a"), 0, 24, 0, 3, 38, 3);
      blk(cg, 0, 0, 24, 4, 42, 3, "#c9a14a");
      for (const ox of [-10, 0, 10]) {
        const ch = ox === 0 ? 11 : 8;
        putMesh(cg, cyl8, getMat("#f2ead6"), ox, 45 + ch / 2, 0, 2.2, ch, 2.2, false, false);
        addFlame(cg, ox, 46 + ch + 3, 0, 0.55, "#ffbd59", "#fff4c6", 18);
      }
      cg.position.set(x, 0, z);
      g.add(cg);
      addContact(g, x, z, 12, 8, 0.45);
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
  }

  // ============================================================================
  // 5. MAGIC LIBRARY (PHASE 5)
  // ============================================================================
  {
    // North-wall tall wall-aligned library bookcases
    for (const bx of [104, 212, 320, 428, 536]) buildBookshelf(bx, 558, 96, 24, 84, 0);
    // West-wall bookcases
    for (const bz of [710, 822]) buildBookshelf(42, bz, 94, 24, 82, Math.PI / 2);

    // Cozy Reading Tables with chairs, open books, and flickering desk candles (placed cleanly outside hero paths)
    function buildReadingTable(x, z) {
      const tg = new T.Group();
      blk(tg, 0, 0, 82, 46, 22, 5, "#6b4428"); // warm tabletop
      blk(tg, 0, 0, 78, 42, 20, 2, "#4a2e1a");
      for (const sx of [-34, 34]) for (const sz of [-17, 17]) blk(tg, sx, sz, 6, 6, 0, 22, "#4a2e1a");
      // Open book & parchment scroll
      blk(tg, -16, 2, 18, 14, 27, 2, "#f0e3c2");
      blk(tg, -16, 2, 2, 14, 27.5, 2, "#b58d3e");
      putMesh(tg, cyl8, getMat("#e8d9b5"), 10, 28.5, -6, 2, 14, 2).rotation.z = Math.PI / 2;
      // Brass candle & flame
      putMesh(tg, cyl8, getMat("#c9a14a"), 26, 29, -10, 3.5, 3, 3.5);
      putMesh(tg, cyl8, getMat("#f4edd8"), 26, 33, -10, 2, 7, 2, false, false);
      addFlame(tg, 26, 39, -10, 0.55, "#ffbd59", "#fff4c6", 20);
      // Wooden study chairs on south & east sides
      for (const [cx, cz, ry] of [[-18, 34, Math.PI], [18, 34, Math.PI]]) {
        const ch = new T.Group();
        blk(ch, 0, 0, 18, 18, 12, 3, "#6b4428");
        blk(ch, 0, 7, 18, 3, 15, 16, "#5a3820");
        for (const lx of [-7, 7]) for (const lz of [-7, 7]) blk(ch, lx, lz, 3, 3, 0, 12, "#4a2e1a");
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

    // Warm cozy library illumination (1 shared warm light)
    addLight(320, 125, 815, "#ffd494", 145, 480, 44, 0.05, "castle");

    // Gently levitating magical grimoires with subtle blue motes
    for (let i = 0; i < 5; i++) {
      const bk = new T.Group();
      const coverCol = ["#7a2636", "#2b4f82", "#3a6e4a", "#6e3d82", "#9e6f28"][i];
      blk(bk, -5, 0, 10, 14, 0, 2, coverCol).rotation.z = 0.25;
      blk(bk, 5, 0, 10, 14, 0, 2, coverCol).rotation.z = -0.25;
      blk(bk, -4, 0, 8, 12, 1.5, 1.2, "#f5ead0").rotation.z = 0.22;
      blk(bk, 4, 0, 8, 12, 1.5, 1.2, "#f5ead0").rotation.z = -0.22;
      const glow = glowSprite("#6ad3ff", 24); glow.material.opacity = 0.28; bk.add(glow);
      markDynamic(bk);
      g.add(bk);
      animated.push(t => {
        bk.position.set(145 + i * 86 + Math.sin(t * 0.65 + i * 1.3) * 18, 52 + (i % 3) * 10 + Math.sin(t * 2.1 + i) * 5, 718 + Math.cos(t * 0.55 + i) * 26);
        bk.rotation.y = t * 0.8 + i;
      });
    }
  }

  // ============================================================================
  // 6. MECH WORKSHOP — MEDIEVAL STEAMPUNK ENGINEERING ROOM (PHASE 5)
  // ============================================================================
  {
    // Wall-mounted brass steam pipes & slowly rotating interlocked gear mechanisms along north wall
    putMesh(g, cyl8, getMat("#b5893e"), 320, 68, 36, 4.5, 540, 4.5).rotation.z = Math.PI / 2;
    putMesh(g, cyl8, getMat("#7a5c32"), 320, 56, 36, 3.2, 540, 3.2).rotation.z = Math.PI / 2;
    for (const gx of [95, 295, 510]) putMesh(g, cyl8, getMat("#c99d4a"), gx, 42, 36, 3.5, 58, 3.5);
    // Rotating wall gears
    function buildGear(x, y, z, r, speed, rotX = 0) {
      const gg = new T.Group();
      const rim = new T.Mesh(new T.TorusGeometry(r, r * 0.18, 6, 16), getMat("#c5984b"));
      gg.add(rim);
      putMesh(gg, cyl8, getMat("#8c682b"), 0, 0, 0, r * 0.35, 5, r * 0.35).rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const tooth = blk(gg, Math.cos(a) * (r + 2), 0, 4, 4, Math.sin(a) * (r + 2) - 2, 4, "#d4ab5a");
        tooth.rotation.z = a;
      }
      gg.position.set(x, y, z);
      gg.rotation.x = rotX;
      markDynamic(gg);
      g.add(gg);
      animated.push(t => { gg.rotation.z = t * speed; });
    }
    buildGear(296, 56, 42, 14, 0.7);
    buildGear(322, 44, 42, 10, -0.98);
    buildGear(562, 58, 42, 12, 0.55);

    // Stone & Iron Furnace at (200, 170) matching HUB.solids forge [161,143,78,55]
    {
      const fg = new T.Group();
      blk(fg, 0, 0, 76, 52, 0, 48, "#565a60");        // stone firebox body
      blk(fg, 0, 0, 82, 58, 48, 8, "#3e4248");        // iron cornice
      putMesh(fg, cyl8, getMat("#464b52"), 0, 74, -6, 18, 38, 18); // chimney stack
      blk(fg, 0, 26, 42, 4, 6, 26, "#1a1210");        // hearth arch opening
      blk(fg, 0, 24, 34, 14, 6, 12, "#ff6824", { basic: true }); // glowing coal bed
      addFlame(fg, -6, 20, 24, 1.1, "#ff7b2e", "#ffe382", 42);
      addFlame(fg, 7, 19, 24, 0.9, "#ff9638", "#fff0a8", 0);
      fg.position.set(200, 0, 170);
      g.add(fg);
      addContact(g, 200, 175, 48, 34, 0.6);
      addLight(200, 46, 208, "#ff8744", 170, 380, 48, 0.14, "castle");
      // Warm brass overhead workshop pendant light so the anvil, weapon rack & blueprints shine clearly
      addLight(395, 130, 300, "#ffd699", 125, 460, 36, 0.05, "castle");
    }

    // Weapon & Tool Rack at (440, 153) matching HUB.solids rack [380,146,120,14]
    {
      const rg = new T.Group();
      for (const sx of [-54, 54]) blk(rg, sx, 0, 8, 12, 0, 54, "#5c3b24");
      blk(rg, 0, 0, 118, 10, 48, 6, "#6e472b");
      blk(rg, 0, 0, 118, 10, 16, 5, "#6e472b");
      // Mounted steel swords & brass wrenches
      for (const sx of [-36, -12, 12, 36]) {
        blk(rg, sx, 4, 4, 2, 18, 28, "#aeb8c2");
        blk(rg, sx, 4, 12, 3, 18, 3, "#c5984b");
        blk(rg, sx, 4, 3, 3, 10, 8, "#4a2f1d");
      }
      rg.position.set(440, 0, 153);
      g.add(rg);
    }

    // Dedicated Robot Maintenance Station & Brass Gantry (SW workshop corner, clear of hero paths!)
    {
      const mg = new T.Group();
      // Circular riveted iron platform
      putMesh(mg, cyl16, getMat("#4e545c"), 0, 3, 0, 44, 6, 44);
      putMesh(mg, cyl16, getMat("#c5984b"), 0, 6.5, 0, 38, 1.5, 38);
      // Brass crane gantry arch
      blk(mg, -34, -22, 8, 8, 6, 74, "#b5893e");
      blk(mg, -14, -22, 46, 7, 74, 7, "#b5893e");
      // Assembling brass mech torso on platform
      blk(mg, 0, 0, 26, 20, 12, 24, "#c5984b");
      blk(mg, 0, 10.5, 10, 2, 20, 10, "#6be8ff", { basic: true }); // glowing firefly-powered core!
      blk(mg, 0, 0, 16, 14, 36, 12, "#8c6b32");
      for (const s of [-18, 18]) blk(mg, s, 0, 9, 10, 18, 16, "#787f87");
      const coreHalo = glowSprite("#5ce6ff", 34); coreHalo.position.set(0, 25, 12); coreHalo.material.opacity = 0.35; mg.add(coreHalo);
      mg.position.set(112, 0, 355);
      g.add(mg);
      addContact(g, 112, 355, 48, 36, 0.5);

      // Glowing firefly-powered energy core pylon + braided floor cable to platform
      const cg = new T.Group();
      putMesh(cg, cyl12, getMat("#4a5058"), 0, 8, 0, 14, 16, 14);
      const cell = putMesh(cg, cyl12, getMat("#5ce6ff", { emissive: "#38c6ff", ei: 0.9 }), 0, 28, 0, 9, 24, 9, false, false);
      cell.userData._dyn = true;
      putMesh(cg, cyl12, getMat("#c5984b"), 0, 42, 0, 13, 5, 13);
      cg.position.set(66, 0, 265);
      g.add(cg);
      blk(g, 88, 310, 6, 94, 0.5, 3, "#2b3842").rotation.y = -0.46;
      animated.push(t => { cell.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 4.5); });
    }

    // Mechanical Workbench with Blueprint, Tools & Organized Spare Parts Crates
    {
      const wb = new T.Group();
      blk(wb, 0, 0, 108, 42, 24, 5, "#6b472b");
      for (const sx of [-48, 48]) for (const sz of [-16, 16]) blk(wb, sx, sz, 7, 7, 0, 24, "#4a301d");
      // Blueprint sheet on bench
      const bp = new T.Mesh(new T.PlaneGeometry(42, 28), new T.MeshLambertMaterial({ map: TX.blueprint }));
      bp.rotation.x = -Math.PI / 2; bp.position.set(-18, 29.5, 0); wb.add(bp);
      // Brass calipers & lantern on bench
      blk(wb, 26, -6, 14, 10, 29, 8, "#4c535b");
      putMesh(wb, cyl8, getMat("#c5984b"), 40, 33, 6, 4, 8, 4);
      addFlame(wb, 40, 39, 6, 0.45, "#ffd06b", "#fff5cc", 18);
      wb.position.set(220, 0, 478);
      g.add(wb);
      addContact(g, 220, 478, 58, 26, 0.48);

      // Spare parts crates & riveted iron barrels in east workshop corner
      for (const [cx, cz, sz] of [[562, 118, 28], [584, 152, 24], [546, 158, 22]]) {
        blk(g, cx, cz, sz, sz, 0, sz, "#7c5636");
        blk(g, cx, cz, sz + 2, sz + 2, sz - 3, 3, "#5a3c24");
        blk(g, cx, cz, sz + 2, 3, sz * 0.5, 3, "#4c535b");
      }
      for (const [bx, bz] of [[566, 468], [590, 438]]) {
        putMesh(g, cyl12, getMat("#5a4434"), bx, 16, bz, 12, 32, 12);
        putMesh(g, cyl12, getMat("#424850"), bx, 8, bz, 12.6, 3, 12.6);
        putMesh(g, cyl12, getMat("#424850"), bx, 24, bz, 12.6, 3, 12.6);
      }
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
    // Ritual Chamber: Stepped Octagonal Obsidian Sanctuary Dais around (1570, 295)
    putMesh(g, cyl8, getMat("#2e2640"), 1570, 3, 295, 118, 6, 118);
    putMesh(g, cyl8, getMat("#483a66"), 1570, 6.5, 295, 110, 1.5, 110);
    // Glowing animated rune circle inlaid on dais
    if (img.p_runecircle) {
      const rune = new T.Mesh(
        new T.PlaneGeometry(165, 165),
        new T.MeshBasicMaterial({ map: tx("p_runecircle"), color: "#b688ff", transparent: true, opacity: 0.72, depthWrite: false, blending: T.AdditiveBlending })
      );
      rune.rotation.x = -Math.PI / 2; rune.position.set(1570, 7.6, 295); g.add(rune);
      animated.push(t => { rune.rotation.z = t * 0.18; rune.material.opacity = 0.56 + 0.16 * Math.sin(t * 2.2); });
    }
    // 4 Carved Stone Ritual Braziers with Emerald-Violet Arcane Flames
    for (const [bx, bz] of [[1462, 195], [1678, 195], [1462, 415], [1678, 415]]) {
      putMesh(g, cyl8, getMat("#3e3552"), bx, 14, bz, 11, 28, 11);
      putMesh(g, cyl8, getMat("#7e6aa8"), bx, 29, bz, 14, 4, 14);
      addFlame(g, bx, 36, bz, 0.95, "#74f2dc", "#e8fffb", 34);
    }

    // Gothic Balcony: Tall Amber Stained-Glass Lancet Windows on North & East Walls
    function buildLancetWindow(x, z, rotY) {
      const wg = new T.Group();
      blk(wg, 0, 0, 56, 12, 0, 72, "#353f4d");
      const pane = new T.Mesh(new T.PlaneGeometry(44, 62), new T.MeshBasicMaterial({ map: TX.stainedAmber }));
      pane.position.set(0, 36, 6.5); wg.add(pane);
      wg.position.set(x, 12, z); wg.rotation.y = rotY; g.add(wg);
    }
    buildLancetWindow(1400, 548, 0);
    buildLancetWindow(1740, 548, 0);
    buildLancetWindow(1892, 700, -Math.PI / 2);
    buildLancetWindow(1892, 880, -Math.PI / 2);

    // Gothic Stone Balustrade along south edge of balcony (z=1062)
    for (let x = 1350; x <= 1850; x += 44) {
      putMesh(g, cyl8, getMat("#5a6472"), x, 14, 1064, 4.5, 24, 4.5);
    }
    blk(g, 1600, 1064, 530, 12, 26, 6, "#788290");
    blk(g, 1600, 1064, 530, 14, 0, 5, "#464f5c");

    // Cozy Blood-Rose Tea Table for Nữ Hoàng Huyết Nguyệt at (1400, 1000)
    putMesh(g, cyl12, getMat("#4a2d24"), 1400, 12, 995, 16, 24, 16);
    putMesh(g, cyl12, getMat("#7a1f30"), 1400, 24.5, 995, 19, 2, 19);
    putMesh(g, cyl8, getMat("#e8d9be"), 1396, 28, 994, 3, 5, 3); // teapot
    putMesh(g, cyl8, getMat("#f0e6d2"), 1406, 27, 998, 2.2, 3, 2.2); // teacup
  }

  // ============================================================================
  // 8. INTERACTIVE STATIONS (ALIGNED EXACTLY WITH HUB.props & HUB.interact)
  // ============================================================================
  for (const { kind, x, y: z } of HUB.props) {
    if (kind === "anvil") {
      const ag = new T.Group();
      blk(ag, 0, 0, 44, 28, 0, 14, "#5c3d26");       // heavy oak stump
      blk(ag, 0, 0, 32, 18, 14, 8, "#464d56");       // anvil waist
      blk(ag, 0, 0, 52, 22, 22, 10, "#66707c");      // anvil face
      putMesh(ag, cyl8, getMat("#66707c"), 32, 27, 0, 4, 16, 8).rotation.z = Math.PI / 2; // horn
      ag.position.set(x, 0, z);
      g.add(ag);
      addContact(g, x, z, 32, 20, 0.55);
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
      // Carved Oak Library Lectern with Glowing Open Grimoire
      const lg = new T.Group();
      blk(lg, 0, 0, 30, 26, 0, 5, "#4a2e1a");
      blk(lg, 0, 0, 16, 16, 5, 28, "#5e3b22");
      const desk = blk(lg, 0, 0, 58, 38, 33, 5, "#744a2c"); desk.rotation.x = 0.2;
      const pageL = blk(lg, -12, 0, 22, 28, 38, 2.5, "#f5ead0"); pageL.rotation.set(0.2, 0, 0.08);
      const pageR = blk(lg, 12, 0, 22, 28, 38, 2.5, "#f5ead0"); pageR.rotation.set(0.2, 0, -0.08);
      const glow = glowSprite("#82d8ff", 44); glow.position.set(0, 44, 0); glow.material.opacity = 0.25; lg.add(glow);
      lg.position.set(x, 0, z);
      g.add(lg);
      addContact(g, x, z, 34, 24, 0.5);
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
      // Dramatic Gothic Carved Stone Dungeon Portal Archway
      const pg = new T.Group();
      putMesh(pg, cyl16, getMat("#4e5663"), 0, 4, 0, 74, 8, 74);
      putMesh(pg, cyl16, getMat("#697382"), 0, 8.5, 0, 66, 2, 66);
      // Twin fluted stone piers + gothic archway ring
      for (const sx of [-52, 52]) {
        blk(pg, sx, 0, 22, 24, 8, 64, "#586270");
        blk(pg, sx, 0, 26, 28, 72, 6, "#8590a0");
        addFlame(pg, sx, 84, 0, 0.85, "#a678ff", "#e8d6ff", 28);
      }
      const arch = new T.Mesh(new T.TorusGeometry(52, 9, 8, 28), getMat("#5e6978"));
      arch.position.set(0, 64, 0); arch.castShadow = true; pg.add(arch);
      // Deep dimensional vortex core + rotating arcane rings
      const disc = new T.Mesh(new T.CircleGeometry(45, 32), getMat("#2a1656", { basic: true }));
      disc.position.set(0, 64, 1); pg.add(disc);
      const vortexRings = [];
      for (let i = 0; i < 3; i++) {
        const arc = new T.Mesh(
          new T.TorusGeometry(16 + i * 11, 2.2, 6, 36, 4.6),
          getMat(i % 2 ? "#6eece6" : "#b87cff", { basic: true })
        );
        arc.position.set(0, 64, 2.5 + i * 0.6);
        pg.add(arc);
        vortexRings.push(arc);
      }
      pg.position.set(x, 0, z);
      g.add(pg);
      addLight(x, 66, z + 24, "#a678ff", 140, 380, 72, 0.09, "castle");
      animated.push(t => {
        vortexRings.forEach((a, i) => { a.rotation.z = t * (i % 2 ? -1.1 : 1.3) + i * 2; });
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
      // Dynamic light modulation: garden lanterns brighten warmly at night, interior candles flicker gently
      for (const L of hubLights) {
        const boost = L.zone === "garden" ? (0.35 + nightFactor * 1.15) : (0.9 + nightFactor * 0.28);
        const flick = 1 + L.flicker * Math.sin(t * 8.5 + L.phase);
        L.light.intensity = L.baseI * boost * flick;
        if (L.halo) L.halo.material.opacity = L.baseOp * Math.min(1.25, boost) * (0.9 + 0.1 * Math.sin(t * 9 + L.phase));
      }
      for (const [n, m] of people) {
        m.position.set(n.x, 0, n.y);
        const moving = Math.hypot(n.x - (m.lx ?? n.x), n.y - (m.ly ?? n.y)) > 0.05;
        m.lx = n.x; m.ly = n.y;
        const f = (moving ? Math.floor(t * 6) : Math.floor(t * 1.2) % 3 === 0 ? 1 : 0) % 2;
        if (m.isSprite) {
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
