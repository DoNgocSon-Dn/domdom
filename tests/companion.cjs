"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=fs.readFileSync(path.join(__dirname,"../js/companion.js"),"utf8");
const cells=[null,{},{}],shots=[],bursts=[];
let moves=0;
const game={
  time:0,room:1,p:{x:480,y:320,armor:2,maxArmor:5},mode:"play",warning:0,
  C:{width:960,height:640,wall:20},cellOf:n=>cells[n],solidBoxes:()=>[],
  clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
  nearestTarget:(x,y,range)=>({x,y,range}),damageEnemy:(target,d)=>shots.push({...target,d}),
  areaHit:(x,y,r,d)=>bursts.push([x,y,r,d]),syncSkBars(){},
  move(bug,dx,dy){moves++;bug.x+=dx;bug.y+=dy}
};
const pet=vm.runInNewContext(src+"\ncompanion",game);
function tick(seconds,bits){game.time+=seconds;pet.tick(seconds,bits)}
tick(.1,2|16|32);
assert.equal(moves,1);
assert.equal(shots.length,1);assert.equal(bursts.length,1);
assert.equal(shots[0].x,480+47+19.2);
assert.deepEqual(bursts[0],[shots[0].x,shots[0].y,98,2]);
assert.equal(game.p.armor,3);
tick(.2,16|32);
assert.equal(shots.length,1);assert.equal(bursts.length,1);
tick(.18,16);
assert.equal(shots.length,2);
game.room=2;game.p.x=60;
tick(.5,32|16);
assert.equal(bursts.length,1);assert.equal(shots.at(-1).x,107);
pet.reset();tick(.1,32);
assert.equal(game.p.armor,3);
tick(12,32);assert.equal(bursts.length,1);
tick(.01,0);tick(.01,32);
assert.equal(game.p.armor,4);
game.p={x:480,y:320,armor:5,maxArmor:5};game.warning=1;
tick(.01,32|16);
assert.equal(game.p.armor,5);assert.equal(bursts.length,2);assert.equal(shots.length,3);
game.warning=0;game.mode="pause";tick(13,1|16|32);
game.mode="play";game.room=0;tick(.01,1|16|32);
assert.equal(moves,1);assert.equal(shots.length,3);assert.equal(bursts.length,2);
console.log("P2 movement, shots, armor, cooldown, room change and pause OK");
