"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(require("node:path").join(__dirname,"../js",f+".js"),"utf8");
const src=["config","floor","elites","encounters"].map(read).join("\n");
const flow=read("flow");
vm.runInNewContext(src+"\n"+flow.slice(flow.indexOf("function nextWave"),flow.indexOf("function showCover"))+`
let room,mode,rows,doorOpen,doorLift,wave,shots,hazards,warning,enemies,coins,reward;
const p={x:480,y:320},time=0,runNight=false,perkLimit=6,relicRanks=["","","blue","purple"];
const runPerks=Array.from({length:10},(_,i)=>({rank:i<4?i:0,name:"item"+i})),runBuffs=[];
function panel(t,m,r){mode="dialog";rows=r}
function closePanel(){mode="play"}
function element(){return {replaceChildren(){},children:Array.from({length:3},()=>({textContent:"a\\nb",replaceChildren(){}}))}}
const document={getElementById:element,createElement:()=>({append(){}})};
function itemSprite(){return {cloneNode(){}}}
const perkSprite=itemSprite,rollPerk=pool=>pool[0];
function grantPerk(v){assert(runBuffs.length<perkLimit);runBuffs.push(v)}
function offerPerk(v,fn){runBuffs[0]=v;fn()}
function earnCoins(n){coins+=n}
function beep(){}function updateHeroPrompt(){}function drawMinimap(){}function syncSkBars(){}
for(const stage of [1,6,11,20])for(const street of [null,"hanoi","saigon","hoian","tet"])
for(let k=0;k<3;k++)for(const event of ["cache","shrine","spring"]){
  floor=makeFloor(133,street?1:stage%4+1,stage,true,street==="tet",street==="tet"?null:street);
  const c=floor.cells.find(v=>v.type==="event");room=c.id+1;c.event=event;
  runBuffs.length=0;
  if(stage===20)runBuffs.push(...runPerks.slice(4));
  coins=0;doorOpen=true;mode="play";p.hp=1;
  encounters.open(c);closePanel();assert(doorOpen&&c.cleared&&!c.claimed);
  encounters.open(c);rows[k][1]();
  const offer=c.challenge;
  assert(offer&&!doorOpen&&!c.cleared);
  for(const [i,n] of offer.counts.entries()){
    assert.equal(coins,0);assert.equal(p.hp,1);assert(!doorOpen);
    assert.equal(enemies.length,n);
    assert.equal(enemies.filter(e=>e.elite).length,offer.elites[i]);
    assert(enemies.every(e=>Math.hypot(e.x-p.x,e.y-p.y)>=C.door.clearance));
    enemies=[];nextWave();
  }
  assert(doorOpen&&c.cleared);assert.equal(coins,offer.coins);
  if(c.pendingGift){assert(!c.claimed);encounters.open(c)}
  if(offer.perk)assert(runBuffs.includes(offer.perk));
  assert(c.claimed);encounters.cleared(c);encounters.open(c);
  assert.equal(coins,offer.coins);assert.equal(mode,"play");
}
`,{assert});
