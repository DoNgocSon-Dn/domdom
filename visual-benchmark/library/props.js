"use strict";
{
  const buildHub = window.buildHD2DHub;
  window.buildHD2DHub = function(ctx) {
    const hub = buildHub(ctx);
    const {T} = ctx;
    const topTexture = ctx.texOf(parent.libraryShelfTop);
    const topMaterial = new T.MeshLambertMaterial({map:topTexture});
    const shelves = [];
    for (const group of hub.g.children) {
      if (!group.isGroup || group.position.x > 620 || group.position.z < 550 || group.position.z > 830) continue;
      const cabinet = group.children.find(child => Array.isArray(child.material) && child.material[4]?.map?.image === parent.libraryShelfCanvas);
      if (!cabinet) continue;
      const {width,height,depth} = cabinet.geometry.parameters;
      const surface = new T.Mesh(new T.PlaneGeometry(width+6,depth+4),topMaterial);
      surface.rotation.x = -Math.PI/2;
      surface.position.y = height+5.05;
      surface.receiveShadow = true;
      surface.name = "Library shelf top";
      group.add(surface);
      shelves.push({group,top:surface.position.y});
    }

    // The five original spellbooks are four hinged box meshes and a blue halo.
    const books = hub.g.children.filter(group => group.isGroup && group.children.length===5
      && group.children[4].isSprite && group.children[0].scale.x===10 && group.children[2].scale.x===8);
    const frontFirst = shelves.filter(shelf => !shelf.group.rotation.y)
      .sort((a,b) => b.group.position.z-a.group.position.z || a.group.position.x-b.group.position.x);
    books.forEach((animatedBook,index) => {
      const shelf = frontFirst[index];
      if (!shelf) return;
      // Move the actual pages; the hub's animation still owns the original transform.
      const book = new T.Group();
      book.name = "Shelved grimoire";
      book.add(...animatedBook.children.filter(part => part.isMesh));
      hub.g.remove(animatedBook);
      book.rotation.y = (index%3-1)*.10;
      const bottom = new T.Box3().setFromObject(book).min.y;
      book.position.set(index%2 ? -18 : 18,shelf.top-bottom,0);
      shelf.group.add(book);
    });
    return hub;
  };
}
