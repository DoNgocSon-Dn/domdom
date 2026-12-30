"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync(require.resolve("../js/enemies.js"),"utf8");
const p={},math=Object.create(Math),game={p,Math:math,room:1,time:1,C:{playerRadius:11,immunity:1},
  cellOf:()=>({}),move(o,x,y){o.x+=x;o.y+=y},syncSkBars(){}};
vm.runInNewContext(src.slice(src.indexOf("function reactToFoe"),src.indexOf("function batStep")),game);
for(const armor of [1,5]){
  let stun=0,push=0;
  for(let i=0;i<100;i++){
    Object.assign(p,{x:0,y:0,armor,hp:3,safe:0,stunnedUntil:0,recoil:null,controlReady:0});
    math.random=()=>(i+.5)/100;
    game.hurt(1,{x:-20,y:0});
    game.hurt(2,{x:20,y:0});
    assert.equal(p.armor,armor-1);
    if(p.stunnedUntil){assert.equal(p.stunnedUntil,1.25);assert.ok(!p.recoil);stun++}
    if(p.recoil){
      for(let j=0;j<20;j++)game.stepRecoil(.01);
      assert.ok(Math.abs(p.x-(armor===1?36:22))<1e-6);push++;
    }
    if(p.controlReady){
      p.safe=0;p.stunnedUntil=0;math.random=()=>0;
      game.hurt(1,{x:30,y:0});assert.equal(p.stunnedUntil,0);
    }
  }
  assert.deepEqual([stun,push],armor===1?[10,22]:[5,12]);
}
p.safe=p.controlReady=0;math.random=()=>.11;
game.hurt(1,{dx:0,dy:-1},true);game.stepRecoil(.17);
assert.equal(p.y,-22);

Object.assign(game,{arena:{reduced:false},mode:"play"});
game.beginLean(-30,0);
assert.equal(p.lean.x,-1);
assert.equal(game.leanAngle(),0);
game.time+=.09;const peak=game.leanAngle();
assert.ok(peak>.4&&peak<.5);
game.time+=.14;assert.ok(game.leanAngle()>0&&game.leanAngle()<peak);
game.time+=.17;assert.equal(game.leanAngle(),0);
game.beginLean(0,36);game.time+=.08;p.dashT=.1;
assert.equal(game.leanAngle(),0);assert.equal(p.lean,null);
