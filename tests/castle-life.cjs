"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=f=>fs.readFileSync(require.resolve("../js/"+f+".js"),"utf8");
let slot=JSON.stringify({coins:17,quest:{stage:2,ready:true,biomes:[1,3]},hero:"den"});
const localStorage={getItem:()=>slot,setItem:(k,v)=>{assert.equal(k,"hdd_save");slot=v}};
const sim=vm.runInNewContext([src("config"),src("hub"),src("legacy"),src("hero-life"),src("conversations"),src("systems"),`
let rows,mode="play",time=0,reward;
panel=(title,msg,actions)=>{rows=actions};
const p={x:960,y:860};
function updateHeroPrompt(){}
({jobs:castleJobs,hubState,save,loadSave,posts,get rows(){return rows},
 walk(){
   for(const def of Object.values(HERO_LIFE))for(const [,name,x,y] of def.acts)if(hubBlocked(x,y,11))throw Error(name);
   let stuck=0,walk=0,work=0;const edges=new Map();const spoken=new Set();
   for(let i=0;i<6000;i++){
     const npc=hubState.npcs[Math.floor(i/450)%12];p.x=npc.x;p.y=npc.y;
     tickPosts(.15);tickHeroLife(.15);
     for(const h of [...hubState.heroes,...hubState.npcs]){
       if(h.hidden)continue;
       if(h.emote)spoken.add(h.id);
       if(hubBlocked(h.x,h.y,9)){stuck++;edges.set(h.id,[h.x,h.y,h.state,h.act?.[1]])}
       if(h.state==="Walk")walk++;else if(h.state)work++;
     }
   }
   return {stuck,edges,walk,work,spoken:[...spoken]};
 },
 check(){
   const h=hubState.heroes[1];p.x=h.x+5;p.y=h.y;
   beginActivity(h,HERO_LIFE[h.id].acts[0]);
   tickHeroLife(.1);const t=h.timer;
   mode="dialog";heroMenu(h.id);mode="play";tickHeroLife(.1);
   return [h.state,Math.abs(t-h.timer-.1)<.0001];
 }
})`].join("\n"),{localStorage,selectedHero:"den",console,Math});
const {jobs,hubState,save}=sim;
assert.equal(hubState.npcs.length,12);
assert.equal(save.quest.stage,2);
assert.equal(save.quest.ready,true);
jobs.journal();assert.equal(sim.rows.length,1); // Existing campaign, no NPC jobs yet.
const veteranQuest=save.quest;
save.quest={stage:0,ready:false,biomes:[]};
jobs.journal();assert.equal(sim.rows.length,0);
save.quest.accepted=true;
jobs.journal();assert.equal(sim.rows.length,1);
save.quest=veteranQuest;
let total=17;
for(const {id} of hubState.npcs){
  const [,event,count,coins]=jobs.entries[id];
  assert.equal(jobs.status(id),"offer");
  jobs.note(event);assert.equal(jobs.status(id),"offer");
  jobs.open(id);sim.rows[0][1]();
  assert.equal(jobs.status(id),"active");
  jobs.journal();assert(sim.rows.some(([title])=>title===jobs.entries[id][0]));
  for(let i=0;i<count;i++)jobs.note(event);
  assert.equal(sim.loadSave().jobs[id],count);
  assert.equal(jobs.status(id),"ready");
  jobs.open(id);const pay=sim.rows[0][1];pay();
  const paidInventory=JSON.stringify(save.inventory);
  pay();assert.equal(JSON.stringify(save.inventory),paidInventory);
  total+=coins;assert.equal(save.coins,total);
  assert.equal(sim.loadSave().jobs[id],-1);
}
assert.equal(sim.loadSave().quest.stage,2);
assert.deepEqual({...sim.loadSave().inventory},{herb:8,fish:2,ore:6});
jobs.journal();assert.equal(sim.rows.length,1);
assert(jobs.claimCampaign(2));assert(!jobs.claimCampaign(2));
jobs.journal();assert.equal(sim.rows.length,0);
assert.equal(sim.loadSave().coins,total+200);
assert(sim.check()[1]);
const stats=sim.walk();console.log(stats);
assert(stats.walk<stats.work*.28);
assert.equal(stats.stuck,0);
assert(stats.spoken.length>=10);
for(const h of hubState.heroes)if(!h.hidden)assert.equal(h.acts.size,4,h.id);
console.log("12 jobs, resume, dialogue and 900 seconds of life OK");
