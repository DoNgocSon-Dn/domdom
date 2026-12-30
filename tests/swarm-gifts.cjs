const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("js/"+name+".js","utf8");
const flow=read("flow");
vm.runInNewContext(`
const names=["đàn","gọi"],p={hp:3,armor:5,maxArmor:5},C={hearts:3,dash:{cooldown:2},range:300,extraFlies:2,returnScale:1.8};
const room=1,cell={},cellOf=()=>cell,runBuffs=[],flies=[],time=1;
let returnScale=1,coins=30,spentCoins=0,mode="play",rows,received=0;
let rendered=0;
const el=()=>({replaceChildren(){},children:Array.from({length:6},()=>({prepend(){rendered++}}))});
const perkSprite=perk=>({cloneNode:()=>perk.name});
function panel(_,__,opts){rows=opts;mode="dialog"}
function closePanel(){mode="play"}
function syncSkBars(){}
function orbit(){}
${flow.slice(flow.indexOf("function addFlies"),flow.indexOf("function updateHeroPrompt"))}
${read("swarm-gifts")}
${flow.slice(flow.indexOf("const runPerks"),flow.indexOf("function stockShop"))}
${read("battle-drops")}
assert.equal(runPerks.length,44);
for(let i=0;i<44;i++)assert.equal(grantPerk(runPerks[i]),i<6);
assert.equal(runBuffs.length,6);
assert.equal(grantPerk(runPerks[0],runBuffs[1]),false);
offerPerk(runPerks[22],()=>received++,19);
assert.equal(rendered,6);assert.equal(rows.length,6);rows[0][1]();closePanel();
assert.equal(coins,30);assert.equal(received,0);assert.equal(flies.length,2);
offerPerk(runPerks[22],()=>received++,19);
rows[0][1]();rows[0][1]();
assert.equal(coins,11);assert.equal(spentCoins,19);assert.equal(received,1);
for(let i=1;i<6;i++)assert(grantPerk(runPerks[i+22],runBuffs[i]));
assert.equal(flies.length,0);assert.equal(returnScale,1);
assert.equal(C.range,300);assert.equal(C.dash.cooldown,2);
assert.equal(C.hearts,3);assert.equal(p.hp,3);assert.equal(p.maxArmor,5);assert.equal(p.armor,5);
assert.equal(swarmGifts.active().length,2);
assert(grantPerk(runPerks[29],runBuffs[0]));
assert.equal(swarmGifts.active().length,1);assert.equal(p.flyGifts.coal,undefined);
assert.equal(battleDrops.odds({}),.01);
assert.equal(battleDrops.odds({elite:"split"}),.12);
assert.equal(battleDrops.odds({elite:"mutant"}),.25);
assert.equal(battleDrops.odds({type:"mini"}),.6);
assert.equal(battleDrops.odds({isClone:true}),0);
`,{assert});
