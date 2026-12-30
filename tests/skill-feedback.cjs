const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(require.resolve('../js/skill-feedback.js'),'utf8');
vm.runInNewContext(code+`
let time=0,room=1,skill,clone,zones=[],minions=[],skillFx=[];
const p={};
function cast(kind,params={}){
  skill={kind,duration:3,...params};
  time=0;
  return skillFeedback.start();
}
const label=()=>skillFeedback.state()?.label;
const q=cast('flash'),foes=Array.from({length:7},(_,i)=>({x:i*40,y:0,r:10,hp:1,stun:1}));
for(const e of foes){q.hit(e,1);q.hit(e,1)}
assert.equal(label(),'Choáng 7');
let count=0;
const ctx={save(){count++},translate(){},stroke(){},restore(){}};
skillFeedback.marks(ctx,(x,y)=>[x,y]);assert.equal(count,4);
skillFeedback.marks(ctx,()=>[1,1]);assert.equal(count,5);
time=3;assert.ok(!label());
const ice=cast('ice',{slowFactor:.4});
skillFx=[{kind:'ice',at:0,charge:1}];assert.equal(label(),'Tụ tuyết');
skillFx[0].burst=true;time=1;ice.hit({slow:3,hp:5},3);assert.equal(label(),'Chậm 60% · 1');
cast('wind');assert.equal(label(),'Không trúng');
cast('shield').blocks++;p.shieldT=p.shieldDuration=2;assert.equal(label(),'Chặn 1 đạn');
cast('mech',{speedScale:1.5});p.mechT=p.mechDuration=4;assert.equal(label(),'Tốc đóm ×1,5');
cast('stealth',{cloneTime:3});clone={until:3};p.stealthT=1;assert.equal(label(),'Ẩn thân');
p.stealthT=0;assert.equal(label(),'Sắp nổ');clone=null;time=3;assert.equal(label(),'Nổ · 0 địch');
cast('rain',{ticks:6});zones=[{kind:'rain',left:2}];assert.equal(label(),'Mưa tên 4/6');
cast('summon');minions=[{until:3}];assert.equal(label(),'1 long hồn');
cast('poison').heals=1;assert.equal(label(),'Hồi 1 tim');
cast('moon',{lifesteal:5});p.moonHits=8;p.moonT=1;assert.equal(label(),'Hút máu 3/5');
p.moonT=0;assert.equal(skillFeedback.refresh({dataset:{}}),false);assert.ok(!p.qReadout);
`,{assert,window:{},Path2D:class{}});
