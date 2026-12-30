"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=["config","floor","special-rooms"].map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
const ctx=vm.createContext({
  reward:null,wave:0,doorLift:1,doorOpen:true,midY:320,
  assert,clearInput(){},nearStation:()=>true,beep(){},updateHeroPrompt(){},drawMinimap(){},syncSkBars(){},
  addFlies(n){ctx.flies+=n},orbit(){},updateSkillHud(){},
  setMana(n){ctx.mana=Math.max(0,Math.min(n,100))},
  earnCoins(n){ctx.coins+=n},enterRoom(n){ctx.room=n},nextWave(){ctx.wave++},
  runBuffs:[],blessings:{items:[{}],owned:()=>[],grantRandom(){return "buff"}},
  shopPrice:()=>35,relicBag:{shopItem:()=>({item:{name:"Sét",manaCost:8},price:135}),randomItem:()=>({name:"Sét",manaCost:8}),drop(c,item){c.loot=item}},
  panel(name,text,rows){ctx.mode="dialog";ctx.menu={name,text,rows}},
  closePanel(){ctx.mode="play"}
});
const {specialRooms:s,C}=vm.runInContext(src+"\n;({specialRooms,C})",ctx);
const seen=new Set(),noop=()=>{};
const draw=new Proxy({},{get:(o,k)=>o[k]??noop});
for(let start=1;start<=4;start++)for(const indoor of [false,true]){
  const pool=new Set();
  for(let stage=1;stage<=20;stage++){
    const seed=stage*17+start;
    const f=ctx.floor=ctx.makeFloor(seed,1+(start-1+Math.floor((stage-1)/5))%4,stage,indoor);
    const special=f.cells.filter(c=>c.special);
    assert.equal(special.length,1);
    const c=special[0],id=c.special;
    pool.add(id);
    if(stage===10)assert.equal(pool.size,10);
    assert.equal(c.type,"fight");
    assert.equal(s.label(c),null);
    c.cleared=true;
    Object.assign(ctx,{p:{hp:2,armor:3,maxArmor:5,dashCd:1},room:c.id+1,mode:"play",
      time:7,spentCoins:0,coins:200,mana:42,skillMax:10,skillCd:6,flies:6});
    assert(s.label(c));
    s.draw(draw,120,150);
    assert.equal(s.mark(draw,c,10,10),id!=="secret");
    C.hearts=3;
    s.open(c);
    assert.equal(ctx.mode,"dialog");
    if(id==="secret"){
      for(const word of ctx.menu.text.split("\n").at(-1).split(" → ")){
        ctx.menu.rows.find(([label])=>label===word)[1]();
      }
      assert(c.loot);
    }else{
      const [label,act]=ctx.menu.rows[0];
      assert.equal(typeof act,"function",label);
      act();
      const snapshot=[ctx.coins,ctx.mana,ctx.spentCoins,ctx.p.hp,ctx.flies];
      act();
      assert.deepEqual(snapshot,[ctx.coins,ctx.mana,ctx.spentCoins,ctx.p.hp,ctx.flies]);
      if(id==="trial"){
        assert(c.trial&&!c.cleared&&!ctx.doorOpen);
        assert.equal(c.waves.length,ctx.wave+1);
        c.cleared=true;s.cleared(c);s.cleared(c);
        assert(c.loot&&!c.trial);assert.equal(ctx.coins,220);
      }
      if(id==="gate")assert.equal(ctx.room,f.exit+1);
      if(id==="vendor")assert.equal(ctx.spentCoins,135);
      if(id==="altar"){
        assert.equal(C.hearts,2);assert.equal(ctx.p.hp,2);
        for(const [hp,max,bonus,allowed] of [[3,3,false,true],[1,2,false,true],[1,1,false,false],[2,2,true,false]]){
          const altar={...c,claimed:false};f.cells[c.id]=altar;
          C.hearts=max;ctx.p.hp=hp;ctx.runBuffs=bonus?[{extraHeart:true}]:[];ctx.mode="play";
          s.open(altar);const action=ctx.menu.rows[0][1];
          assert.equal(!!action,allowed);
          if(allowed){action();assert.equal(C.hearts,max-1);assert.equal(ctx.p.hp,Math.min(hp,max-1))}
          else{assert.equal(C.hearts,max);assert(!altar.claimed)}
        }
        f.cells[c.id]=c;ctx.runBuffs=[];ctx.mode="play";
      }
      if(id==="clock")assert(Math.abs(ctx.skillMax-8.8)<.001);
      if(id==="forge")assert.equal(ctx.p.maxArmor,6);
      if(id==="nest")assert.equal(ctx.flies,7);
      if(id==="spring")assert.equal(ctx.p.hp,C.hearts);
    }
    assert(c.claimed);assert.equal(s.label(c),null);
    seen.add(id);
  }
}
assert.equal(seen.size,10);
console.log({specialRooms:seen.size});
