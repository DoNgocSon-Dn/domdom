"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=id=>fs.readFileSync(require.resolve("../js/"+id+".js"),"utf8");
const src=["config","hub","enemies","systems"].map(source).join("\n");

// Load a previous-format save, without any runtime movement or rig fields.
function simulate(kind,fps){
  let writes=0;
  const storage={
    getItem:key=>key==="hdd_save"?JSON.stringify({coins:37,pet:kind,quest:{stage:2}}):null,
    setItem(){writes++}
  };
  vm.runInNewContext(src+`
    const snapshot=JSON.stringify(save);
    assert.equal(save.pet,kind);
    assert.equal(save.coins,37);
    let room=1,time=0,groundPaths,golemPaths,warning=0;
    const p={x:260,y:320},enemies=[],skillFx=[];
    const walls=[[330,240,150,110]];
    function roomData(){return {pillars:walls}}
    buildPaths();
    resetPet();
    if(kind===null){
      followPet(1/fps);
      assert.equal(hubState.pet,null);
    }else{
      assert(!petRouteClear(p,{x:560,y:320}),"A pillar must block the pet's direct path");
      const dt=1/fps;
      function tick(){
        const pet=hubState.pet,prev={...pet};
        time+=dt;
        followPet(dt);
        assert(Number.isFinite(pet.dir)&&Number.isFinite(pet.speed));
        assert(Math.abs(pet.dir-prev.dir)<Math.PI/2,"Pet snapped to the opposite facing");
        assert(dist(prev,pet)<=320*dt+1e-6,"Pet teleported during a normal step");
        assert(Math.abs(dist(prev,pet)-pet.speed*dt)<1e-5);
        if(room){
          // Use an independent, finite obstacle instead of trusting the path cache.
          assert(clearPath(prev,pet,[[322,232,488,358]]),"Pet cut through the dungeon wall");
        }else assert(!hubBlocked(pet.x,pet.y,8),"Pet clipped through the hero pedestal");
      }
      function walk(x,y,speed=170){
        const a=p.x,b=p.y,n=Math.ceil(Math.hypot(x-a,y-b)/(dt*speed));
        for(let i=1;i<=n;i++){
          p.x=a+(x-a)*i/n;p.y=b+(y-b)*i/n;tick();
        }
      }
      function settle(){
        const pet=hubState.pet;
        for(let j=0;j<fps;j++)tick();
        assert(dist(p,pet)>=32&&dist(p,pet)<=57,kind+" stranded or overlapping hero in room "+room+" at "+fps+" Hz");
        const stopped={...pet};
        for(let j=0;j<fps;j++)tick();
        assert(dist(stopped,pet)<.1,"Idle pet wandered");
        assert(pet.speed<.1);
      }
      walk(310,320);walk(310,220);walk(510,220);walk(510,375);walk(260,375);settle();
      assert(hubState.pet.stride>0);
      // Reverse onto the pet and allow it to move aside.
      walk(hubState.pet.x,hubState.pet.y);settle();
      walk(660,375,350);settle();
      room=0;p.x=910;p.y=730;resetPet();
      walk(910,565);walk(1010,565);walk(1010,690);settle();
      assert.equal(hubState.pet.kind,kind);
    }
    assert.equal(JSON.stringify(save),snapshot);
  `,{assert,localStorage:storage,selectedHero:null,legacy:{normalize:()=>({})},fps,kind});
  assert.equal(writes,0);
}
for(const fps of [30,60,120])for(const kind of ["cat","fox","owl",null])simulate(kind,fps);

const T=vm.runInNewContext(source("vendor/three.min")+"\nwindow.THREE",{window:{}});
const build=vm.runInNewContext(source("dungeon-figures")+"\nbuildCompanion");
for(const kind of ["cat","fox","owl"]){
  const model=build(T,kind);
  for(let step=0;step<20;step++){
    model.animate(step/20,step/20,step*Math.PI/10,Math.sin(step));
    model.updateMatrixWorld(true);
    model.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
  }
  if(kind==="owl")continue;
  // Check actual leg transforms: left front and right hind reach forward together.
  const body=model.children[0];
  model.animate(0,0,0);
  const paws=body.children.filter(o=>o.isGroup&&o.position.y===6);
  assert.equal(paws.length,4);
  const rest=paws.map(o=>o.position.clone());
  model.animate(0,1,Math.PI/2);
  const directions=paws.map((o,i)=>Math.sign(o.position.z-rest[i].z)*Math.sign(rest[i].x*rest[i].z));
  assert(directions.every(d=>d!==0&&d===directions[0]),"Paws lost their diagonal gait");
}
console.log("3 pet rigs, 30/60/120 Hz movement, turns, castle and dungeon collision, legacy saves OK");
