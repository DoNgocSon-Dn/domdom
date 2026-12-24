"use strict";
// Điều hướng bằng chính callback mà panel gán cho từng nút.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const sources=["config","hub","legacy","conversations","hero-life"]
  .map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8"));
const game=vm.runInNewContext(sources.join("\n")+`
let mode="play",selectedHero="den",writes=0,screen;
const p={x:0,y:0},save={hero:selectedHero,quest:{ready:false},upgrades:{hp:1,flies:2},
  equipment:{weapon:"spear"},legacy:{skills:["suong"]}};
function persist(){writes++}
function selectHero(id){selectedHero=id}
function closePanel(){mode="play";screen=null}
function panel(title,message,rows,meta){mode="dialog";screen={title,message,rows,meta}}
function stationMenu(id){screen={service:id}}
function updateHeroPrompt(){}
({
  heroes:C.heroes,npcs:hubState.npcs,save,
  get writes(){return writes},get screen(){return screen},
  meet(id){
    const actor=[...hubState.heroes,...hubState.npcs].find(h=>h.id===id);
    if(selectedHero===id)save.hero=selectedHero=id==="den"?"gio":"den";
    interactTarget=HUB.interact.find(t=>t.id===id);
    p.x=actor.x+33;p.y=actor.y;
    interactHub();
    return actor;
  },
  choose(i){screen.rows[i][1]()},
  closePanel
})
`);
const services={smith:"smith",librarian:"book",gardener:"gardener",quest:"quest"};
const actors=[...game.heroes,...game.npcs],answers=new Set(),questions=new Set();
const moods=new Set(["calm","happy","excited","smirk","sad","shy","focused"]);
const {choose}=game;
function verify(id,n){
  const {title,message,meta,rows}=game.screen;
  assert(title&&message&&!message.includes("undefined"));
  assert.equal(meta.portrait,id);
  assert(moods.has(meta.mood));
  assert.equal(rows.length,n);
  assert.equal(new Set(rows.map(r=>r[0])).size,n);
  for(const [label,fn] of rows){assert(label);assert.equal(typeof fn,"function")}
  return message;
}
for(const {id} of actors){
  const actor=game.meet(id);
  if(actor.face){
    assert.equal(actor.state,"Interact");
    assert.equal(actor.face.x,1);
  }else assert.equal(actor.dir,Math.PI/2);
  const size=actor.face?3:4;
  const welcome=verify(id,size);
  const original=JSON.stringify(game.save);
  choose(0);
  for(let pass=0;pass<4;pass++){
    questions.add(verify(id,3));
    choose(pass<2?0:1);
    answers.add(verify(id,3));
    choose(pass===3?1:0);
  }
  assert.equal(verify(id,size),welcome);
  choose(2);
  const info=verify(id,2);
  if(id==="suong"){
    assert(info.includes("Vòng Băng ★"));
    assert(info.includes("5 tim")&&info.includes("9 đom đóm"));
  }
  choose(0);verify(id,size);
  game.closePanel();game.meet(id);
  assert.notEqual(verify(id,size),welcome);
  assert.equal(JSON.stringify(game.save),original);
  assert.equal(game.writes,0);
  if(services[id]){
    choose(1);assert.equal(game.screen.service,services[id]);
  }else if(id==="walker"){
    choose(1);verify(id,3);choose(0);
    assert.equal(game.screen.meta.mood,"smirk");
    choose(0);choose(1);choose(1);
    assert.equal(game.screen.meta.mood,"excited");
  }
  game.closePanel();
}
assert.equal(actors.length,22);
assert.equal(questions.size,44);
assert.equal(answers.size,88);
assert.equal(game.writes,0);
game.meet("suong");choose(1);
assert.equal(game.writes,1);assert.equal(game.save.hero,"suong");
assert.equal(game.screen,null);
console.log("10 heroes, 12 NPCs, 44 stories, 88 replies, 4 services and hero selection OK");
