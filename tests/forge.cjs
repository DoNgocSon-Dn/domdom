"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8");
const document={createElement:()=>({getContext:()=>({fillRect(){}})}),getElementById:()=>({replaceChildren(){}})};
vm.runInNewContext(["config","relics","relic-combat","forge"].map(src).join("\n")+`
let room=1,mode="play",warning=0,time=0,mana=100,coins=0,spentCoins=0,doorOpen=true;
let rows,active=0;
function panel(title,body,options){mode="dialog";rows=options}
function refresh(k){if(k!==undefined)active=k}
const choose=label=>rows.find(r=>r[0].startsWith(label))[1];
const p={x:400,y:300,hp:1,maxArmor:5,armor:1},flies=Array(6).fill(p);
const foe={x:455,y:300,hp:1000,armor:0,r:12,stun:0,slow:0,type:"slug"};
function damageEnemy(e,d){e.hp-=d}
function move(e,dx,dy){e.x+=dx;e.y+=dy}
const targets=()=>foe.hp>0?[foe]:[];
const nearestTarget=(x,y,r)=>targets().find(o=>dist(o,{x,y})<r);
function setMana(n){mana=Math.min(100,n)}
const almost=(a,b)=>assert(Math.abs(a-b)<1e-8,a+" != "+b);
const byId=id=>relics.find(o=>o.id===id);
const fire=byId("fire"),ice=byId("ice"),bot=byId("bot"),wind=byId("wind");
function setup(seed=0){
  Math.random=()=>seed;
  forge.reset();relicCombat.reset();
  time=0;mana=100;mode="play";coins=200;spentCoins=0;
  Object.assign(foe,{x:455,y:300,hp:1000,armor:0,type:"slug",elite:null});
  assert(relics.every(i=>i.rune&&i.casts===0&&i.level===0&&!i.echo&&!i.link));
}
function finishCast(){
  for(let k=0;k<300;k++){time+=1/60;relicCombat.tick(1/60)}
}
function strike(link=null){
  mode="play";const hp=foe.hp;
  relicCombat.cast(ice,link);time=ice.ready;return hp-foe.hp;
}
setup();
assert.equal(forge.link([ice]),null);
const matching=forge.link([ice,fire]),stars=forge.link([ice,bot]),mixed=forge.link([ice,wind]);
assert.equal(matching.speed,.15);assert.equal(stars.power,.18);
assert.equal(mixed.speed,.06);assert.equal(mixed.power,.12);
almost(strike(stars),2*(1+.12+.18));
almost(strike(mixed),2*(1+.12+.12));almost(relicCombat.cooldown(ice,mixed),ice.cd*.94);
setup(.21);
almost(strike(matching),2);almost(ice.ready,ice.cd*(1-.12-.15));
setup(.41);
almost(strike(),2);foe.armor=1;almost(strike(),2*1.4);
setup(.61);
almost(strike(),2);foe.elite="rage";almost(strike(),2*1.18);
foe.elite=null;foe.type="boss";almost(strike(),2*1.18);
setup(.81);
strike();strike();assert.equal(mana,100-ice.manaCost*2);
warning=1;strike();warning=0;assert.equal(ice.casts,2);
strike();assert.equal(mana,100-ice.manaCost*3+5);
setup();
doorOpen=false;forge.open([ice],0,refresh);assert.equal(mode,"play");
doorOpen=true;coins=7;forge.open([ice],0,refresh);
assert.equal(choose("Rèn"),null);assert.equal(choose("Đổi ngọc"),null);
coins=200;forge.open([ice],0,refresh);
for(const [level,cost] of [15,30,50].entries()){
  const before=coins;
  const upgrade=choose("Rèn");
  upgrade();upgrade();
  assert.equal(ice.level,level+1);assert.equal(coins,before-cost);
}
assert.equal(choose("Đã rèn tối đa"),null);
assert.equal(spentCoins,95);
assert(forge.title(ice).includes("+3"));
assert(forge.preview(ice).includes("45%"));
almost(strike(),2*(1+.45+.12));
const original=ice.rune;
forge.open([ice],0,refresh);choose("Đổi ngọc")();
assert.notEqual(ice.rune,original);assert.equal(spentCoins,103);
assert.equal(coins,97);
// Hợp nhất tiêu hao món phụ và bỏ cộng hưởng cũ, kể cả khi món đó vừa tấn công.
setup();
strike(stars);
forge.open([bot,ice],0,refresh);choose("Hợp nhất")();
const confirm=choose("Xác nhận");
confirm();confirm();
assert.equal(coins,165);assert(!bot.echo.link);
mode="play";bot.casts=2;
const before=foe.hp;
relicCombat.cast(bot);finishCast();
almost(before-foe.hp,(4+2)*1.12);
setup();
const pair=[fire,ice];active=1;
forge.open(pair,active,refresh);choose("Hợp nhất")();
assert.equal(coins,200);assert.equal(pair.length,2);
choose("Quay lại")();assert.equal(pair.length,2);
choose("Hợp nhất")();choose("Xác nhận")();
assert.equal(pair.length,1);assert.equal(pair[0],ice);assert.equal(active,0);
assert.equal(ice.echo.id,"fire");assert.notEqual(ice.echo,fire);
assert.equal(coins,165);assert.equal(spentCoins,35);
assert.equal(forge.link(pair),null);
assert(forge.preview(ice).includes(fire.name));
forge.open([...pair,bot],0,refresh);
assert(!rows.some(([name])=>name.startsWith("Hợp nhất")));
for(let n=1;n<=6;n++){
  const before=foe.hp;
  strike();finishCast();
  almost(before-foe.hp,(n%3===0?5:2)*1.12);
  assert.equal(mana,100-ice.manaCost*n);
}
// Thử cả hai thứ tự của mỗi cặp, kể cả chiêu có sát thương trễ.
let pairs=0;
for(const main of relics)for(const fuel of relics){
  if(main===fuel)continue;
  setup();const slots=[main,fuel];
  forge.open(slots,0,refresh);
  choose("Hợp nhất")();choose("Xác nhận")();
  mode="play";
  for(let n=1;n<=3;n++){
    // Đặt lại hình nộm sau mỗi lần bị đẩy lùi để luôn còn trong tầm.
    foe.x=455;foe.y=300;
    relicCombat.cast(main);
    const echoes=relicCombat.effects.filter(f=>f.kind==="cast"&&f.item.id===fuel.id);
    assert.equal(echoes.length,Number(n===3),main.id+"+"+fuel.id);
    finishCast();
    assert(Number.isFinite(foe.hp+foe.x+foe.y));
    assert.equal(mana,100-n*main.manaCost);
  }
  pairs++;
}
assert.equal(pairs,552);
`,{assert,document,Image:class{}});
console.log("Forge, 5 runes, 3 synergies, 552 ordered fusions OK");
