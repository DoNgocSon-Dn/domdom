// Unified HD-2D Art Style Guide & Handcrafted Procedural Pixel-Art Texture Suite
// Consistent texel density (1 texture pixel = 2.0 world units), controlled contrast,
// painterly pixel clusters, natural variation across 64x64 / 128x128 tiles.
"use strict";

window.HD2D_STYLE = {
  worldUnitsPerSpritePx: 1.65,
  worldUnitsPerTilePx: 2.0,
  heroHeight: 66,
  wallHeight: 86,
  outerWallHeight: 96,
  doorHeight: 108,
  pillarHeight: 106,
  shelfHeight: 82,
  palette: {
    goldBright: "#e3c373",
    goldMid: "#c29947",
    goldDark: "#826124",
    stoneLight: "#989da2",
    stoneMid: "#697179",
    stoneDark: "#3c444d",
    woodLight: "#8a5f3b",
    woodMid: "#654328",
    woodDark: "#3f2818",
    crimson: "#7b1826",
    royalBlue: "#263a52",
    sakuraLight: "#f6c6d4",
    sakuraMid: "#e598b2",
    sakuraDeep: "#b96484",
    foliageLight: "#6ba44c",
    foliageMid: "#477d38",
    foliageDeep: "#2c5428",
    brass: "#c5984b",
    iron: "#4c535b",
    magicBlue: "#6ad3ff",
    ritualViolet: "#a678f0",
    warmTorch: "#ffb660"
  }
};

