// Handcrafted HD-2D Pixel Art Asset Suite for Sảnh Anh Hùng & Hub NPCs
// Generates crisp pixel-art sprites & textures matching the game's Octopath/HD-2D aesthetic.
"use strict";

window.createHubAssets = function createHubAssets() {
  function mk(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function h2(x, y, s = 1) {
    let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  // ---------------------------------------------------------------------------
  // 1. GRAND HALL WARM SLATE FLAGSTONE FLOOR (128x128 seamless)
  // ---------------------------------------------------------------------------
  function makeHallStone() {
    const [c, g] = mk(128, 128);
    px(g, 0, 0, 128, 128, "#221d2b"); // deep twilight mortar
    const stones = ["#3b3547", "#443d52", "#4c445c", "#353042", "#474054"];
    const rows = 4, rh = 32;
    for (let r = 0; r < rows; r++) {
      const cols = 4, cw = 32;
      const off = (r % 2) * 16;
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + off, y = r * rh;
        const base = stones[Math.floor(h2(col + 10, r + 3, 19) * stones.length)];
        px(g, x + 2, y + 2, cw - 3, rh - 3, base);
        // Top-left warm highlight bevel
        px(g, x + 2, y + 2, cw - 4, 2, "#5c536d");
        px(g, x + 2, y + 2, 2, rh - 4, "#544c65");
        // Bottom-right shadow bevel
        px(g, x + 3, y + rh - 3, cw - 4, 2, "#292334");
        px(g, x + cw - 3, y + 3, 2, rh - 4, "#2c2638");
        // Subtle stone speckle & weathered crack
        for (let k = 0; k < 5; k++) {
          const sx = x + 5 + Math.floor(h2(col * 7 + k, r, 31) * (cw - 10));
          const sy = y + 5 + Math.floor(h2(col, r * 7 + k, 43) * (rh - 10));
          px(g, sx, sy, 2, 2, k % 2 ? "#554d66" : "#2f293c");
        }
        // Occasional subtle gold corner stud
        if ((r + col) % 3 === 0) {
          px(g, x + 4, y + 4, 2, 2, "#8c6d3c");
        }
      }
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1B. TWILIGHT BLUE-SLATE FANTASY FORGE FLAGSTONES (128x128 seamless)
  // ---------------------------------------------------------------------------
  function makeForgeFloor() {
    const [c, g] = mk(128, 128);
    px(g, 0, 0, 128, 128, "#161924"); // deep slate mortar
    const stones = ["#292f3e", "#2f3647", "#353d50", "#252a38", "#31384a"];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const x = col * 32, y = r * 32;
        const base = stones[Math.floor(h2(col + 5, r + 9, 23) * stones.length)];
        px(g, x + 2, y + 2, 29, 29, base);
        // Subtle cool slate bevel
        px(g, x + 2, y + 2, 28, 2, "#414a60");
        px(g, x + 2, y + 2, 2, 28, "#3a4256");
        px(g, x + 3, y + 29, 28, 2, "#1c202d");
        px(g, x + 29, y + 3, 2, 28, "#1f2433");
        // Subtle pixel weathering
        for (let k = 0; k < 4; k++) {
          const sx = x + 6 + Math.floor(h2(col * 11 + k, r, 53) * 18);
          const sy = y + 6 + Math.floor(h2(col, r * 11 + k, 61) * 18);
          px(g, sx, sy, 2, 2, k % 2 ? "#3e465c" : "#1f2433");
        }
      }
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1C. GLOWING GOLDEN ARCANE RUNE CIRCLE FOR ANVIL (192x192 transparent)
  // ---------------------------------------------------------------------------
  function makeRuneCircle() {
    const [c, g] = mk(192, 192);
    const cx = 96, cy = 96;
    // Soft golden aura glow
    const gr = g.createRadialGradient(cx, cy, 48, cx, cy, 94);
    gr.addColorStop(0, "rgba(255, 224, 118, 0)");
    gr.addColorStop(0.68, "rgba(255, 214, 96, 0.38)");
    gr.addColorStop(0.84, "rgba(255, 238, 158, 0.55)");
    gr.addColorStop(1, "rgba(255, 200, 72, 0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, 94, 0, Math.PI * 2); g.fill();
    // Crisp glowing outer & inner pixel rings
    g.strokeStyle = "#fff4b8"; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, 82, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#ffd25a"; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 66, 0, Math.PI * 2); g.stroke();
    // 16 pixel rune glyphs around the ring
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI * 2 / 16;
      const rx = Math.round(cx + Math.cos(a) * 74);
      const ry = Math.round(cy + Math.sin(a) * 74);
      px(g, rx - 2, ry - 3, 2, 6, "#fff7c8");
      if (i % 2 === 0) px(g, rx, ry - 1, 3, 2, "#ffd966");
      else px(g, rx - 3, ry + 1, 5, 2, "#ffd966");
    }
    // Small sparkling rune motes inside
    for (const [sx, sy] of [[84, 114], [108, 118], [96, 124], [76, 98], [116, 94]]) {
      px(g, sx, sy, 3, 3, "#a8e6ff");
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1D. GOTHIC CYAN-VIOLET STAINED GLASS WINDOW (64x96 transparent)
  // ---------------------------------------------------------------------------
  function makeGothicCyanGlass() {
    const [c, g] = mk(64, 96);
    g.save();
    g.beginPath();
    g.moveTo(4, 92); g.lineTo(4, 38);
    g.quadraticCurveTo(4, 8, 32, 4);
    g.quadraticCurveTo(60, 8, 60, 38);
    g.lineTo(60, 92); g.closePath(); g.clip();
    const gr = g.createLinearGradient(0, 6, 0, 92);
    gr.addColorStop(0, "#7df2ff");
    gr.addColorStop(0.35, "#5cc8f5");
    gr.addColorStop(0.68, "#7b84e8");
    gr.addColorStop(1, "#4c6fa8");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 96);
    // Rose trefoil top highlight
    g.fillStyle = "#c8ffff";
    g.beginPath(); g.arc(32, 22, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e88fff";
    g.beginPath(); g.arc(16, 36, 5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(48, 36, 5, 0, Math.PI * 2); g.fill();
    // Gothic stone mullion lattice
    g.strokeStyle = "#1d2230"; g.lineWidth = 3;
    for (const x of [20, 32, 44]) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 96); g.stroke(); }
    for (let y = 40; y < 96; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
    g.restore();
    g.strokeStyle = "#232838"; g.lineWidth = 5;
    g.beginPath();
    g.moveTo(4, 92); g.lineTo(4, 38);
    g.quadraticCurveTo(4, 8, 32, 4);
    g.quadraticCurveTo(60, 8, 60, 38);
    g.lineTo(60, 92); g.closePath(); g.stroke();
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1E. HANDCRAFTED PIXEL-ART STONE FORGE BRICK TEXTURE (64x64)
  // ---------------------------------------------------------------------------
  function makeForgeHearthTex() {
    const [c, g] = mk(64, 64);
    px(g, 0, 0, 64, 64, "#1b1e28");
    const stones = ["#363c4d", "#41485c", "#2f3444", "#4a5268"];
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 8;
      for (let col = -1; col <= 4; col++) {
        const x = col * 16 + off, y = r * 8;
        const colS = stones[Math.floor(h2(col + 3, r + 7, 71) * stones.length)];
        px(g, x + 1, y + 1, 14, 6, colS);
        px(g, x + 1, y + 1, 13, 1, "#5c657d");
        px(g, x + 1, y + 6, 14, 1, "#222633");
      }
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1F. ROYAL LIBRARY VELVET RUGS (RUNE CIRCLE & GOLDEN CROWN CREST) (192x144)
  // ---------------------------------------------------------------------------
  function makeLibraryRug(kind) {
    const [c, g] = mk(192, 144);
    px(g, 0, 0, 192, 144, "#240a14");
    px(g, 3, 3, 186, 138, "#6e1529");
    px(g, 7, 7, 178, 130, "#c99b49");
    px(g, 11, 11, 170, 122, "#631224");
    for (const [cx, cy] of [[15, 15], [169, 15], [15, 121], [169, 121]]) {
      px(g, cx, cy, 8, 8, "#d9ad55");
      px(g, cx + 2, cy + 2, 4, 4, "#631224");
    }
    for (let x = 26; x < 166; x += 6) {
      px(g, x, 15, 3, 2, "#b88738");
      px(g, x, 127, 3, 2, "#b88738");
    }
    for (let y = 26; y < 118; y += 6) {
      px(g, 15, y, 2, 3, "#b88738");
      px(g, 175, y, 2, 3, "#b88738");
    }
    if (kind === "rune") {
      g.strokeStyle = "#f0cc75"; g.lineWidth = 3;
      g.beginPath(); g.arc(96, 72, 48, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#d4a652"; g.lineWidth = 2;
      g.beginPath(); g.arc(96, 72, 36, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI * 2 / 12;
        px(g, 96 + Math.cos(a) * 42 - 2, 72 + Math.sin(a) * 42 - 2, 4, 4, "#ffe694");
      }
    } else {
      px(g, 76, 80, 40, 8, "#d9ad55");
      px(g, 78, 66, 6, 14, "#d9ad55");
      px(g, 93, 60, 6, 20, "#f0ce7d");
      px(g, 108, 66, 6, 14, "#d9ad55");
      px(g, 84, 72, 24, 8, "#c99b49");
      px(g, 79, 62, 4, 4, "#ffe89e");
      px(g, 94, 56, 4, 4, "#fff5cc");
      px(g, 109, 62, 4, 4, "#ffe89e");
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1G. MIDNIGHT OBSIDIAN-NAVY BRICK FLOOR FOR DUNGEON PORTAL ROOM (128x128)
  // ---------------------------------------------------------------------------
  function makeGateFloor() {
    const [c, g] = mk(128, 128);
    px(g, 0, 0, 128, 128, "#0d121c");
    const stones = ["#161e2e", "#1c263a", "#212d45", "#131926"];
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 16;
      for (let col = -1; col <= 4; col++) {
        const x = col * 32 + off, y = r * 32;
        const base = stones[Math.floor(h2(col + 7, r + 3, 89) * stones.length)];
        px(g, x + 2, y + 2, 29, 29, base);
        px(g, x + 2, y + 2, 28, 2, "#2c3b59");
        px(g, x + 2, y + 2, 2, 28, "#26334d");
        px(g, x + 3, y + 29, 28, 2, "#0f1521");
      }
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1H. SWIRLING VIOLET-MAGENTA PIXEL GALAXY PORTAL VORTEX (128x128 transparent)
  // ---------------------------------------------------------------------------
  function makePortalVortex() {
    const [c, g] = mk(128, 128);
    const cx = 64, cy = 64;
    const gr = g.createRadialGradient(cx, cy, 4, cx, cy, 62);
    gr.addColorStop(0, "#ffffff");
    gr.addColorStop(0.22, "#f0a6ff");
    gr.addColorStop(0.55, "#9c38e8");
    gr.addColorStop(0.85, "#42167a");
    gr.addColorStop(1, "rgba(32, 10, 64, 0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.fill();
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 0; i < 42; i++) {
        const t = i / 42;
        const a = arm * (Math.PI * 2 / 3) + t * 4.4;
        const r = 6 + t * 50;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const col = t < 0.35 ? "#ffffff" : t < 0.7 ? "#f59eff" : "#a855f7";
        px(g, x - 2, y - 2, 4, 4, col);
      }
    }
    for (let i = 0; i < 18; i++) {
      const a = i * 2.399, r = 10 + (i % 5) * 10;
      px(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, i % 2 ? "#ffffff" : "#ffe89e");
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1I. MIDNIGHT VIOLET-OBSIDIAN RITUAL CHAMBER FLOOR (128x128)
  // ---------------------------------------------------------------------------
  function makeRitualFloor() {
    const [c, g] = mk(128, 128);
    px(g, 0, 0, 128, 128, "#080710");
    const stones = ["#100e1c", "#141124", "#18142b", "#0d0b17"];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        const x = col * 32, y = r * 32;
        const base = stones[Math.floor(h2(col + 13, r + 5, 97) * stones.length)];
        px(g, x + 2, y + 2, 29, 29, base);
        px(g, x + 2, y + 2, 28, 2, "#241d3d");
        px(g, x + 2, y + 2, 2, 28, "#1e1833");
      }
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 1J. GOTHIC ARCHED MOONLIT WINDOW FOR RITUAL CHAMBER (64x96 transparent)
  // ---------------------------------------------------------------------------
  function makeMoonWindow() {
    const [c, g] = mk(64, 96);
    g.save();
    g.beginPath();
    g.moveTo(4, 92); g.lineTo(4, 38);
    g.quadraticCurveTo(4, 8, 32, 4);
    g.quadraticCurveTo(60, 8, 60, 38);
    g.lineTo(60, 92); g.closePath(); g.clip();
    // Deep moonlit sky
    const gr = g.createLinearGradient(0, 6, 0, 92);
    gr.addColorStop(0, "#1c2e54");
    gr.addColorStop(0.5, "#284478");
    gr.addColorStop(1, "#1a2845");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 96);
    // Glowing full pale-blue moon behind mullions
    const mg = g.createRadialGradient(32, 42, 4, 32, 42, 24);
    mg.addColorStop(0, "#e6f8ff");
    mg.addColorStop(0.55, "#8fd6ff");
    mg.addColorStop(1, "rgba(110, 190, 255, 0)");
    g.fillStyle = mg;
    g.beginPath(); g.arc(32, 42, 24, 0, Math.PI * 2); g.fill();
    // Gothic stone tracery mullions
    g.strokeStyle = "#1c2030"; g.lineWidth = 3;
    for (const x of [20, 32, 44]) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 96); g.stroke(); }
    for (let y = 36; y < 96; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
    g.restore();
    g.strokeStyle = "#3e4659"; g.lineWidth = 5;
    g.beginPath();
    g.moveTo(4, 92); g.lineTo(4, 38);
    g.quadraticCurveTo(4, 8, 32, 4);
    g.quadraticCurveTo(60, 8, 60, 38);
    g.lineTo(60, 92); g.closePath(); g.stroke();
    return c;
  }
  // ---------------------------------------------------------------------------
  function makeHallCarpet() {
    const [c, g] = mk(128, 128);
    // Deep plum outer edge
    px(g, 0, 0, 128, 128, "#2b1220");
    // Gold woven border trim
    px(g, 4, 0, 6, 128, "#b8893c");
    px(g, 118, 0, 6, 128, "#b8893c");
    px(g, 5, 0, 2, 128, "#e6c16c");
    px(g, 121, 0, 2, 128, "#e6c16c");
    // Inner dark ruby framing
    px(g, 12, 0, 104, 128, "#5e172a");
    px(g, 16, 0, 96, 128, "#741d34");
    // Subtle velvet weave horizontal texture
    for (let y = 0; y < 128; y += 4) {
      px(g, 16, y, 96, 1, "rgba(255, 196, 160, 0.06)");
      px(g, 16, y + 2, 96, 1, "rgba(20, 4, 12, 0.14)");
    }
    // Gold geometric border dashes
    for (let y = 2; y < 128; y += 8) {
      px(g, 13, y, 2, 4, "#d4a652");
      px(g, 113, y, 2, 4, "#d4a652");
    }
    // Center royal diamond firefly motif (2 per tile)
    for (const cy of [32, 96]) {
      for (let dy = -16; dy <= 16; dy += 2) {
        const w = (16 - Math.abs(dy)) * 2;
        px(g, 64 - w / 2, cy + dy, w, 2, "#87233d");
      }
      for (let dy = -12; dy <= 12; dy += 2) {
        const w = (12 - Math.abs(dy)) * 2;
        if (Math.abs(dy) >= 10 || w <= 4) {
          px(g, 64 - w / 2, cy + dy, w, 2, "#cfa04e");
        } else {
          px(g, 64 - w / 2, cy + dy, 2, 2, "#cfa04e");
          px(g, 64 + w / 2 - 2, cy + dy, 2, 2, "#cfa04e");
        }
      }
      // Small golden firefly diamond core
      px(g, 62, cy - 4, 4, 8, "#f0cb75");
      px(g, 60, cy - 2, 8, 4, "#f0cb75");
      px(g, 63, cy - 1, 2, 2, "#fff5cc");
    }
    return c;
  }

  // ---------------------------------------------------------------------------
  // 3. HERO SANCTUARY CIRCULAR MEDALLION MOSAIC (256x256 transparent)
  // ---------------------------------------------------------------------------
  function makeSanctuaryMosaic() {
    const [c, g] = mk(256, 256);
    const cx = 128, cy = 128;
    // Outer shadow & obsidian ring
    g.fillStyle = "rgba(12, 8, 22, 0.55)";
    g.beginPath(); g.arc(cx, cy, 126, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#261d36";
    g.beginPath(); g.arc(cx, cy, 122, 0, Math.PI * 2); g.fill();
    // Antique gold outer ring
    g.strokeStyle = "#c99b49"; g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, 118, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#f0ce7d"; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 113, 0, Math.PI * 2); g.stroke();
    // Middle indigo sanctuary ring
    g.fillStyle = "#312547";
    g.beginPath(); g.arc(cx, cy, 108, 0, Math.PI * 2); g.fill();
    // 10 radial golden rune rays
    g.strokeStyle = "rgba(218, 174, 92, 0.45)"; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 10;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      g.lineTo(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
      g.stroke();
    }
    // Inner warm rune ring
    g.strokeStyle = "#d9ad5b"; g.lineWidth = 3;
    g.beginPath(); g.arc(cx, cy, 64, 0, Math.PI * 2); g.stroke();
    // 8-point compass star in center
    g.fillStyle = "#473566";
    g.beginPath(); g.arc(cx, cy, 60, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const r = i % 2 === 0 ? 54 : 38;
      g.fillStyle = i % 2 === 0 ? "#d9ad5b" : "#9c7438";
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.lineTo(cx + Math.cos(a + 0.28) * 16, cy + Math.sin(a + 0.28) * 16);
      g.lineTo(cx + Math.cos(a - 0.28) * 16, cy + Math.sin(a - 0.28) * 16);
      g.closePath(); g.fill();
    }
    // Warm golden center glow
    const gr = g.createRadialGradient(cx, cy, 6, cx, cy, 86);
    gr.addColorStop(0, "rgba(255, 220, 128, 0.45)");
    gr.addColorStop(0.5, "rgba(255, 184, 84, 0.16)");
    gr.addColorStop(1, "rgba(255, 184, 84, 0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, 86, 0, Math.PI * 2); g.fill();
    return c;
  }

  // ---------------------------------------------------------------------------
  // 4. ROYAL FIREFLY GUILD TAPESTRY BANNER (48x72 transparent)
  // ---------------------------------------------------------------------------
  function makeHallBanner() {
    const [c, g] = mk(48, 72);
    // Dark outline
    px(g, 4, 2, 40, 56, "#1f0d16");
    for (let i = 0; i < 12; i++) px(g, 4 + i, 58 + i, 40 - i * 2, 2, "#1f0d16");
    // Main burgundy velvet cloth
    px(g, 6, 4, 36, 52, "#6e192d");
    for (let i = 0; i < 10; i++) px(g, 6 + i, 56 + i, 36 - i * 2, 2, "#6e192d");
    // Vertical drapery shading
    px(g, 6, 4, 5, 52, "#521120");
    px(g, 37, 4, 5, 52, "#521120");
    px(g, 15, 4, 4, 54, "#852139");
    // Gold border trim
    px(g, 8, 6, 32, 2, "#d4a652");
    px(g, 8, 6, 2, 48, "#d4a652");
    px(g, 38, 6, 2, 48, "#d4a652");
    px(g, 9, 54, 30, 2, "#b8893c");
    // Golden Firefly Lantern Emblem in center
    px(g, 22, 16, 4, 3, "#e6c16c"); // lantern ring
    px(g, 18, 19, 12, 3, "#c49442"); // cap
    px(g, 16, 22, 16, 16, "#2c1b29"); // frame
    px(g, 18, 24, 12, 12, "#ffbf54"); // warm glow
    px(g, 20, 26, 8, 8, "#ffe48f");
    px(g, 22, 28, 4, 4, "#fffbe0");
    px(g, 17, 38, 14, 3, "#c49442"); // base
    // Stylized wings flanking the lantern
    for (const s of [-1, 1]) {
      px(g, 24 + s * 10 - (s < 0 ? 4 : 0), 23, 4, 3, "#e6c16c");
      px(g, 24 + s * 12 - (s < 0 ? 4 : 0), 26, 4, 6, "#d4a652");
      px(g, 24 + s * 10 - (s < 0 ? 3 : 0), 32, 3, 4, "#b8893c");
    }
    // Bottom gold tassel
    px(g, 22, 66, 4, 5, "#e6c16c");
    px(g, 23, 65, 2, 2, "#fff0b5");
    return c;
  }

  // ---------------------------------------------------------------------------
  // 5. GOTHIC STAINED GLASS WINDOW (64x96 transparent)
  // ---------------------------------------------------------------------------
  function makeHallGlass() {
    const [c, g] = mk(64, 96);
    // Pointed gothic arch clip
    g.save();
    g.beginPath();
    g.moveTo(4, 92);
    g.lineTo(4, 36);
    g.quadraticCurveTo(4, 8, 32, 4);
    g.quadraticCurveTo(60, 8, 60, 36);
    g.lineTo(60, 92);
    g.closePath();
    g.clip();
    // Twilight indigo & amethyst glass gradient
    const gr = g.createLinearGradient(0, 4, 0, 92);
    gr.addColorStop(0, "#3a4c94");
    gr.addColorStop(0.45, "#5a4b8f");
    gr.addColorStop(0.8, "#8c5c75");
    gr.addColorStop(1, "#c78858");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 96);
    // Diamond stained glass mosaic grid
    g.strokeStyle = "#1c1829"; g.lineWidth = 2;
    for (let y = 0; y < 96; y += 16) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke();
    }
    for (const x of [18, 32, 46]) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 96); g.stroke();
    }
    // Warm golden rose-window sun/lantern centerpiece
    const rg = g.createRadialGradient(32, 42, 3, 32, 42, 22);
    rg.addColorStop(0, "#fff8d6");
    rg.addColorStop(0.45, "#ffc966");
    rg.addColorStop(1, "rgba(255, 168, 72, 0)");
    g.fillStyle = rg;
    g.beginPath(); g.arc(32, 42, 22, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#1c1829"; g.lineWidth = 2;
    g.beginPath(); g.arc(32, 42, 13, 0, Math.PI * 2); g.stroke();
    // Glowing lantern silhouette inside rose
    px(g, 28, 36, 8, 12, "#fff2b2");
    px(g, 30, 38, 4, 8, "#ffffff");
    g.restore();
    // Heavy stone arch frame outline
    g.strokeStyle = "#262233"; g.lineWidth = 4;
    g.beginPath();
    g.moveTo(4, 92);
    g.lineTo(4, 36);
    g.quadraticCurveTo(4, 8, 32, 4);
    g.quadraticCurveTo(60, 8, 60, 36);
    g.lineTo(60, 92);
    g.closePath(); g.stroke();
    return c;
  }

  // ---------------------------------------------------------------------------
  // 6. HANDCRAFTED ROYAL FIREFLY THRONE (80x96 transparent)
  // ---------------------------------------------------------------------------
  function makeHallThrone() {
    const [c, g] = mk(80, 96);
    // Dark outline silhouette
    px(g, 16, 12, 48, 76, "#1a111a");
    px(g, 22, 4, 36, 14, "#1a111a");
    // Sculpted dark mahogany backrest
    px(g, 18, 14, 44, 60, "#3b2329");
    px(g, 20, 16, 40, 56, "#4f2e34");
    // Ornate golden top crown & firefly crest
    px(g, 24, 6, 32, 10, "#c79642");
    px(g, 28, 8, 24, 6, "#e8c46d");
    px(g, 36, 2, 8, 12, "#f2d685");
    px(g, 38, 4, 4, 6, "#fff7cc"); // glowing firefly gem
    // Side spire finials
    for (const sx of [16, 58]) {
      px(g, sx, 10, 6, 54, "#b88738");
      px(g, sx + 1, 12, 2, 50, "#e8c46d");
      px(g, sx + 1, 6, 4, 5, "#f2d685");
    }
    // Deep crimson velvet tufted cushion back
    px(g, 24, 20, 32, 42, "#7d1c32");
    px(g, 26, 22, 28, 38, "#94233d");
    // Gold tufting buttons
    for (const bx of [32, 46]) for (const by of [28, 40, 52]) {
      px(g, bx, by, 2, 2, "#e8c46d");
    }
    // Seat & armrests
    px(g, 10, 56, 60, 12, "#2a1921");
    px(g, 12, 58, 56, 8, "#b88738");
    px(g, 18, 58, 44, 14, "#8a1f36"); // seat velvet
    px(g, 20, 60, 40, 8, "#a82945");
    // Heavy carved armrests with gold caps
    for (const ax of [8, 62]) {
      px(g, ax, 48, 10, 34, "#3b2329");
      px(g, ax + 1, 46, 8, 5, "#d9ab55");
      px(g, ax + 2, 52, 6, 26, "#57343a");
    }
    // Base legs & gold trim
    px(g, 14, 72, 52, 16, "#331e24");
    px(g, 16, 74, 48, 4, "#cfa04e");
    px(g, 12, 84, 56, 6, "#24161e");
    px(g, 14, 85, 52, 2, "#b88738");
    return c;
  }

  // ---------------------------------------------------------------------------
  // 7. HANDCRAFTED 2-FRAME CHIBI HD-2D NPC SPRITES (32x40, matching lantern_keeper_v2)
  // ---------------------------------------------------------------------------
  function drawNpcBase(g, pal, frame) {
    const bob = frame ? 1 : 0;
    const stepL = frame ? -1 : 0, stepR = frame ? 1 : 0;
    const O = "#1c1624"; // crisp dark pixel outline

    // Boots / Feet
    px(g, 10, 34 + stepL, 5, 4, O);
    px(g, 17, 34 + stepR, 5, 4, O);
    px(g, 11, 35 + stepL, 3, 2, pal.boot);
    px(g, 18, 35 + stepR, 3, 2, pal.boot);

    // Torso / Robe / Tunic
    px(g, 8, 20 + bob, 16, 15, O);
    px(g, 9, 21 + bob, 14, 13, pal.body);
    px(g, 10, 21 + bob, 12, 11, pal.bodyHi);
    // Center trim / apron / vest
    if (pal.trim) {
      px(g, 12, 22 + bob, 8, 11, pal.trim);
      px(g, 13, 23 + bob, 6, 9, pal.trimHi || pal.trim);
    }
    // Belt
    px(g, 9, 27 + bob, 14, 2, pal.belt || "#3b2618");
    px(g, 15, 27 + bob, 2, 2, "#e8c46d");

    // Arms & Hands
    px(g, 6, 21 + bob, 3, 9, O);
    px(g, 23, 21 + bob, 3, 9, O);
    px(g, 7, 22 + bob, 2, 6, pal.sleeve || pal.body);
    px(g, 23, 22 + bob, 2, 6, pal.sleeve || pal.body);
    px(g, 7, 28 + bob, 2, 2, pal.skin);
    px(g, 23, 28 + bob, 2, 2, pal.skin);

    // Chibi Head (big expressive proportions matching lantern_keeper_v2)
    px(g, 8, 6 + bob, 16, 14, O);
    px(g, 9, 7 + bob, 14, 12, pal.skin);
    px(g, 9, 7 + bob, 14, 3, pal.skinSh || pal.skin);
    // Cheeks
    px(g, 10, 15 + bob, 2, 1, "#e89b96");
    px(g, 20, 15 + bob, 2, 1, "#e89b96");
    // Eyes
    px(g, 11, 13 + bob, 2, 3, "#1f1829");
    px(g, 19, 13 + bob, 2, 3, "#1f1829");
    px(g, 11, 13 + bob, 1, 1, "#ffffff");
    px(g, 19, 13 + bob, 1, 1, "#ffffff");

    // Hair base
    px(g, 8, 5 + bob, 16, 6, pal.hair);
    px(g, 9, 6 + bob, 14, 3, pal.hairHi);
    px(g, 8, 9 + bob, 3, 7, pal.hair);
    px(g, 21, 9 + bob, 3, 7, pal.hair);
  }

  function makeNpc(kind, frame) {
    const [c, g] = mk(32, 40);
    const bob = frame ? 1 : 0;

    if (kind === "smith") {
      drawNpcBase(g, {
        boot: "#3a2518", body: "#8c2c24", bodyHi: "#a8382e",
        trim: "#4d3524", trimHi: "#63452f", belt: "#2b1b12",
        skin: "#f0bfa0", skinSh: "#d9a282", hair: "#4a3325", hairHi: "#694936"
      }, frame);
      // Thick blacksmith beard
      px(g, 10, 16 + bob, 12, 4, "#4a3325");
      px(g, 12, 19 + bob, 8, 2, "#38251a");
      // Heavy iron hammer in right hand
      const hy = frame ? -2 : 0;
      px(g, 25, 16 + bob + hy, 2, 13, "#6b472d");
      px(g, 22, 13 + bob + hy, 8, 5, "#2b3038");
      px(g, 23, 14 + bob + hy, 6, 3, "#8f9aa6");
      px(g, 23, 14 + bob + hy, 6, 1, "#c8d2dc");
    } else if (kind === "librarian") {
      drawNpcBase(g, {
        boot: "#241d33", body: "#1f3d52", bodyHi: "#2b526e",
        trim: "#c99b49", trimHi: "#244761", belt: "#b88738",
        skin: "#f7d4be", skinSh: "#e3bba3", hair: "#b8bfd4", hairHi: "#dce2f2"
      }, frame);
      // Scholar hood & round spectacles
      px(g, 7, 4 + bob, 18, 5, "#1f3d52");
      px(g, 9, 5 + bob, 14, 2, "#36688a");
      px(g, 10, 12 + bob, 4, 4, "#c99b49");
      px(g, 18, 12 + bob, 4, 4, "#c99b49");
      px(g, 11, 13 + bob, 2, 2, "#9ce8ff");
      px(g, 19, 13 + bob, 2, 2, "#9ce8ff");
      px(g, 14, 13 + bob, 4, 1, "#c99b49");
      // Glowing open spellbook in hand
      px(g, 22, 23 + bob, 8, 7, "#3b2218");
      px(g, 23, 24 + bob, 6, 5, frame ? "#fff6c2" : "#e8f7ff");
      px(g, 25, 24 + bob, 2, 5, "#75d8ff");
    } else if (kind === "quest") {
      // Flowing royal crimson cape behind knight
      px(g, 6, 18 + bob, 20, 16, "#5e1324");
      px(g, 7, 19 + bob, 18, 14, "#851c33");
      drawNpcBase(g, {
        boot: "#48515e", body: "#7f8c9c", bodyHi: "#a3b0bf",
        trim: "#c99b49", trimHi: "#e8c46d", belt: "#5e1324",
        skin: "#f5cfb8", skinSh: "#dfb49b", hair: "#d4a652", hairHi: "#f0ce7d"
      }, frame);
      // Silver-gold knight helm & crimson plume
      px(g, 8, 4 + bob, 16, 7, "#8f9ca8");
      px(g, 10, 5 + bob, 12, 3, "#cdd6e0");
      px(g, 14, 1 + bob, 4, 5, "#a8203c");
      px(g, 15, 2 + bob, 2, 3, "#e03a5a");
      // Sword hilt at hip
      px(g, 4, 24 + bob, 4, 2, "#e8c46d");
      px(g, 5, 26 + bob, 2, 9, "#b8c4d1");
    } else if (kind === "gardener") {
      drawNpcBase(g, {
        boot: "#5c3b24", body: "#356e40", bodyHi: "#488f54",
        trim: "#d9c89e", trimHi: "#ebe0c0", belt: "#7a4e2d",
        skin: "#f5ccb0", skinSh: "#dea98a", hair: "#7a4b2a", hairHi: "#9e653b"
      }, frame);
      // Wide woven straw sunhat with green ribbon
      px(g, 4, 6 + bob, 24, 4, "#c99f4f");
      px(g, 6, 5 + bob, 20, 3, "#e6c373");
      px(g, 9, 2 + bob, 14, 4, "#d9b05f");
      px(g, 9, 5 + bob, 14, 2, "#3c8549");
      // Wooden herb basket with glowing mint leaves
      px(g, 22, 25 + bob, 8, 6, "#7a4e2d");
      px(g, 23, 26 + bob, 6, 4, "#a36c41");
      px(g, 23, 23 + bob, 6, 3, frame ? "#9cff8a" : "#5cc964");
    } else if (kind === "walker") {
      drawNpcBase(g, {
        boot: "#2e2036", body: "#4b2c5e", bodyHi: "#663e80",
        trim: "#361d45", trimHi: "#54306b", belt: "#c99b49",
        skin: "#f5cfb8", skinSh: "#dfb49b", hair: "#3d294a", hairHi: "#5c406e"
      }, frame);
      // Feathered bard cap
      px(g, 7, 4 + bob, 18, 5, "#4b2c5e");
      px(g, 9, 3 + bob, 14, 3, "#6e448a");
      px(g, 21, 1 + bob, 4, 5, "#e6c16c");
      px(g, 23, 0 + bob, 3, 3, "#fff0b5");
      // Warm glowing brass lantern in hand
      px(g, 24, 24 + bob, 6, 8, "#291e1a");
      px(g, 25, 25 + bob, 4, 6, frame ? "#ffe285" : "#ffbd52");
      px(g, 26, 26 + bob, 2, 4, "#fffbe0");
    }
    return c;
  }

  const assets = {
    hall_stone: makeHallStone(),
    forge_floor: makeForgeFloor(),
    forge_rune: makeRuneCircle(),
    forge_glass: makeGothicCyanGlass(),
    forge_brick: makeForgeHearthTex(),
    lib_rug_rune: makeLibraryRug("rune"),
    lib_rug_crown: makeLibraryRug("crown"),
    gate_floor: makeGateFloor(),
    portal_vortex: makePortalVortex(),
    ritual_floor: makeRitualFloor(),
    moon_window: makeMoonWindow(),
    hall_carpet: makeHallCarpet(),
    hall_mosaic: makeSanctuaryMosaic(),
    hall_banner: makeHallBanner(),
    hall_glass: makeHallGlass(),
    hall_throne: makeHallThrone()
  };

  for (const kind of ["smith", "librarian", "quest", "gardener", "walker"]) {
    assets["npc_" + kind + "_a"] = makeNpc(kind, 0);
    assets["npc_" + kind + "_b"] = makeNpc(kind, 1);
  }

  return assets;
};
