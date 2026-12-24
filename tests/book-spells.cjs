"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=["config","relics","relic-combat","book-spells"].map(n=>fs.readFileSync(require.resolve("../js/"+n+".js"),"utf8")).join("\n");
let depth=0;
const canvas=new Proxy({
  globalAlpha:1,save(){depth++},restore(){depth--},
  createRadialGradient(){return {addColorStop(){}}}
},{get(o,key){return o[key]??((...args)=>{for(const arg of args)if(typeof arg==="number")assert(Number.isFinite(arg),key)})}});
vm.runInNewContext(src+`
let room=1,warning=0,mode="play",time=0,mana=100,arena={reduced:false};
const p={x:240,y:300,armor:0,maxArmor:5},setMana=v=>mana=v;
let enemies=[],hits=0;
const targets=()=>enemies.filter(e=>e.hp>0);
const nearestTarget=()=>targets()[0];
function damageEnemy(e,d){e.hp-=d;hits++}
function move(e,x,y){e.x+=x;e.y+=y}
function drawHeroAtlas2D(){}
const books=relics.filter(i=>i.group==="Sách phép");
assert.equal(books.length,4);
for(const book of books){
  relicCombat.reset();mana=100;time=0;hits=0;
  enemies=[{x:300,y:300,hp:99,r:12}];
  relicCombat.cast(book);
  for(let j=0;j<180;j++){
    time+=1/60;relicCombat.tick(1/60);
    if(book.id==="wind")assert(relicCombat.effects.filter(e=>e.kind==="wind").length<=1);
    if(book.id==="curse"&&time<1.59)assert.equal(hits,0);
    for(const d of relicCombat.effects){
      arena.reduced=j%2===1;
      drawBookSpell(canvas,d,(x,y,h)=>[x,y*.8-h*.6],j%3!==0);
    }
  }
  if(book.id==="twin")assert.equal(hits,6);
  if(book.id==="heal")assert.equal(p.armor,1);
  if(book.id==="curse")assert.equal(enemies[0].hp,94);
  assert.equal(mana,100-book.manaCost);
  assert.equal(relicCombat.effects.length,0);
}
relicCombat.reset();time=0;mana=100;
enemies=[{x:310,y:300,hp:1,r:12},{x:345,y:300,hp:10,r:12},{x:470,y:300,hp:10,r:12}];
relicCombat.cast(books.find(b=>b.id==="curse"));
enemies[0].hp=0;
for(let i=0;i<120;i++){
  time+=1/60;relicCombat.tick(1/60);
  assert(!relicCombat.effects.some(d=>d.kind==="curse"));
}
assert.equal(enemies[1].hp,5);
assert.equal(enemies[2].hp,10);
`,{assert,canvas,document:{createElement:()=>({getContext:()=>canvas})}});
assert.equal(depth,0);
console.log("Book spells, twin volleys, continuous wind, timed and early curse OK");