window.createHD2DTextures = function createHD2DTextures(T, maxAniso) {
  function mkCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return [c, ctx];
  }

  // Deterministic hash for clean repeatable pixel craftsmanship
  function h2(x, y, s = 1) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function smoothNoise(x, y, period, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const w = a => ((a % period) + period) % period;
    const a = h2(w(xi), w(yi), seed), b = h2(w(xi + 1), w(yi), seed);
    const c = h2(w(xi), w(yi + 1), seed), d = h2(w(xi + 1), w(yi + 1), seed);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }

  function toTex(canvas, rx = 1, ry = 1, repeat = true) {
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.magFilter = T.NearestFilter;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = maxAniso || 4;
    if (repeat) {
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.repeat.set(rx, ry);
    }
    tex.needsUpdate = true;
    return tex;
  }

  function px(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }

  // 1. LUSH SOFT GRASS (128x128 = 256x256 world units, painterly clusters, zero noisy white dot grid)
  function makeGrassCanvas() {
    const [c, g] = mkCanvas(128, 128);
    const shades = ["#2f5d2e", "#376b33", "#407938", "#4b873e", "#589546"];
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const n1 = smoothNoise(x / 18, y / 18, 8, 11);
        const n2 = smoothNoise(x / 7, y / 7, 18, 29);
        const v = n1 * 0.68 + n2 * 0.32;
        const idx = Math.min(shades.length - 1, Math.max(0, Math.floor(v * shades.length)));
        px(g, x, y, 2, 2, shades[idx]);
      }
    }
    // Gentle painterly grass blade clusters (controlled density, low contrast)
    for (let i = 0; i < 68; i++) {
      const bx = Math.floor(h2(i, 1, 7) * 62) * 2;
      const by = Math.floor(h2(i, 2, 7) * 62) * 2;
      const bright = h2(i, 3, 7) > 0.45;
      const col = bright ? "#64a44d" : "#295029";
      px(g, bx, by, 2, 4, col);
      px(g, (bx + 2) & 127, (by + 2) & 127, 2, 2, col);
      if (bright) px(g, (bx - 2) & 127, (by + 2) & 127, 2, 2, "#569344");
    }
    return c;
  }

  // 2. HANDCRAFTED COBBLESTONE PATH (128x128, warm limestone pavers, subtle mortar, natural tonal shift)
  function makeCobbleCanvas() {
    const [c, g] = mkCanvas(128, 128);
    px(g, 0, 0, 128, 128, "#58534a"); // soft warm mortar (not harsh black!)
    const tones = ["#8f887b", "#9a9385", "#a39c8e", "#847d72", "#948d7e", "#a9a294"];
    const hiTones = ["#b7b0a2", "#bfb8aa", "#ada698"];
    const shTones = ["#6e685e", "#767066"];
    const rows = 8;
    const rowH = 16;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * 11 + Math.floor(h2(r, 9, 44) * 5);
      let x = -offset;
      let colIdx = 0;
      while (x < 128) {
        const w = 18 + Math.floor(h2(colIdx, r, 51) * 10);
        const sx = x + 1, sy = y + 1, sw = w - 2, sh = rowH - 2;
        const base = tones[Math.floor(h2(colIdx, r, 61) * tones.length)];
        const hi = hiTones[Math.floor(h2(colIdx, r, 62) * hiTones.length)];
        const shade = shTones[Math.floor(h2(colIdx, r, 63) * shTones.length)];
        const drawStone = ox => {
          px(g, sx + ox, sy, sw, sh, base);
          // Rounded corners (1px mortar nick)
          px(g, sx + ox, sy, 1, 1, "#58534a");
          px(g, sx + ox + sw - 1, sy, 1, 1, "#58534a");
          px(g, sx + ox, sy + sh - 1, 1, 1, "#58534a");
          px(g, sx + ox + sw - 1, sy + sh - 1, 1, 1, "#58534a");
          // Soft top highlight + bottom bevel shadow
          px(g, sx + ox + 1, sy + 1, sw - 2, 2, hi);
          px(g, sx + ox + 1, sy + sh - 2, sw - 2, 1, shade);
          // Subtle warm pebble grain
          if (h2(colIdx, r, 67) > 0.55) px(g, sx + ox + 4, sy + 5, 3, 2, shade);
        };
        drawStone(0);
        if (sx < 0) drawStone(128);
        if (sx + sw > 128) drawStone(-128);
        x += w;
        colIdx++;
      }
    }
    return c;
  }

  // 3. GARDEN SOIL / GREENHOUSE EARTH (64x64)
  function makeSoilCanvas() {
    const [c, g] = mkCanvas(64, 64);
    const cols = ["#412e20", "#4d3726", "#59402c", "#644832"];
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const n = smoothNoise(x / 10, y / 10, 6, 81) * 0.75 + h2(x, y, 82) * 0.25;
        px(g, x, y, 2, 2, cols[Math.min(3, Math.floor(n * 4))]);
      }
    }
    // Subtle soft furrow lines
    for (let y = 6; y < 64; y += 16) {
      px(g, 0, y, 64, 2, "#38271b");
      px(g, 0, y + 2, 64, 2, "#614631");
    }
    return c;
  }

  // 4. ROYAL CASTLE HALL FLOOR (128x128: refined sapphire & slate-marble checkerboard with subtle antique gold studs)
  function makeRoyalFloorCanvas() {
    const [c, g] = mkCanvas(128, 128);
    px(g, 0, 0, 128, 128, "#182332");
    const tileS = 32;
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const x = tx * tileS, y = ty * tileS;
        const alt = (tx + ty) % 2 === 0;
        const n = h2(tx, ty, 103);
        const base = alt ? (n > 0.5 ? "#263952" : "#293e58") : (n > 0.5 ? "#2e445f" : "#324966");
        const inner = alt ? "#2d435e" : "#37506f";
        const hi = alt ? "#3a5575" : "#446184";
        const lo = "#1d2c40";
        px(g, x + 1, y + 1, tileS - 2, tileS - 2, base);
        px(g, x + 2, y + 2, tileS - 4, 1, hi);
        px(g, x + 2, y + 2, 1, tileS - 4, hi);
        px(g, x + 2, y + tileS - 3, tileS - 4, 1, lo);
        px(g, x + tileS - 3, y + 2, 1, tileS - 4, lo);
        // Subtle recessed inner bevel frame
        px(g, x + 6, y + 6, tileS - 12, tileS - 12, inner);
        px(g, x + 7, y + 7, tileS - 14, tileS - 14, base);
        // Subtle polished marble vein
        if (n > 0.35) {
          px(g, x + 9, y + 12, 8, 1, hi);
          px(g, x + 15, y + 13, 5, 1, hi);
        }
        // Subtle antique gold corner diamond inlay at intersections
        px(g, x, y, 2, 2, "#9c7e44");
        px(g, x + tileS - 2, y, 2, 2, "#9c7e44");
        px(g, x, y + tileS - 2, 2, 2, "#9c7e44");
        px(g, x + tileS - 2, y + tileS - 2, 2, 2, "#9c7e44");
        px(g, x, y, 1, 1, "#caa95f");
      }
    }
    return c;
  }

  // 5. ROYAL EMBROIDERED CARPET (64x64 damask interior + ornate gold border helper)
  function makeCarpetCanvas() {
    const [c, g] = mkCanvas(64, 64);
    px(g, 0, 0, 64, 64, "#741825");
    // Soft woven velvet texture
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const v = smoothNoise(x / 12, y / 12, 6, 121);
        if (v > 0.62) px(g, x, y, 2, 2, "#811d2c");
        else if (v < 0.34) px(g, x, y, 2, 2, "#671420");
      }
    }
    // Subtle royal damask medallion (low contrast so characters pop!)
    const drawDiamond = (cx, cy, r, col) => {
      for (let dy = -r; dy <= r; dy++) {
        const span = r - Math.abs(dy);
        px(g, cx - span, cy + dy, span * 2 + 1, 1, col);
      }
    };
    drawDiamond(32, 32, 12, "#831f2e");
    drawDiamond(32, 32, 8, "#741825");
    drawDiamond(32, 32, 4, "#8a2434");
    for (const [cx, cy] of [[0, 0], [64, 0], [0, 64], [64, 64]]) {
      drawDiamond(cx, cy, 8, "#831f2e");
      drawDiamond(cx, cy, 4, "#741825");
    }
    return c;
  }

  // 6. WARM LIBRARY WOOD PLANKS (128x128: honey-walnut planks, soft low-contrast seams, cozy!)
  function makeWoodFloorCanvas() {
    const [c, g] = mkCanvas(128, 128);
    px(g, 0, 0, 128, 128, "#3a2516");
    const plankColors = ["#634229", "#6c482d", "#5b3c25", "#744e31", "#68452b"];
    const plankH = 16;
    for (let r = 0; r < 8; r++) {
      const y = r * plankH;
      const startOff = (r % 3) * 24 + (r % 2) * 14;
      let x = -startOff, idx = 0;
      while (x < 128) {
        const w = 44 + Math.floor(h2(idx, r, 141) * 24);
        const col = plankColors[Math.floor(h2(idx, r, 142) * plankColors.length)];
        const drawPlank = ox => {
          px(g, x + ox + 1, y + 1, w - 2, plankH - 2, col);
          // Subtle top sheen + warm grain streaks
          px(g, x + ox + 1, y + 1, w - 2, 1, "#7e5738");
          px(g, x + ox + 1, y + plankH - 2, w - 2, 1, "#4d321e");
          for (let s = 0; s < 3; s++) {
            const gx = x + ox + 4 + Math.floor(h2(idx + s, r, 145) * (w - 16));
            const gy = y + 3 + s * 4;
            px(g, gx, gy, 10 + (s * 3), 1, s % 2 ? "#563822" : "#775234");
          }
          // Subtle peg nails at plank ends
          px(g, x + ox + 3, y + 4, 2, 2, "#3f2818");
          px(g, x + ox + 3, y + plankH - 6, 2, 2, "#3f2818");
        };
        drawPlank(0);
        if (x < 0) drawPlank(128);
        if (x + w > 128) drawPlank(-128);
        x += w;
        idx++;
      }
    }
    return c;
  }

  // 7. MECH WORKSHOP STONE-SLATE & RIVETED FLOOR (128x128: medieval steampunk stone flagstones)
  function makeWorkshopFloorCanvas() {
    const [c, g] = mkCanvas(128, 128);
    px(g, 0, 0, 128, 128, "#3a3834");
    const tones = ["#5c5952", "#656159", "#55524c", "#6c685f", "#605c54"];
    const sz = 32;
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const x = tx * sz, y = ty * sz;
        const n = h2(tx, ty, 161);
        const col = tones[Math.floor(n * tones.length)];
        px(g, x + 1, y + 1, sz - 2, sz - 2, col);
        px(g, x + 2, y + 2, sz - 4, 1, "#79746a");
        px(g, x + 2, y + sz - 3, sz - 4, 1, "#494640");
        // Occasional warm brass floor seam or worn stone chip
        if ((tx + ty) % 3 === 0) {
          px(g, x + 4, y + 4, 2, 2, "#87714a");
          px(g, x + sz - 6, y + sz - 6, 2, 2, "#87714a");
        }
        if (n > 0.6) px(g, x + 10, y + 14, 8, 3, "#514e48");
      }
    }
    return c;
  }

  // 8. RITUAL CHAMBER OBSIDIAN SLATE (128x128: calm dark amethyst-slate flagstones so the central rune shines)
  function makeRitualFloorCanvas() {
    const [c, g] = mkCanvas(128, 128);
    px(g, 0, 0, 128, 128, "#151120");
    const tones = ["#221c30", "#272038", "#1e182a", "#2b243e"];
    const sz = 32;
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const x = tx * sz, y = ty * sz;
        const n = h2(tx, ty, 181);
        px(g, x + 1, y + 1, sz - 2, sz - 2, tones[Math.floor(n * tones.length)]);
        px(g, x + 2, y + 2, sz - 4, 1, "#352c4c");
        px(g, x + 2, y + sz - 3, sz - 4, 1, "#191424");
        if (n > 0.72) px(g, x + 14, y + 14, 4, 4, "#3b2f58");
      }
    }
    return c;
  }

  // 9. GOTHIC BALCONY SLATE MASONRY (128x128)
  function makeBalconyFloorCanvas() {
    const [c, g] = mkCanvas(128, 128);
    px(g, 0, 0, 128, 128, "#181e27");
    const tones = ["#283240", "#2e3948", "#242d3a", "#334050"];
    const rowH = 16;
    for (let r = 0; r < 8; r++) {
      const y = r * rowH, off = (r % 2) * 16;
      for (let k = -1; k < 5; k++) {
        const x = k * 32 + off;
        const col = tones[Math.floor(h2(k + 5, r, 201) * tones.length)];
        px(g, x + 1, y + 1, 30, rowH - 2, col);
        px(g, x + 2, y + 2, 28, 1, "#3e4c60");
        px(g, x + 2, y + rowH - 2, 28, 1, "#1e2631");
      }
    }
    return c;
  }

  // 10. CASTLE ASHLAR WALL WITH WAINSCOTING & GOLD MOLDING (64x64, stretched along height)
  function makeCastleWallCanvas(variant = "royal") {
    const [c, g] = mkCanvas(64, 64);
    if (variant === "library") {
      // Warm carved dark oak paneling with crown & base molding
      px(g, 0, 0, 64, 64, "#4b301d");
      px(g, 0, 0, 64, 6, "#6b472b"); // top cornice
      px(g, 0, 6, 64, 2, "#8f6838"); // gold fillet
      for (let i = 0; i < 2; i++) {
        const x = i * 32;
        px(g, x + 4, 12, 24, 38, "#3e2616");
        px(g, x + 6, 14, 20, 34, "#573822");
        px(g, x + 6, 14, 20, 2, "#6c472c");
      }
      px(g, 0, 54, 64, 10, "#321e11"); // baseboard
      px(g, 0, 54, 64, 2, "#634128");
      return c;
    }
    // Dressed castle ashlar stone with royal teal-slate paneling & antique gold trim
    px(g, 0, 0, 64, 64, "#313b47");
    // Upper stone courses
    const stoneTones = ["#3b4654", "#434f5e", "#35404d", "#485566"];
    for (let r = 0; r < 3; r++) {
      const y = 6 + r * 12, off = (r % 2) * 16;
      for (let k = -1; k < 3; k++) {
        const x = k * 32 + off;
        px(g, x + 1, y + 1, 30, 10, stoneTones[Math.floor(h2(k + 5, r, 221) * 4)]);
        px(g, x + 2, y + 1, 28, 1, "#556375");
      }
    }
    // Top stone cornice & gold trim rail
    px(g, 0, 0, 64, 5, "#596675");
    px(g, 0, 5, 64, 2, "#b59148");
    // Mid dado rail + wainscoting (inspired by Octopath manor hall!)
    px(g, 0, 42, 64, 2, "#c29b4d");
    px(g, 0, 44, 64, 12, "#24303e");
    for (let i = 0; i < 2; i++) {
      px(g, i * 32 + 5, 46, 22, 8, "#2c3b4c");
      px(g, i * 32 + 6, 47, 20, 6, "#253241");
    }
    // Stone plinth baseboard
    px(g, 0, 56, 64, 8, "#2b323b");
    px(g, 0, 56, 64, 2, "#4a5563");
    return c;
  }

  // 11. WALL CAP (32x32 neat architectural dark slate top)
  function makeWallCapCanvas() {
    const [c, g] = mkCanvas(32, 32);
    px(g, 0, 0, 32, 32, "#252c36");
    px(g, 2, 2, 28, 28, "#2f3844");
    px(g, 2, 2, 28, 2, "#445060");
    px(g, 2, 28, 28, 2, "#1c222a");
    return c;
  }

  // 12. FLUTED MARBLE COLUMN TEXTURE (32x64)
  function makeMarbleCanvas() {
    const [c, g] = mkCanvas(32, 64);
    px(g, 0, 0, 32, 64, "#d6d1c6");
    for (let x = 0; x < 32; x += 4) {
      px(g, x, 0, 1, 64, "#b8b1a4");
      px(g, x + 1, 0, 2, 64, "#e3ded3");
      px(g, x + 3, 0, 1, 64, "#cbc5b9");
    }
    // Subtle horizontal masonry joints
    px(g, 0, 20, 32, 1, "#aba496");
    px(g, 0, 42, 32, 1, "#aba496");
    return c;
  }

  // 13. BOOKSHELF FRONT TEXTURE (64x64: rich dark oak + colorful pixel books + scrolls)
  function makeBookshelfCanvas() {
    const [c, g] = mkCanvas(64, 64);
    px(g, 0, 0, 64, 64, "#4b2e1b");
    // Outer oak frame & crown
    px(g, 0, 0, 64, 4, "#6b452a");
    px(g, 0, 4, 64, 1, "#8c613b");
    px(g, 0, 60, 64, 4, "#3b2314");
    px(g, 0, 0, 4, 64, "#5d3a23");
    px(g, 60, 0, 4, 64, "#5d3a23");
    const bookPalette = ["#9c2e35", "#355d8f", "#3d7849", "#b88a36", "#7a4485", "#c9b58a", "#a34f2c", "#2d6c75", "#7a2a42"];
    const shelfYs = [6, 19, 32, 46];
    for (let s = 0; s < shelfYs.length; s++) {
      const sy = shelfYs[s];
      px(g, 4, sy, 56, 11, "#24150c"); // recessed shelf shadow
      px(g, 4, sy + 11, 56, 2, "#6c4529"); // shelf plank
      let bx = 5;
      let k = 0;
      while (bx < 57) {
        const gap = h2(k, s, 301) < 0.14;
        if (gap) { bx += 4; k++; continue; }
        const bw = 3 + Math.floor(h2(k, s, 302) * 3);
        if (bx + bw > 59) break;
        const bh = 8 + Math.floor(h2(k, s, 303) * 3);
        const col = bookPalette[Math.floor(h2(k, s, 304) * bookPalette.length)];
        px(g, bx, sy + 11 - bh, bw, bh, col);
        px(g, bx, sy + 11 - bh, 1, bh, "rgba(255,255,255,.18)");
        px(g, bx + bw - 1, sy + 11 - bh, 1, bh, "rgba(0,0,0,.28)");
        // Gold spine band
        if (bh >= 9 && h2(k, s, 305) > 0.45) px(g, bx, sy + 11 - bh + 2, bw, 1, "#dfc274");
        bx += bw;
        k++;
      }
    }
    return c;
  }

  // 14. STAINED GLASS TEXTURES (32x64)
  function makeStainedGlassCanvas(warm = false) {
    const [c, g] = mkCanvas(32, 64);
    px(g, 0, 0, 32, 64, "#1d222b");
    const pal = warm
      ? ["#f2b857", "#e38d39", "#ffd88a", "#c46233", "#fbe5a8"]
      : ["#5ca0e0", "#7cc2f2", "#e5c36d", "#9666cc", "#b6e0ff"];
    for (let y = 4; y < 60; y += 8) {
      for (let x = 4; x < 28; x += 6) {
        const col = pal[Math.floor(h2(x, y, warm ? 401 : 402) * pal.length)];
        px(g, x + 1, y + 1, 4, 6, col);
        px(g, x + 2, y + 2, 2, 3, "rgba(255,255,255,.28)");
      }
    }
    // Rose rosette at top
    px(g, 11, 10, 10, 10, "#1d222b");
    px(g, 12, 11, 8, 8, warm ? "#ffd88a" : "#f5d782");
    px(g, 14, 13, 4, 4, warm ? "#fff3c8" : "#fff4d4");
    return c;
  }

  // 15. FOLIAGE CLUSTER TEXTURE (64x64 painterly pixel leaf/blossom clusters for 3D canopies)
  function makeFoliageCanvas(mode = "sakura") {
    const [c, g] = mkCanvas(64, 64);
    const pals = {
      sakura: ["#b56180", "#cf7b99", "#e39ab5", "#f0b9cd", "#f8d4e1"],
      oak:    ["#274b24", "#33612c", "#427834", "#548f3e", "#69a64c"],
      hedge:  ["#1f4126", "#2a5730", "#386e39", "#4a8544", "#5d9b50"]
    };
    const pal = pals[mode] || pals.oak;
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const n1 = smoothNoise(x / 10, y / 10, 6, 501);
        const n2 = smoothNoise(x / 4, y / 4, 16, 509);
        const v = n1 * 0.65 + n2 * 0.35;
        px(g, x, y, 2, 2, pal[Math.min(pal.length - 1, Math.floor(v * pal.length))]);
      }
    }
    // Distinct clean leaf/petal clusters
    for (let i = 0; i < 42; i++) {
      const lx = Math.floor(h2(i, 1, 520) * 30) * 2;
      const ly = Math.floor(h2(i, 2, 520) * 30) * 2;
      const hi = h2(i, 3, 520) > 0.45;
      px(g, lx, ly, 4, 2, hi ? pal[4] : pal[0]);
      px(g, (lx + 2) & 63, (ly + 2) & 63, 2, 2, hi ? pal[3] : pal[1]);
    }
    return c;
  }

  // 16. TREE BARK TEXTURE (32x64)
  function makeBarkCanvas(sakura = false) {
    const [c, g] = mkCanvas(32, 64);
    const pal = sakura ? ["#3d2c32", "#4e3940", "#614951", "#312228"] : ["#3b2c20", "#4d3a2a", "#5f4936", "#2e2218"];
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        const v = smoothNoise(x / 3, y / 12, 8, 601);
        px(g, x, y, 2, 2, pal[Math.min(3, Math.floor(v * 4))]);
      }
    }
    if (sakura) {
      // Characteristic horizontal lenticel bands on cherry bark
      for (let y = 4; y < 64; y += 8) {
        const x = Math.floor(h2(y, 1, 610) * 20);
        px(g, x, y, 8, 2, "#755b63");
      }
    }
    return c;
  }

  // 17. ROOF SHINGLES (64x64 warm terracotta/cedar for pet pavilion)
  function makeShinglesCanvas() {
    const [c, g] = mkCanvas(64, 64);
    px(g, 0, 0, 64, 64, "#593024");
    const pal = ["#7a4432", "#8a4e39", "#6e3c2c", "#945741"];
    for (let r = 0; r < 8; r++) {
      const y = r * 8, off = (r % 2) * 4;
      for (let k = -1; k < 9; k++) {
        const x = k * 8 + off;
        px(g, x + 1, y + 1, 6, 6, pal[Math.floor(h2(k + 5, r, 640) * 4)]);
        px(g, x + 1, y + 1, 6, 1, "#a6674f");
      }
    }
    return c;
  }

  // 18. WATER SURFACE TEXTURE (64x64 luminous turquoise water with soft pixel caustics)
  function makeWaterCanvas() {
    const [c, g] = mkCanvas(64, 64);
    px(g, 0, 0, 64, 64, "#2d7e96");
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const n = smoothNoise(x / 10, y / 10, 6, 701);
        if (n > 0.68) px(g, x, y, 2, 2, "#5cb8cb");
        else if (n > 0.52) px(g, x, y, 2, 2, "#3e97ae");
        else if (n < 0.28) px(g, x, y, 2, 2, "#246c83");
      }
    }
    // Crisp sunlit caustic glints
    for (let i = 0; i < 14; i++) {
      const x = Math.floor(h2(i, 1, 710) * 28) * 2;
      const y = Math.floor(h2(i, 2, 710) * 30) * 2;
      px(g, x, y, 6, 2, "#9ae4ee");
    }
    return c;
  }

  // 19. ROYAL RUG / LIBRARY STUDY RUG (64x64)
  function makeStudyRugCanvas() {
    const [c, g] = mkCanvas(64, 64);
    px(g, 0, 0, 64, 64, "#6e2632");
    px(g, 2, 2, 60, 60, "#c8a354");
    px(g, 5, 5, 54, 54, "#243b55");
    px(g, 8, 8, 48, 48, "#7b2a38");
    px(g, 14, 14, 36, 36, "#c8a354");
    px(g, 16, 16, 32, 32, "#2c4663");
    // Center star
    px(g, 29, 24, 6, 16, "#dfc074");
    px(g, 24, 29, 16, 6, "#dfc074");
    px(g, 30, 30, 4, 4, "#8a2d3c");
    return c;
  }

  // 20. BLUEPRINT SHEET FOR MECH WORKSHOP (32x24)
  function makeBlueprintCanvas() {
    const [c, g] = mkCanvas(32, 24);
    px(g, 0, 0, 32, 24, "#1e4b7a");
    px(g, 1, 1, 30, 22, "#255d96");
    // Technical grid & mech schematic
    for (let x = 4; x < 30; x += 4) px(g, x, 2, 1, 20, "rgba(180,225,255,.22)");
    for (let y = 4; y < 22; y += 4) px(g, 2, y, 28, 1, "rgba(180,225,255,.22)");
    px(g, 7, 6, 8, 10, "#cbeaff");
    px(g, 9, 8, 4, 6, "#255d96");
    px(g, 18, 7, 8, 2, "#cbeaff");
    px(g, 18, 11, 6, 2, "#cbeaff");
    px(g, 18, 15, 9, 2, "#cbeaff");
    return c;
  }

  // 21. ROYAL BANNER TAPESTRY (32x64)
  function makeBannerCanvas(color = "#542a6e") {
    const [c, g] = mkCanvas(32, 64);
    px(g, 0, 0, 32, 64, color);
    px(g, 2, 0, 2, 60, "#cfa752");
    px(g, 28, 0, 2, 60, "#cfa752");
    px(g, 0, 0, 32, 4, "#cfa752");
    px(g, 4, 58, 24, 3, "#cfa752");
    // Central firefly-crown emblem
    px(g, 14, 16, 4, 20, "#ebd07e");
    px(g, 10, 22, 12, 6, "#ebd07e");
    px(g, 12, 20, 8, 10, "#fff2b5");
    px(g, 14, 23, 4, 4, color);
    return c;
  }

  const canvases = {
    grass: makeGrassCanvas(),
    cobble: makeCobbleCanvas(),
    soil: makeSoilCanvas(),
    royalFloor: makeRoyalFloorCanvas(),
    carpet: makeCarpetCanvas(),
    woodFloor: makeWoodFloorCanvas(),
    workshopFloor: makeWorkshopFloorCanvas(),
    ritualFloor: makeRitualFloorCanvas(),
    balconyFloor: makeBalconyFloorCanvas(),
    wallRoyal: makeCastleWallCanvas("royal"),
    wallLibrary: makeCastleWallCanvas("library"),
    wallCap: makeWallCapCanvas(),
    marble: makeMarbleCanvas(),
    bookshelf: makeBookshelfCanvas(),
    stainedRoyal: makeStainedGlassCanvas(false),
    stainedAmber: makeStainedGlassCanvas(true),
    foliageSakura: makeFoliageCanvas("sakura"),
    foliageOak: makeFoliageCanvas("oak"),
    foliageHedge: makeFoliageCanvas("hedge"),
    barkSakura: makeBarkCanvas(true),
    barkOak: makeBarkCanvas(false),
    shingles: makeShinglesCanvas(),
    water: makeWaterCanvas(),
    studyRug: makeStudyRugCanvas(),
    blueprint: makeBlueprintCanvas(),
    bannerPurple: makeBannerCanvas("#522a6e"),
    bannerCrimson: makeBannerCanvas("#781c2c")
  };

  return {
    canvases,
    toTex,
    tex: {
      wallRoyal: toTex(canvases.wallRoyal, 1, 1, true),
      wallLibrary: toTex(canvases.wallLibrary, 1, 1, true),
      wallCap: toTex(canvases.wallCap, 1, 1, true),
      marble: toTex(canvases.marble, 1, 1, true),
      bookshelf: toTex(canvases.bookshelf, 1, 1, false),
      stainedRoyal: toTex(canvases.stainedRoyal, 1, 1, false),
      stainedAmber: toTex(canvases.stainedAmber, 1, 1, false),
      foliageSakura: toTex(canvases.foliageSakura, 1, 1, true),
      foliageOak: toTex(canvases.foliageOak, 1, 1, true),
      foliageHedge: toTex(canvases.foliageHedge, 2, 1, true),
      barkSakura: toTex(canvases.barkSakura, 1, 1, true),
      barkOak: toTex(canvases.barkOak, 1, 1, true),
      shingles: toTex(canvases.shingles, 2, 2, true),
      water: toTex(canvases.water, 2, 2, true),
      studyRug: toTex(canvases.studyRug, 1, 1, false),
      blueprint: toTex(canvases.blueprint, 1, 1, false),
      bannerPurple: toTex(canvases.bannerPurple, 1, 1, false),
      bannerCrimson: toTex(canvases.bannerCrimson, 1, 1, false)
    }
  };
};
