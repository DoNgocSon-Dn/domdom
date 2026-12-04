"use strict";

// Loaded only in the redesigned library iframe, after its hub builder.
(() => {
  const buildHub = window.buildHD2DHub;
  const folioUrl = new URL("folio.png", document.currentScript.src).href;
  window.buildHD2DHub = function buildReadingDesk(ctx) {
    const {T, HUB, hubState} = ctx;
    const npc = hubState.npcs.find(n => n.kind === "librarian");
    const station = HUB.props.find(p => p.kind === "book");
    const target = HUB.interact.find(t => t.id === npc.id);
    Object.assign(npc, {
      x:station.x - 10, y:station.y - 26,
      line:"Ta đang đối chiếu hình đom đóm trong mục lục. Đi vòng ra trước bục, con có thể mở sách hướng dẫn ở trang ta vừa đánh dấu."
    });
    Object.assign(target, {x:npc.x, y:npc.y});
    const hub = buildHub(ctx);
    const figure = hub.g.children.find(o => o.npcKind === npc.kind);
    const lectern = hub.g.children.find(o =>
      o.isGroup && o.position.x === station.x && o.position.z === station.y &&
      o.children.some(child => child.position.y === 35.5));
    if (!figure || !lectern) return hub;

    const texture = new T.TextureLoader().load(folioUrl, () => {
      // Hide the old pages and their halo only once the illustrated book is ready.
      for (const child of lectern.children) {
        if (child.isSprite || (child.position.y === 39.25 && Math.abs(child.position.x) === 12)) child.visible = false;
      }
      book.visible = true;
    });
    texture.colorSpace = T.SRGBColorSpace;
    texture.magFilter = texture.minFilter = T.NearestFilter;
    texture.generateMipmaps = false;
    texture.repeat.set(1/3, 1);
    const book = new T.Mesh(new T.PlaneGeometry(43, 31), new T.MeshLambertMaterial({map:texture, alphaTest:.45}));
    book.name = "library-desk-folio";
    book.rotation.x = .2 - Math.PI/2;
    book.position.set(0, 38.28, .55);
    book.receiveShadow = true;
    book.visible = false;
    lectern.add(book);

    const update = hub.update;
    const upright = figure.spr.rotation.x;
    let readingTime = 0, lastTime;
    hub.update = function updateReadingDesk(t, night) {
      update.call(this, t, night);
      if (!npc.talking && lastTime !== undefined) readingTime += Math.max(0, Math.min(.1, t-lastTime));
      lastTime = t;
      const beat = readingTime % 4.8;
      const turn = beat > 3.85 && beat < 4.65;
      const frame = turn ? (beat > 4.08 && beat < 4.42 ? 2 : 1) : 0;
      texture.offset.x = frame / 3;
      // Her feet remain on the floor while she reads across the spread, then leans in to turn a page.
      figure.spr.rotation.x = npc.talking ? upright : upright + .15 + (turn ? .13 : 0);
      figure.spr.rotation.z = npc.talking ? 0 : .05 * Math.sin(readingTime * 1.8) - (turn ? .07 : 0);
    };
    return hub;
  };
})();
