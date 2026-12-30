"use strict";
// Ghép các phần cùng hình học vào một lượt vẽ. Ma trận con theo hệ Z lên của Blender.
const streetModels=(()=>{
  function build(T,e){
    const m=new T.Group(),base=new T.Group(),batches=new Map();
    base.rotation.x=-Math.PI/2;
    base.scale.setScalar([16,16,15,15,17,21,26][e.role]);
    m.add(base);
    m.mat=new T.MeshLambertMaterial({flatShading:true});
    const nodes=streetMeshes[e.street][e.role];
    m.joints=nodes.map(([parent,id,color,v,tracks])=>{
      const j={parent,v:v.slice(),channels:Object.entries(tracks),local:new T.Matrix4(),world:new T.Matrix4(),
        xyz:new T.Vector3(),scale:new T.Vector3(),q:new T.Quaternion(),angles:new T.Euler(0,0,0,"ZYX")};
      if(id<0)return j;
      if(!batches.has(id)){
        const [vertices,indices]=streetMeshes.geometry[id],geo=new T.BufferGeometry();
        geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        const mesh=new T.InstancedMesh(geo,m.mat,nodes.filter(n=>n[1]===id).length);
        mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
        batches.set(id,mesh);base.add(mesh);
      }
      j.mesh=batches.get(id);j.index=j.mesh.count++;
      j.mesh.setColorAt(j.index,new T.Color(color));
      return j;
    });
    m.frame=0;
    return m;
  }
  function pose(m,e,dt){
    if(e.stun<=0&&!warning&&!e.spawnWarning)m.frame+=dt*(e.castUntil>time?8:4.8);
    const phase=e.role===6&&bossEnraged(e)?36:0;
    const f=phase+m.frame%(e.role===6?36:24),i=Math.floor(f);
    for(const j of m.joints){
      const v=j.v;
      for(const [k,samples] of j.channels)v[k]=samples[i]+(samples[i+1]-samples[i])*(f-i);
      j.local.compose(j.xyz.fromArray(v),j.q.setFromEuler(j.angles.set(v[3],v[4],v[5])),j.scale.fromArray(v,6));
      if(j.parent<0)j.world.copy(j.local);
      else j.world.multiplyMatrices(m.joints[j.parent].world,j.local);
      if(j.mesh){
        j.mesh.setMatrixAt(j.index,j.world);
        if(j.index===0)j.mesh.instanceMatrix.needsUpdate=true;
      }
    }
  }
  return {build,pose};
})();
