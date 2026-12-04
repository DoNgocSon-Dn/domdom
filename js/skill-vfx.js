// Handcrafted HD-2D Pixel-Art Skill VFX Engine for all 10 Heroes
// Uses crisp offscreen pixel-art textures & soft light blooms (zero raw untextured primitive blocks!).
"use strict";

window.createSkillVfx = function createSkillVfx({ T, scene, glowSprite }) {
  const seen = new WeakSet();
  const active = [];

  function mkTex(w, h, draw, nearest = true) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = !nearest;
    draw(g, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.magFilter = nearest ? T.NearestFilter : T.LinearFilter;
    t.minFilter = T.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  // 1. 10 UNIQUE SIGNATURE PIXEL-ART MAGIC CIRCLES (128x128 each — one custom emblem per hero!)
  function mkSigil(drawInner) {
    return mkTex(128, 128, (g) => {
      const cx = 64, cy = 64;
      const gr = g.createRadialGradient(cx, cy, 22, cx, cy, 62);
      gr.addColorStop(0, "rgba(255,255,255,0)");
      gr.addColorStop(0.7, "rgba(255,255,255,0.14)");
      gr.addColorStop(0.88, "rgba(255,255,255,0.42)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.5;
      g.beginPath(); g.arc(cx, cy, 56, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.68)"; g.lineWidth = 1.5;
      g.beginPath(); g.arc(cx, cy, 46, 0, Math.PI * 2); g.stroke();
      drawInner(g, cx, cy);
    }, true);
  }

  const sigils = {
    // Người Gác Đèn: 8-Ray Solar Lantern Compass
    flash: mkSigil((g, cx, cy) => {
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r = i % 2 === 0 ? 52 : 38;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        g.lineTo(cx + Math.cos(a + 0.22) * 14, cy + Math.sin(a + 0.22) * 14);
        g.lineTo(cx + Math.cos(a - 0.22) * 14, cy + Math.sin(a - 0.22) * 14);
        g.closePath(); g.fill();
      }
      g.strokeStyle = "#ffffff"; g.lineWidth = 2;
      g.strokeRect(cx - 10, cy - 10, 20, 20);
    }),
    // Phù Thủy Sương: 6-Branch Crystalline Snowflake Mandala
    ice: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const ex = cx + Math.cos(a) * 48, ey = cy + Math.sin(a) * 48;
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke();
        // Snowflake chevron branches
        for (const d of [24, 38]) {
          const bx = cx + Math.cos(a) * d, by = cy + Math.sin(a) * d;
          for (const s of [-0.6, 0.6]) {
            g.beginPath(); g.moveTo(bx, by);
            g.lineTo(bx + Math.cos(a + s) * 11, by + Math.sin(a + s) * 11); g.stroke();
          }
        }
      }
      g.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = i * Math.PI / 3;
        i ? g.lineTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18) : g.moveTo(cx + 18, cy);
      }
      g.stroke();
    }),
    // Kiếm Khách Gió: Triple Swirling Cyclone Spiral
    wind: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 3;
      for (let arm = 0; arm < 3; arm++) {
        g.beginPath();
        for (let i = 0; i <= 28; i++) {
          const t = i / 28, a = arm * (Math.PI * 2 / 3) + t * 2.6, r = 6 + t * 44;
          i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        g.stroke();
      }
    }),
    // Hiệp Sĩ Ánh Lửa: Fortified Flame-Crown & Heraldic Shield Cross
    shield: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - 22, cy - 22); g.lineTo(cx + 22, cy - 22); g.lineTo(cx + 18, cy + 8);
      g.lineTo(cx, cy + 28); g.lineTo(cx - 18, cy + 8); g.closePath(); g.stroke();
      g.fillStyle = "#ffffff";
      g.fillRect(cx - 3, cy - 16, 6, 32); g.fillRect(cx - 14, cy - 6, 28, 6);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
        g.lineTo(cx + Math.cos(a + 0.14) * 46, cy + Math.sin(a + 0.14) * 46);
        g.lineTo(cx + Math.cos(a - 0.14) * 46, cy + Math.sin(a - 0.14) * 46);
        g.closePath(); g.fill();
      }
    }),
    // Kỹ Sư Cơ Giáp: Clockwork Gear & Hex-Circuit Tech Sigil
    mech: mkSigil((g, cx, cy) => {
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        g.save(); g.translate(cx + Math.cos(a) * 51, cy + Math.sin(a) * 51); g.rotate(a);
        g.fillRect(-4, -4, 8, 8); g.restore();
      }
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.5;
      g.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = i * Math.PI / 3;
        i ? g.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32) : g.moveTo(cx + 32, cy);
      }
      g.stroke();
      g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.stroke();
    }),
    // Ninja Bóng Đêm: 4-Blade Shuriken & Shadow-Seal Circle
    stealth: mkSigil((g, cx, cy) => {
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 4; i++) {
        g.save(); g.translate(cx, cy); g.rotate(i * Math.PI / 2);
        g.beginPath(); g.moveTo(0, -48); g.lineTo(14, -14); g.lineTo(0, 0); g.lineTo(-8, -16); g.closePath(); g.fill();
        g.restore();
      }
      g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2;
      g.strokeRect(cx - 26, cy - 26, 52, 52);
    }),
    // Cung Thủ Rừng Xanh: Elven Crosshair Bullseye & Arrow Sights
    rain: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.5;
      g.beginPath(); g.arc(cx, cy, 26, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
        g.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56); g.stroke();
      }
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        g.beginPath(); g.arc(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36, 4, 0, Math.PI * 2); g.fill();
      }
    }),
    // Pháp Sư Linh Hồn: Necromantic 5-Point Soul Pentagram & 3 Spirit Gates
    summon: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.2;
      g.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 4 / 5;
        i ? g.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46) : g.moveTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46);
      }
      g.stroke();
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 3;
        g.beginPath(); g.arc(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 8, 0, Math.PI * 2); g.stroke();
      }
    }),
    // Nhà Giả Kim: Alchemical Transmutation Triangle & Flask Nodes
    poison: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 2.5;
      g.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 3;
        i ? g.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44) : g.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      }
      g.stroke();
      g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 3; i++) {
        const a = Math.PI / 2 + i * Math.PI * 2 / 3;
        g.beginPath(); g.arc(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36, 6, 0, Math.PI * 2); g.fill();
      }
    }),
    // Nữ Hoàng Huyết Nguyệt: Crimson Eclipse & Twin-Crescent Blood Circle
    moon: mkSigil((g, cx, cy) => {
      g.strokeStyle = "#ffffff"; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, cy, 22, 0, Math.PI * 2); g.stroke();
      // Opposing left & right crescent moons
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(cx + s * 28, cy, 16, s > 0 ? -1.3 : Math.PI - 1.3, s > 0 ? 1.3 : Math.PI + 1.3);
        g.stroke();
      }
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        g.fillRect(Math.round(cx + Math.cos(a) * 50) - 2, Math.round(cy + Math.sin(a) * 50) - 2, 4, 4);
      }
    })
  };
  sigils.cloneboom = sigils.stealth;
  const sigilTex = sigils.flash;

  // 2. Razor-Sharp Tapered Crescent Slash Arc (96x96)
  const slashTex = mkTex(96, 96, (g) => {
    g.save();
    g.translate(48, 48);
    for (let i = 0; i < 36; i++) {
      const t = i / 35;
      const a = -Math.PI * 0.65 + t * Math.PI * 1.3;
      const thick = Math.sin(t * Math.PI) * 11;
      const r = 34;
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, thick, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, thick * 0.45, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }, false);

  // 3. Soft Volumetric Light Pillar (64x128)
  const beamTex = mkTex(64, 128, (g) => {
    const gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.28, "rgba(255,255,255,0.38)");
    gr.addColorStop(0.5, "rgba(255,255,255,0.95)");
    gr.addColorStop(0.72, "rgba(255,255,255,0.38)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
    g.globalCompositeOperation = "destination-in";
    const vg = g.createLinearGradient(0, 0, 0, 128);
    vg.addColorStop(0, "rgba(255,255,255,0)");
    vg.addColorStop(0.25, "rgba(255,255,255,1)");
    vg.addColorStop(0.85, "rgba(255,255,255,1)");
    vg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = vg; g.fillRect(0, 0, 64, 128);
  }, false);

  // 4. Crisp Pixel-Art Ice Shard Crystal (32x48)
  const iceTex = mkTex(32, 48, (g) => {
    g.fillStyle = "#48a8e8";
    g.beginPath(); g.moveTo(16, 2); g.lineTo(27, 22); g.lineTo(23, 46); g.lineTo(9, 46); g.lineTo(5, 22); g.closePath(); g.fill();
    g.fillStyle = "#9ee8ff";
    g.beginPath(); g.moveTo(16, 4); g.lineTo(24, 22); g.lineTo(16, 44); g.lineTo(8, 22); g.closePath(); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(16, 6); g.lineTo(19, 20); g.lineTo(15, 36); g.lineTo(12, 20); g.closePath(); g.fill();
  }, true);

  // 5. Crisp Pixel-Art Energy Arrow (24x48)
  const arrowTex = mkTex(24, 48, (g) => {
    g.fillStyle = "#7aff66"; g.fillRect(10, 6, 4, 34);
    g.fillStyle = "#ffffff"; g.fillRect(11, 8, 2, 30);
    // Arrowhead
    g.fillStyle = "#fff8b8";
    g.beginPath(); g.moveTo(12, 46); g.lineTo(4, 32); g.lineTo(20, 32); g.closePath(); g.fill();
    // Fletching feathers
    g.fillStyle = "#a8ff94";
    g.fillRect(6, 4, 4, 8); g.fillRect(14, 4, 4, 8);
  }, true);

  // 6. Crisp Pixel-Art 4-Point Shuriken (32x32)
  const shurikenTex = mkTex(32, 32, (g) => {
    g.fillStyle = "#d89cff";
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(16, 16); g.rotate(i * Math.PI / 2);
      g.beginPath(); g.moveTo(0, -15); g.lineTo(5, -4); g.lineTo(0, 0); g.lineTo(-3, -5); g.closePath(); g.fill();
      g.restore();
    }
    g.fillStyle = "#ffffff"; g.fillRect(14, 14, 4, 4);
  }, true);

  // 7. Crisp Pixel-Art Flame Shield Crest (32x36)
  const shieldTex = mkTex(32, 36, (g) => {
    g.fillStyle = "#ff7a1f";
    g.beginPath(); g.moveTo(4, 4); g.lineTo(28, 4); g.lineTo(26, 22); g.lineTo(16, 34); g.lineTo(6, 22); g.closePath(); g.fill();
    g.fillStyle = "#ffd25a";
    g.beginPath(); g.moveTo(7, 7); g.lineTo(25, 7); g.lineTo(23, 20); g.lineTo(16, 30); g.lineTo(9, 20); g.closePath(); g.fill();
    g.fillStyle = "#fff8d6";
    g.fillRect(14, 10, 4, 14); g.fillRect(10, 14, 12, 4);
  }, true);

  // 8. Soft Sparkling Bubble / Cloud / Blood Moon Crescent (64x64)
  const bubbleTex = mkTex(32, 32, (g) => {
    const gr = g.createRadialGradient(16, 16, 2, 16, 16, 14);
    gr.addColorStop(0, "rgba(220,255,200,0.95)");
    gr.addColorStop(0.6, "rgba(100,255,90,0.65)");
    gr.addColorStop(1, "rgba(60,220,60,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(16, 16, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ffffff"; g.fillRect(10, 9, 4, 3);
  }, true);

  const moonTex = mkTex(64, 64, (g) => {
    g.fillStyle = "#ff2448";
    g.beginPath(); g.arc(32, 32, 24, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(42, 26, 20, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "#ff8fa3";
    g.beginPath(); g.arc(24, 34, 16, 0, Math.PI * 2); g.fill();
  }, true);

  const plane1 = new T.PlaneGeometry(1, 1);

  function makePlane(tex, color, op = 0.9, additive = true) {
    return new T.Mesh(plane1, new T.MeshBasicMaterial({
      map: tex, color, transparent: true, opacity: op,
      depthWrite: false, side: T.DoubleSide,
      blending: additive ? T.AdditiveBlending : T.NormalBlending
    }));
  }

  function makeSprite(tex, color, size, op = 0.95, additive = true) {
    const s = new T.Sprite(new T.SpriteMaterial({
      map: tex, color, transparent: true, opacity: op,
      depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending
    }));
    s.scale.set(size, size, 1);
    return s;
  }

  function spawn(mesh, life, update, now) {
    scene.add(mesh);
    active.push({ mesh, at: now, life, update });
    return mesh;
  }

  function spawnSigil(x, z, r, color, life, now, spin = 1.4, kind = "flash") {
    const m = makePlane(sigils[kind] || sigilTex, color, 0.92, true);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 2.5, z);
    spawn(m, life, (a, t) => {
      const sc = r * 2 * (0.45 + 0.55 * Math.min(1, a * 4.5));
      m.scale.set(sc, sc, 1);
      m.rotation.z = t * spin;
      m.material.opacity = a < 0.65 ? 0.92 : (1 - a) / 0.35 * 0.92;
    }, now);
  }

  function spawnSpark(x, y, z, vx, vy, vz, color, size, life, now) {
    const s = glowSprite(color, size);
    s.position.set(x, y, z);
    s.material.opacity = 0.95;
    spawn(s, life, a => {
      s.position.set(x + vx * a, Math.max(2, y + vy * a - 45 * a * a), z + vz * a);
      s.scale.setScalar(size * (1 - a * 0.7));
      s.material.opacity = (1 - a) * 0.95;
    }, now);
  }

  // Persistent duration auras (clean textured sprites/sigils — zero raw boxes!)
  const shieldAura = new T.Group();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const sp = makeSprite(shieldTex, "#ffffff", 24, 0.95, false);
    sp.position.set(Math.cos(a) * 44, 24, Math.sin(a) * 44);
    shieldAura.add(sp);
  }
  const shieldFloor = makePlane(sigils.shield, "#ff9933", 0.6, true);
  shieldFloor.rotation.x = -Math.PI / 2; shieldFloor.position.y = 2.4; shieldFloor.scale.set(96, 96, 1);
  shieldAura.add(shieldFloor);
  shieldAura.visible = false;
  scene.add(shieldAura);

  const mechAura = new T.Group();
  const mechSigil = makePlane(sigils.mech, "#4ce8ff", 0.78, true);
  mechSigil.rotation.x = -Math.PI / 2; mechSigil.position.y = 3; mechSigil.scale.set(92, 92, 1);
  const mechGlow = glowSprite("#4ce8ff", 78); mechGlow.position.y = 28; mechGlow.material.opacity = 0.28;
  mechAura.add(mechSigil, mechGlow);
  mechAura.visible = false;
  scene.add(mechAura);

  const moonAura = new T.Group();
  const moonCrescent = makeSprite(moonTex, "#ffffff", 48, 0.95, false);
  moonCrescent.position.y = 104;
  const moonGlow = glowSprite("#ff2848", 96); moonGlow.position.y = 104; moonGlow.material.opacity = 0.48;
  const moonSlashA = makePlane(slashTex, "#ff2a4d", 0.92, true);
  moonSlashA.rotation.x = -Math.PI / 2; moonSlashA.position.y = 18; moonSlashA.scale.set(126, 126, 1);
  const moonSlashB = makePlane(slashTex, "#ffd478", 0.75, true);
  moonSlashB.rotation.x = -Math.PI / 2; moonSlashB.position.y = 20; moonSlashB.scale.set(120, 120, 1);
  moonSlashB.rotation.z = Math.PI;
  moonAura.add(moonCrescent, moonGlow, moonSlashA, moonSlashB);
  moonAura.visible = false;
  scene.add(moonAura);

  function spawnArrow(x, z, now) {
    const ar = makeSprite(arrowTex, "#ffffff", 34, 0.95, true);
    const sx = x - 36, sy = 165;
    ar.position.set(sx, sy, z);
    spawn(ar, 0.26, a => {
      ar.position.set(sx + 36 * a, sy * (1 - a) + 14, z);
      ar.material.opacity = a < 0.8 ? 0.95 : (1 - a) * 4.75;
    }, now);
  }

  function onCast(fx, ox, oz, now) {
    const x = ox + fx.x, z = oz + fx.y, r = fx.r || 70;

    if (fx.kind === "flash") {
      // Người Gác Đèn: Solar Lantern Compass + Golden Sunbeam Pillar + Firefly Burst
      spawnSigil(x, z, r, "#ffe275", 0.85, now, 1.8, "flash");
      const beam = makePlane(beamTex, "#fff2a8", 0.85, true);
      beam.position.set(x, 90, z);
      spawn(beam, 0.65, a => {
        beam.scale.set(44 + a * 48, 185, 1);
        beam.material.opacity = (1 - a) * 0.85;
      }, now);
      for (let i = 0; i < 14; i++) {
        const ang = i * Math.PI * 2 / 14;
        spawnSpark(x, 22, z, Math.cos(ang) * r * 0.9, 32 + Math.random() * 26, Math.sin(ang) * r * 0.9, "#ffe885", 18, 0.65, now);
      }
    } else if (fx.kind === "ice") {
      // Phù Thủy Sương: Snowflake Mandala + 12 Crisp Pixel-Art Ice Shards
      spawnSigil(x, z, r, "#88e6ff", 1.15, now, -1.2, "ice");
      for (let i = 0; i < 12; i++) {
        const ang = i * Math.PI * 2 / 12 + (i % 2) * 0.2;
        const d = i % 2 ? r * 0.82 : r * 0.48;
        const sp = makeSprite(iceTex, "#ffffff", i % 2 ? 38 : 28, 0.95, false);
        const ix = x + Math.cos(ang) * d, iz = z + Math.sin(ang) * d;
        sp.position.set(ix, 0, iz);
        spawn(sp, 1.05, a => {
          const grow = Math.min(1, a * 7), fade = a < 0.72 ? 1 : (1 - a) / 0.28;
          const sz = (i % 2 ? 38 : 28) * fade;
          sp.scale.set(sz * 0.72, sz * grow, 1);
          sp.position.y = sz * grow * 0.45;
          sp.material.opacity = fade;
        }, now);
      }
    } else if (fx.kind === "wind") {
      // Kiếm Khách Gió: Crescent Wind Slashes + Cyclone Spiral Circle
      const dx = fx.x2 - fx.x, dy = fx.y2 - fx.y, yaw = -Math.atan2(dy, dx);
      for (let k = 0; k < 4; k++) {
        const sl = makePlane(slashTex, k % 2 ? "#e8fff8" : "#66ffcf", 0.92, true);
        sl.rotation.x = -Math.PI / 2; sl.rotation.z = yaw;
        sl.position.set(x + dx * (k + 0.5) / 4, 16, z + dy * (k + 0.5) / 4);
        spawn(sl, 0.45, a => {
          const sc = 48 + a * 44;
          sl.scale.set(sc, sc, 1);
          sl.material.opacity = (1 - a) * 0.92;
        }, now);
      }
      spawnSigil(ox + fx.x2, oz + fx.y2, 58, "#7affd4", 0.7, now, 3.8, "wind");
    } else if (fx.kind === "shield") {
      spawnSigil(x, z, 66, "#ff9933", 0.75, now, 2.2, "shield");
    } else if (fx.kind === "mech") {
      spawnSigil(x, z, 70, "#4ce8ff", 0.8, now, 2.8, "mech");
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI * 2 / 10;
        spawnSpark(x, 26, z, Math.cos(a) * 65, 28, Math.sin(a) * 65, i % 2 ? "#4ce8ff" : "#ffba42", 16, 0.5, now);
      }
    } else if (fx.kind === "stealth") {
      spawnSigil(x, z, 56, "#c27cff", 0.65, now, 3.2, "stealth");
      for (let i = 0; i < 6; i++) {
        const ang = i * Math.PI / 3;
        const sh = makeSprite(shurikenTex, "#ffffff", 20, 0.95, false);
        spawn(sh, 0.5, (a, t) => {
          sh.position.set(x + Math.cos(ang + t * 5) * (12 + a * 58), 20, z + Math.sin(ang + t * 5) * (12 + a * 58));
          sh.material.rotation = t * 14;
          sh.material.opacity = (1 - a) * 0.95;
        }, now);
      }
    } else if (fx.kind === "cloneboom") {
      spawnSigil(x, z, r, "#d95cff", 0.7, now, -2.5, "cloneboom");
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI * 2 / 12;
        spawnSpark(x, 20, z, Math.cos(a) * r, 30, Math.sin(a) * r, i % 2 ? "#ff66b2" : "#b866ff", 22, 0.55, now);
      }
    } else if (fx.kind === "rain") {
      const tx = ox + (fx.x2 ?? fx.x), tz = oz + (fx.y2 ?? fx.y);
      spawnSigil(tx, tz, r, "#8aff66", 1.5, now, 1.0, "rain");
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r * 0.85;
        spawnArrow(tx + Math.cos(ang) * d, tz + Math.sin(ang) * d, now);
      }
    } else if (fx.kind === "summon") {
      spawnSigil(x, z, 86, "#5cf2dc", 1.25, now, -1.6, "summon");
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3;
        const bm = makePlane(beamTex, "#72f5e6", 0.8, true);
        bm.position.set(x + Math.cos(a) * 34, 72, z + Math.sin(a) * 34);
        spawn(bm, 0.75, tA => {
          bm.scale.set(28 * (1 - tA * 0.5), 145, 1);
          bm.material.opacity = (1 - tA) * 0.8;
        }, now);
      }
    } else if (fx.kind === "poison") {
      spawnSigil(x, z, 68, "#7aff5c", 1.1, now, 1.2, "poison");
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        spawnSpark(x + Math.cos(a) * 16, 20, z + Math.sin(a) * 16, 0, 56, 0, "#9cff78", 16, 0.75, now);
      }
    } else if (fx.kind === "moon") {
      spawnSigil(x, z, 78, "#ff2448", 0.9, now, 2.2, "moon");
    }
  }

  return {
    update(ox, oz, hx, hz, now, p, zones, skillFx) {
      for (const fx of skillFx) {
        if (seen.has(fx) || fx.kind === "petbolt") continue;
        seen.add(fx);
        onCast(fx, ox, oz, now);
      }

      for (const zn of zones) {
        if (zn.kind === "rain" && Math.random() < 0.42) {
          const ang = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * zn.r * 0.9;
          spawnArrow(ox + zn.x + Math.cos(ang) * d, oz + zn.y + Math.sin(ang) * d, now);
        } else if (zn.kind === "poison" && Math.random() < 0.35) {
          const ang = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * zn.r * 0.85;
          const b = makeSprite(bubbleTex, "#ffffff", 16, 0.85, true);
          const bx = ox + zn.x + Math.cos(ang) * d, bz = oz + zn.y + Math.sin(ang) * d;
          b.position.set(bx, 8, bz);
          spawn(b, 0.7, a => {
            b.position.y = 8 + a * 32;
            b.scale.setScalar(16 * Math.sin(a * Math.PI));
            b.material.opacity = (1 - a) * 0.85;
          }, now);
        }
      }

      shieldAura.visible = p.shieldT > 0;
      if (shieldAura.visible) {
        shieldAura.position.set(hx, 0, hz);
        shieldAura.rotation.y = now * 3.0;
      }
      mechAura.visible = p.mechT > 0;
      if (mechAura.visible) {
        mechAura.position.set(hx, 0, hz);
        mechSigil.rotation.z = now * 3.6;
      }
      moonAura.visible = p.moonT > 0;
      if (moonAura.visible) {
        moonAura.position.set(hx, 0, hz);
        moonSlashA.rotation.z = now * 6.5;
        moonSlashB.rotation.z = now * 6.5 + Math.PI;
      }

      for (let i = active.length - 1; i >= 0; i--) {
        const it = active[i];
        const a = (now - it.at) / it.life;
        if (a >= 1 || a < 0) {
          scene.remove(it.mesh);
          active.splice(i, 1);
        } else {
          it.update(a, now);
        }
      }
    }
  };
};
