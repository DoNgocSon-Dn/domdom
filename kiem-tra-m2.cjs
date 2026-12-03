// Chạy từ thư mục game bằng node kiem-tra-m2.cjs
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const events={},nodes={};
function surface(name){return {children:[],replaceChildren(){this.children=[]},appendChild(b){this.children.push(b)},style:{},setAttribute(){},getContext(){return brush},focus(){document.activeElement=this},click(){return this.onclick()},setPointerCapture(){},addEventListener(type,fn){events[name+type]=fn}}}
const window=surface("window"),document=surface("document"),canvas=surface("canvas");
const brush=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
canvas.getContext=()=>brush;document.querySelector=()=>canvas;document.createElement=tag=>{if(tag==="button")return surface(tag);const ctx=document.maskCreated?brush:maskBrush;document.maskCreated=true;return {getContext:()=>ctx}};
const holes=[];
const maskBrush=new Proxy({drawImage(image,sx,sy,w,h,x,y){if(arguments.length===9)holes.push([x+w/2,y+h/2,0,0,0,w/2])},createRadialGradient(...args){holes.push(args);return {addColorStop(){}}}},
  {get:(o,k)=>o[k]??(()=>{})});
let contexts=0,resumes=0;
class AudioContext{
  constructor(){contexts++;this.state="suspended"}
  resume(){resumes++;this.state="running";return Promise.resolve()}
  createOscillator(){return {frequency:{},connect(){},start(){},stop(){}}}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
}
document.getElementById=id=>nodes[id]??=surface(id);
class Image{set src(path){assert.ok(fs.existsSync(__dirname+"/"+path));this.onload()}}
const clock={now:540000};
class GameDate extends Date{static now(){return clock.now}}
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
const world=vm.createContext({Date:GameDate,clock,localStorage,window,document,console,assert,events,holes,Image,Path2D:class{rect(){} moveTo(){} lineTo(){}},AudioContext,performance:require("node:perf_hooks").performance,requestAnimationFrame(){}});
for(const name of ["config","hub","floor","sprites","state","audio","flow","swarm","enemies","input","lighting","render","systems","hero-skills","hero-life","main"]){
  const filename=__dirname+"/js/"+name+".js";
  vm.runInContext(fs.readFileSync(filename,"utf8"),world,{filename});
}
vm.runInContext("("+checks.toString()+")()",world).then(()=>{
  assert.equal(contexts,1);assert.equal(resumes,1);
}).catch(error=>{console.error(error);process.exitCode=1});
async function checks(){
  assert.ok([1,2,3].every(rainRoom));
  const loaded={...sprites};
  for(const name of Object.keys(sprites))delete sprites[name];
  render();
  Object.assign(sprites,loaded);
  assert.equal(Object.keys(sprites).length,13);
  for(const items of caveDecor)for(const [name,[min,max]] of Object.entries(C.pixel.counts)){
    const count=items.filter(item=>item.name===name).length;
    assert.ok(count>=min&&count<=max);
  }
  const key=(type,code)=>events["window"+type]({code,target:canvas,preventDefault(){}});
  const tick=(n)=>{for(let i=0;i<n;i++)step(1/120)};
  assert.equal(mode,"intro");tick(120);assert.equal(time,0);
  let resumeAudio;
  const originalResume=audio.resume.bind(audio);
  audio.resume=()=>{originalResume();return new Promise(resolve=>{resumeAudio=resolve})};
  key("keydown","Escape");key("keydown","KeyD");
  assert.equal(mode,"intro");assert.ok(!keys.size);
  key("keydown","Enter");assert.equal(document.activeElement,el("offline"));
  key("keydown","ArrowDown");key("keydown","Enter");
  assert.equal(el("online-note").textContent,"Sắp có — đang phát triển");assert.equal(mode,"intro");
  key("keydown","Escape");assert.equal(document.activeElement,el("play"));
  el("play").click();key("keydown","Tab");key("keydown","Tab");key("keydown","Enter");
  assert.ok(el("modes").hidden);el("play").click();
  const pending=el("offline").click();
  assert.equal(mode,"play");assert.equal(room,0);assert.equal(enemies.length,0);
  resumeAudio();await pending;audio.resume=originalResume;
  assert.deepEqual([p.x,p.y],HUB.spawn);
  function walkTo(axis,value){
    const key=axis==="x"?(value>p.x?"KeyD":"KeyA"):(value>p.y?"KeyS":"KeyW");
    keys.add(key);
    for(let i=0;i<2000&&Math.abs(value-p[axis])>2;i++)tick(1);
    keys.clear();assert.ok(Math.abs(value-p[axis])<=2);
  }
  walkTo("x",820);walkTo("y",1420);walkTo("x",960);walkTo("y",180);
  assert.equal(interactTarget.kind,"throne");
  for(const [x,y,dx,dy,axis,limit] of [[580,100,180,0,"x",609],[696,100,-180,0,"x",655],[450,475,0,200,"y",509],[450,595,120,-190,"y",555]]){
    const probe={x,y};moveHub(probe,dx,dy,C.playerRadius);
    assert.ok(Math.abs(probe[axis]-limit)<.01);assert.ok(!hubBlocked(probe.x,probe.y,C.playerRadius));
  }
  function approach(id){const t=HUB.interact.find(t=>t.id===id);p.x=t.x;p.y=t.y;tick(1);assert.equal(interactTarget.id,id);assert.equal(el("hero-prompt").textContent,"E: "+t.label)}
  p.x=379;p.y=284;tick(1);assert.equal(interactTarget.kind,"anvil");
  p.x=393;tick(1);assert.equal(interactTarget.id,"smith");assert.equal(el("hero-prompt").textContent,"E: "+interactTarget.label);
  const walker=hubState.npcs.find(n=>n.kind==="walker");
  approach("walker");key("keydown","KeyE");assert.ok(walker.talking);const stopped={x:walker.x,y:walker.y};tick(80);assert.equal(dist(stopped,walker),0);
  key("keydown","Escape");tick(4);assert.ok(!walker.talking&&dist(stopped,walker)>0);
  approach("quest");key("keydown","KeyE");assert.equal(save.quest.stage,0);key("keydown","Escape");
  approach("book");key("keydown","KeyE");assert.ok(el("hub-text").textContent.includes(skill.name));key("keydown","Escape");
  const dummy=hubState.dummies[0];Object.assign(p,{x:dummy.x-96,y:dummy.y,dx:1,dy:0});orbit();
  press("space");tick(25);release("space");assert.equal(dummy.lastDmg,1);tick(25);assert.equal(dummy.lastDmg,C.returnDamage);
  for(const h of C.heroes){selectHero(h.id);setMana(100);if(h.id==="lua")p.x=dummy.x-38;dummy.hitAt=-Infinity;useSkill();tick(["hon","ninja"].includes(h.id)?400:20);if(h.id==="kysu")assert.ok(p.mechT>0&&C.launchSpeed>gearBase.speed);else assert.ok(Number.isFinite(dummy.hitAt),h.id)}
  selectHero("den");assert.equal(enemies.length,0);
  assert.equal(selectedHero,"den");
  for(const [index,id,hp,speed,count,cd,distance] of [[1,"suong",4,150,8,1.2,120],[2,"gio",2,200,5,.6,150],[0,"den",3,170,6,.9,120]]){
    approach(id);assert.equal(heroPrompt,id);
    key("keydown","KeyE");assert.equal(el("hub-title").textContent,C.heroes[index].name);
    assert.equal(hubState.heroes.find(h=>h.id===id).state,"Interact");
    Array.from(el("hub-actions").children).find(b=>b.textContent.startsWith("Chọn")).click();
    assert.equal(selectedHero,id);assert.equal(el("hero-name").textContent,C.heroes[index].name);
    assert.equal(p.hp,hp);assert.equal(flies.length,count);
    tick(1);assert.equal(HUB.interact.find(t=>t.id===id).r,0);assert.ok(hubState.heroes.find(h=>h.id===id).hidden);
    p.x=960;p.y=500;const y=p.y;
    key("keydown","KeyS");tick(1);key("keyup","KeyS");assert.ok(Math.abs(p.y-y-speed/120)<1e-8);
    dash();assert.equal(p.dashCd,cd);tick(17);assert.ok(Math.abs(p.y-y-speed/120-distance)<1e-8);
    enterRoom(1);assert.equal(heroPrompt,null);finish(false);assert.equal(room,0);assert.deepEqual([p.x,p.y],HUB.portalSpawn);el("retry").click();
    assert.equal(room,0);assert.equal(selectedHero,id);assert.equal(p.hp,hp);assert.equal(flies.length,count);
  }
  // Anh hùng sống: mỗi người đủ 3 hoạt động, có trò chuyện, không kẹt trong vật cản, phản ứng khi người chơi tới gần.
  {
    p.x=960;p.y=2210;let inside=0,samples=0;
    for(let i=0;i<120*900;i++){tickHeroLife(1/120);if(i%60===0)for(const h of hubState.heroes)if(!h.hidden){samples++;if(hubBlocked(h.x,h.y,2))inside++}}
    const free=hubState.heroes.filter(h=>!h.hidden);
    assert.equal(free.length,9);
    for(const h of free){assert.ok(h.acts.size>=3,h.id+" "+[...h.acts]);assert.ok(["Work","Practice","Rest"].filter(s=>h.states.has(s)).length>=2,h.id)}
    assert.ok(free.some(h=>h.states.has("Socialize")));assert.ok(free.every(h=>h.states.has("Walk")));
    assert.ok(inside/samples<.01,"kẹt trong vật cản "+inside+"/"+samples);
    const h=free.find(h=>HERO_LIFE[h.id].area==="castle");
    h.partner=null;h.state="Idle";h.timer=50;p.x=h.x+30;p.y=h.y;tickHeroLife(1/120);
    assert.equal(h.state,"React");assert.equal(h.emote,GREET[h.id]);assert.ok(h.face.x>.9);
    for(let i=0;i<60;i++)tickHeroLife(1/120);assert.equal(h.state,"React");
    p.x=h.x+300;tickHeroLife(1/120);assert.equal(h.state,"ReturnToActivity");p.y=-5000;
    for(let i=0;i<120*20;i++)tickHeroLife(1/120);assert.ok(["Idle","Walk","Work","Practice","Rest","Socialize"].includes(h.state),h.state);
    console.log("Anh hùng sống: 9 người, kẹt "+inside+"/"+samples+", hoạt động:",free.map(h=>h.id+" "+h.acts.size).join(", "));
  }

  function battle(biome=1){
    start(0,false,73,biome);
    enterRoom(floor.cells.find(c=>c.type==="fight").id+1,false);
  }
  for(const [i,type] of ["beetle","wolf","spider","frog"].entries()){
    battle(i+1);
    roomData(room).pillars=[[380,220,60,160]];buildPaths();
    warning=0;
    enemies=spawn([[300,300,type]]);
    const [e]=enemies,c=C[type],delay=type==="frog"?.8:.7;
    Object.assign(p,{x:type==="frog"?350:365,y:300});
    assert.equal(e.hp,type==="spider"?2:3);
    e.timer=0;tick(1);
    const state=type==="spider"?"aim":"warn";
    assert.equal(e.state,state);assert.equal(e.timer,delay);
    assert.equal(e.a,0);
    if(type==="frog"){
      assert.equal(hazards.length,1);
      const h=hazards[0];
      assert.deepEqual([h.kind,h.x,h.y,h.r,h.warn,h.active],["circle",300,300,60,.8,false]);
      assert.ok(inHazard(h,{x:360,y:300}));assert.ok(!inHazard(h,{x:361,y:300}));
    }
    p.y+=8;
    tick(Math.round(delay*120)-1);
    assert.equal(e.state,state);assert.equal(e.a,0);
    assert.equal(e.x,300);assert.equal(p.hp,3);assert.equal(shots.length,0);
    tick(2);
    if(type==="frog"){
      assert.equal(e.state,"blast");assert.equal(p.hp,2);assert.ok(hazards[0].active);
      tick(24);assert.equal(hazards.length,0);
      e.timer=0;p.x=500;e.y=190;p.y=190;tick(1);
      assert.equal(e.state,"hop");
      const x=e.x;tick(40);assert.ok(e.x>x);assert.equal(e.state,"walk");
      Object.assign(e,{x:350,y:300,state:"hop",dx:1,dy:0,left:100});
      enemyStep(e,1);assert.equal(e.x,380-e.r);
    }else if(type==="spider"){
      assert.equal(shots.length,1);
      const shot=shots[0];assert.ok(shot.slowOnHit);assert.equal(shot.speed,170);
      assert.equal(shot.dx,1);assert.equal(shot.dy,0);
      const blocked={...shot};assert.equal(advance(blocked,300,C.shooter.shotRadius),false);
      assert.equal(blocked.x,380-C.shooter.shotRadius);
      while(shots.length)tick(1);
      assert.equal(p.hp,2);assert.equal(p.webUntil,time+1.5);
      keys.add("KeyW");tick(1);assert.equal(p.vy,-C.playerSpeed*.6);
      tick(181);assert.equal(p.vy,-C.playerSpeed);keys.clear();
    }else{
      assert.equal(e.state,type==="beetle"?"roll":"lunge");
      const x=e.x;tick(1);
      assert.ok(Math.abs(e.x-x-(type==="beetle"?330:c.lungeSpeed)*e.speedScale/120)<1e-8);
      for(let j=0;j<50&&(e.state==="roll"||e.state==="lunge");j++)tick(1);
      assert.equal(e.x,380-e.r);assert.equal(e.y,300);assert.equal(p.hp,2);
      if(type==="beetle"){
        assert.equal(e.state,"stun");assert.equal(e.timer,.6);tick(73);assert.notEqual(e.state,"stun");
        Object.assign(e,{x:90,dx:-1,state:"roll"});enemyStep(e,1);
        assert.equal(e.x,C.wall+e.r);assert.equal(e.timer,.6);
      }else{
        Object.assign(e,{x:100,y:100,dx:1,dy:0,left:140,state:"lunge"});
        enemyStep(e,1);assert.equal(e.x,240);assert.equal(e.state,"walk");
      }
    }
  }
  const cast=()=>key("keydown","KeyQ");
  for(const n of [0,1,2,3,0]){
    if(n)battle(n);else start();
    assert.equal(C.light,n===3?165:220);
    assert.equal(el("season-banner").hidden,!n);
    if(n)assert.equal(el("season").textContent,C.seasons[n].name+": "+C.seasons[n].text);
    else assert.equal(el("season").textContent,"");
    advanceSkillClock(1.99);assert.equal(el("season-banner").hidden,!n);
    advanceSkillClock(.02);assert.ok(el("season-banner").hidden);
    for(const [id,baseCost] of [["den",25],["suong",40],["gio",30]]){
      selectHero(id);
      const cost=baseCost*(n===3?.8:1);
      setMana(cost-1);cast();
      assert.equal(skillCd,0);assert.equal(skillFx.length,0);assert.equal(mana,cost-1);
      setMana(cost);cast();assert.equal(mana,0);assert.equal(el("mana").value,0);
      assert.equal(skillFx.length,1);assert.equal(skillCd,skillMax);
      setMana(100);cast();assert.equal(mana,100);skillFx=[];
    }
    selectHero("den");
    const f=flies[0],dt=.01;
    enemies=[];warning=0;
    launchFly();
    const origin={x:f.x,y:f.y};
    (n?flyStep:hubFlyStep)(f,dt);
    const factor=n===1?1.2:1;
    assert.ok(Math.abs(dist(f,origin)-C.launchSpeed*factor*dt)<1e-8);
    Object.assign(f,{state:"wait",x:p.x+100,y:p.y});
    enemies=spawn([[f.x,f.y]]);
    const target=enemies[0],old={x:f.x,y:f.y};
    recall();(n?flyStep:hubFlyStep)(f,dt);
    assert.ok(Math.abs(dist(f,old)-C.returnSpeed*factor*dt)<1e-8);
    if(n)assert.equal(target.hp,C.enemyHp-C.returnDamage*(n===2?1.25:1));
    for(const away of [true,false]){
      p.vx=p.vy=0;f.state=away?"wait":"orbit";
      keys.add("KeyD");step(dt);keys.clear();
      const expected=C.playerSpeed*(away&&n===1?.85:1)*(n===2?1-Math.exp(-C.iceGrip*dt):1);
      assert.ok(Math.abs(p.vx-expected)<1e-8);
      step(dt);assert.equal(p.vx>0,n===2);
    }
  }
  battle();setMana(0);
  for(const [kind,value] of [["chaser",10],["golem",25],["boss",25]]){
    const [e]=spawn([[p.x+61,p.y,kind]]);
    damageEnemy(e,e.hp);damageEnemy(e,1);
    assert.equal(manaOrbs.length,1);assert.equal(manaOrbs[0].type,"mana");
    const before=mana;
    tick(1);assert.equal(manaOrbs[0].x,e.x);
    p.x++;tick(1);assert.ok(manaOrbs[0].x<e.x);assert.equal(mana,before);
    tick(24);assert.equal(mana,before+value);assert.equal(manaOrbs.length,0);
  }
  setMana(99);
  const [drop]=spawn([[p.x,p.y]]);
  damageEnemy(drop,10);tick(1);assert.equal(mana,100);
  setMana(0);warning=0;
  enemies=spawn([20,45,70,95].map(offset=>[p.x+offset,p.y]));
  for(const f of flies.slice(0,2))Object.assign(f,{state:"wait",x:p.x+120,y:p.y});
  recall();
  for(const f of flies.slice(0,2))flyStep(f,1);
  assert.equal(best,4);assert.equal(mana,5);
  enterRoom(2);assert.equal(mana,100);assert.equal(manaOrbs.length,0);

  for(const [id,kind,cd] of [["den","flash",8],["suong","ice",9],["gio","wind",6]]){
    battle();
    selectHero(id);
    Object.assign(p,{x:200,y:320,dx:-1,dy:0});
    warning=0;
    enemies=spawn([[300,320],[340,320,"shooter"],[280,320,"boss"],[420,320]]);
    const [near,shooter,boss,far]=enemies;
    shooter.timer=0;
    Object.assign(boss,{phase:"dash",dx:1,dy:0});
    key("keydown","KeyD");cast();key("keyup","KeyD");
    assert.equal(skillCd,cd);assert.equal(skillMax,cd);
    cast();assert.equal(skillFx.length,1);assert.equal(skillFx[0].kind,kind);
    assert.ok(el("hero-skill").textContent.includes(cd+"s"));
    if(id==="den"){
      assert.equal(near.stun,1.2);assert.equal(shooter.stun,1.2);
      assert.equal(boss.stun,.6);assert.equal(far.stun,0);
      tick(72);assert.equal(boss.x,280);tick(2);assert.ok(boss.x>280);
      assert.equal(near.x,300);assert.equal(shots.length,0);
    }else if(id==="suong"){
      assert.equal(near.slow,3);assert.equal(near.hp,C.enemyHp-1);
      assert.equal(shooter.hp,C.shooter.hp-1);assert.equal(far.hp,C.enemyHp);
      tick(60);assert.ok(Math.abs(300-near.x-C.enemySpeed*near.speedScale*.4*.5)<1e-8);
    }else{
      tick(18);assert.ok(Math.abs(p.x-380)<1e-8);assert.equal(p.hp,C.hearts);
      assert.equal(near.hp,C.enemyHp-2);assert.equal(shooter.hp,C.shooter.hp-2);
      assert.equal(far.hp,C.enemyHp);
    }
    enemies=spawn([[850,75]]);enemies[0].holdUntil=100;
    tick(Math.round((cd-time)*120)-1);
    assert.ok(Math.abs(skillCd-1/120)<1e-8);
    cast();assert.ok(skillCd<.01);assert.equal(skillFx.length,0);
    tick(2);assert.equal(skillCd,0);cast();assert.equal(skillCd,cd);
  }
  battle();
  Object.assign(p,{x:280,y:200,dx:1,dy:0});
  enemies=spawn([[325,200],[441,200]]);
  cast();tick(20);
  assert.equal(p.x,355-C.playerRadius);
  assert.equal(enemies[0].hp,C.enemyHp-2);assert.equal(enemies[1].hp,C.enemyHp);
  start();selectHero("den");
  key("keydown","KeyD");
  assert.ok(keys.has("KeyD"));
  for(const reset of [()=>events.windowblur(),()=>key("keydown","KeyR"),()=>el("retry").onclick()]){
    reset();
    events.windowkeydown({code:"KeyD",repeat:true,target:canvas,preventDefault(){}});
    const x=p.x;step(1/120);assert.ok(p.x>x);
  }
  key("keydown","KeyR");assert.ok(keys.has("KeyD"));
  finish(false);el("retry").onclick();assert.ok(keys.has("KeyD"));
  key("keyup","KeyD");
  battle();
  for(const event of ["windowpointerup","windowpointermove"]){
    press("mouse");events[event]({buttons:3});assert.ok(triggers.has("mouse"));
    events[event]({buttons:2});assert.ok(!triggers.has("mouse"));
  }
  battle();
  const origin={x:p.x,y:p.y};
  key("keydown","KeyW");key("keydown","KeyD");key("keydown","ShiftLeft");
  keys.clear();warning=0;Object.assign(enemies[0],origin);tick(1);
  assert.ok(p.dashT>0);assert.equal(p.hp,C.hearts);tick(16);
  assert.ok(Math.abs(dist(origin,p)-C.dash.distance)<1e-8&&p.x>origin.x&&p.y<origin.y);
  assert.equal(p.dashT,0);assert.equal(p.dashAt,0);
  events.canvaspointerdown({button:2});assert.equal(p.dashAt,0);
  shots.push({x:p.x,y:p.y,dx:1,dy:0});tick(1);assert.equal(shots.length,0);assert.equal(p.hp,C.hearts);
  tick(12);hurt();assert.equal(p.hp,C.hearts-1);
  tick(90);Object.assign(p,{x:330,y:200,dx:1,dy:0});
  events.canvaspointerdown({button:2});assert.equal(p.dashAt,time);
  tick(18);assert.equal(p.x,355-C.playerRadius);
  let menuBlocked=false;
  events.canvascontextmenu({preventDefault(){menuBlocked=true}});assert.ok(menuBlocked);

  battle();warning=0;
  const [bat,golem]=spawn([[300,320,"bat"],[400,320,"golem"]]);
  bat.timer=0;enemyStep(bat,.01);assert.equal(bat.phase,"warn");
  p.y+=80;enemyStep(bat,C.bat.warning);assert.equal(bat.phase,"dive");assert.equal(bat.x,300);
  enemyStep(bat,1);assert.equal(bat.y,320);assert.equal(bat.x,C.start[0]+C.bat.overshoot);
  assert.equal(bat.phase,"fly");
  Object.assign(bat,{x:320,y:200,dx:1,dy:0,phase:"dive",left:200});
  enemyStep(bat,1);assert.equal(bat.x,355-bat.r);assert.equal(bat.phase,"fly");
  p.x=480;p.y=320;enemyStep(golem,.01);assert.equal(golem.phase,"warn");
  enemyStep(golem,C.golem.warning);assert.equal(golem.phase,"slam");
  enemyStep(golem,.2);assert.ok(Math.abs(golem.slamR-C.golem.slamRadius*.2/C.golem.slamTime)<1e-6);assert.equal(p.hp,C.hearts);
  enemyStep(golem,C.golem.slamTime-.2);assert.equal(golem.slamR,C.golem.slamRadius);assert.equal(p.hp,C.hearts-1);
  assert.equal(golem.timer,C.golem.period*golem.periodScale);
  enemyStep(golem,C.golem.period);enemyStep(golem,C.golem.warning);
  p.safe=0;dash();enemyStep(golem,.3);assert.equal(p.hp,C.hearts-1);
  for(const e of [bat,golem]){
    enemies=[e];Object.assign(e,{x:p.x+50,y:p.y});
    const f=flies[0],hp=e.hp;
    Object.assign(f,{state:"out",x:p.x,y:p.y,dx:1,dy:0,left:200,hits:new Set()});
    flyStep(f,.2);assert.equal(e.hp,hp-C.damage);
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    battle();const f=flies[0],edge=C.wall+C.flyRadius;
    Object.assign(f,{state:"out",dx,dy,left:C.width});
    flyStep(f,10);assert.equal(f.state,"wait");
    assert.equal(dx?f.x:f.y,(dx||dy)<0?edge:(dx?C.width:C.height)-edge);
  }
  battle();
  assert.equal(mode,"play");assert.equal(warning,C.warning);assert.equal(triggers.size,0);
  assert.ok(flies.every(f=>f.state==="orbit"));
  battle();Object.assign(p,{x:429+C.playerRadius,y:200});
  const chaser=spawn([[200,200,"slug"]])[0];Object.assign(chaser,groundPaths.corners[0]);
  assert.ok(dist(chaser,waypoint(chaser))>=1.5);
  for(let i=0;i<1200&&dist(chaser,p)>=chaser.r+C.playerRadius;i++)enemyStep(chaser,1/120);
  assert.ok(dist(chaser,p)<chaser.r+C.playerRadius,JSON.stringify([chaser,p,waypoint(chaser)]));
  // Cảnh quay dùng đúng thao tác người chơi và phải quét được cả ba mục tiêu.
  window.debug.demo();
  const formation=enemies.map(e=>[e.x,e.y]);
  tick(239);
  assert.deepEqual(enemies.map(e=>[e.x,e.y]),formation);
  window.debug.demo();
  press("space");tick(120);keys.add("KeyW");tick(49);keys.clear();
  keys.add("KeyD");tick(47);keys.clear();tick(94);release("space");
  tick(85);assert.equal(best,3);
  for(const enabled of [false,true]){
    C.realism.enabled=enabled;battle();warning=0;
    Object.assign(p,{x:300,y:320});
    const f=flies[0];
    Object.assign(f,{state:"wait",x:550,y:320});recall();
    const radius=C.enemyRadius+C.flyRadius;
    const [target,above,below]=spawn([[423,320],[425,320-rain.arcMin-radius+1],[425,320+radius-1]]);
    enemies=[target,above,below];
    let bend=0;
    for(let i=0;i<100&&f.state==="back";i++){
      const old={x:f.x,y:f.y};
      flyStep(f,1/120);time+=1/120;
      assert.ok(Math.abs(dist(old,f)-Math.min(dist(old,p),C.returnSpeed*1.2/120))<1e-8);
      bend=Math.max(bend,Math.abs(f.y-p.y));
    }
    assert.equal(f.state,"orbit");assert.ok(dist(f,p)<1e-8);
    assert.equal(target.hp,C.enemyHp-C.returnDamage);
    assert.equal(above.hp,enabled?Math.max(0,target.hp-1):C.enemyHp);
    assert.equal(below.hp,enabled?C.enemyHp:Math.max(0,target.hp-1)); // con thứ hai trong cú quét bị cộng sweepBonus
    assert.ok(enabled?bend>=rain.arcMin&&bend<=rain.arcMax:bend===0);

  }
  for(const event of ["single","out","blur","hidden","outside"]){
    battle();
    if(event==="outside")events.canvaspointerdown({button:0,pointerId:1});
    else key("keydown","Space");
    tick(event==="out"?25:5);
    assert.equal(flies.filter(f=>f.state==="out").length,event==="out"?2:1);
    holes.length=0;render();
    const mushrooms=caveDecor[room-1].filter(d=>d.name==="mushroom");
    assert.equal(holes.filter(args=>args[5]===C.pixel.glowRadius).length,mushrooms.length);
    assert.equal(holes.length,1+flies.filter(f=>f.state!=="orbit").length+mushrooms.length);
    assert.ok(holes.slice(1,-mushrooms.length).every(args=>args[5]===C.flyLight));
    if(event==="blur")events.windowblur();
    else if(event==="hidden"){document.hidden=true;events.documentvisibilitychange();document.hidden=false}
    else if(event==="outside")events.windowpointerup({button:0});
    else key("keyup","Space");
    assert.ok(flies.some(f=>f.state==="back"));tick(120);
    assert.ok(flies.every(f=>f.state==="orbit"));assert.equal(triggers.size,0);
  }

  function route(graph,from,to){
    const queue=[[from,[]]],seen=new Set([from]);
    for(const [id,path] of queue){
      if(id===to)return path;
      for(const [dir,next] of Object.entries(graph.cells[id].doors)){
        if(next===null||seen.has(next))continue;
        seen.add(next);queue.push([next,[...path,dir]]);
      }
    }
    throw Error("Phòng không liên thông");
  }
  const kinds=["scarecrow","walrus","mothqueen","toad"];
  for(let biome=1;biome<=4;biome++){
    for(let seed=0;seed<100;seed++){
      const graph=makeFloor(seed,biome),cs=graph.cells;
      assert.deepEqual(graph,makeFloor(seed,biome));
      assert.equal(cs.length,8);
      assert.equal(new Set(cs.map(c=>c.gx+","+c.gy)).size,8);
      for(const type of ["entry","chest","boss"])assert.equal(cs.filter(c=>c.type===type).length,1);
      assert.ok(cs.some(c=>Object.values(c.doors).filter(id=>id!==null).length>=3));
      const lengths=cs.map(c=>route(graph,graph.entry,c.id).length);
      assert.equal(lengths[graph.boss],Math.max(...lengths));
      for(const c of cs){
        assert.ok(c.gx>=0&&c.gx<4&&c.gy>=0&&c.gy<4);
        for(const [dir,id] of Object.entries(c.doors)){
          if(id===null)continue;
          const other=cs[id],[dx,dy]=directions[dir];
          assert.equal(other.gx,c.gx+dx);assert.equal(other.gy,c.gy+dy);
          assert.equal(other.doors[opposite[dir]],c.id);
        }
        if(c.type==="fight"){
          assert.equal(c.level,lengths[c.id]);
          assert.ok(c.waves.length===1||c.waves.length===2);
          assert.ok(c.waves.flat().some(([, ,type])=>type===[null,"beetle","wolf","spider","frog"][biome]));
          for(const formation of c.waves){
            assert.equal(formation.length,3+Math.floor(lengths[c.id]/2));
            assert.ok(formation.every(([, ,type])=>C.biomeFoes[biome].includes(type)));
          }
        }
      }
    }
    window.debug.newFloor(73,biome);
    assert.equal(cellOf(0),null);assert.equal(roomBiome(0),0);
    window.debug.goRoom(floor.boss+1);
    assert.equal(enemies[0].bossKind,kinds[biome-1]);
    assert.equal(roomBiome(room),biome);assert.equal(doorOpen,false);
    for(const c of floor.cells){window.debug.goRoom(c.id+1);render()}
  }
  battle();
  for(const level of [1,2,3,7,12]){
    cellOf(room).level=level;
    const [e]=spawn([[200,320,"slug"]]);
    assert.equal(e.speedScale,1+.08*level);
    assert.equal(e.timer,C.slug.period*Math.max(.55,1-.07*level));
    p.x=500;p.y=320;enemyStep(e,.1);
    assert.ok(Math.abs(e.x-200-C.enemySpeed*(1+.08*level)*.1)<1e-8);
  }
  for(const type of ["slug","bat","golem","shooter"])
    assert.ok(C[type].warning>=.45);
  for(const dodge of [false,true]){
    battle();warning=0;
    const [e]=enemies=spawn([[200,320,"slug"]]);
    Object.assign(p,{x:285,y:320});e.timer=0;tick(1);
    assert.equal(e.state,"warn");assert.equal(e.timer,.6);
    assert.deepEqual([e.tx,e.ty],[290,320]);
    if(dodge)p.y+=60;
    tick(71);assert.equal(e.x,200);assert.equal(p.hp,C.hearts);
    for(let i=0;i<40&&e.state!=="walk";i++)tick(1);assert.ok(Math.abs(e.x-290)<1e-8);assert.equal(e.state,"walk");
    assert.equal(p.hp,C.hearts-(dodge?0:1));
  }
  for(const level of [2,3]){
    battle();warning=0;cellOf(room).level=level;
    const [e]=enemies=spawn([[200,320,"shooter"]]);
    Object.assign(p,{x:310,y:320});e.timer=C.shooter.warning;tick(1);
    assert.equal(e.phase,"warn");assert.equal(e.timer,.6);
    const angle=level===2?0:.24;
    Object.assign(p,{x:200+110*Math.cos(angle),y:320+110*Math.sin(angle)});
    tick(71);assert.equal(shots.length,0);tick(2);
    assert.equal(shots.length,level===2?1:3);
    assert.ok(shots.some(s=>Math.abs(Math.atan2(s.dy,s.dx)-angle)<1e-8));
    tick(90);assert.equal(p.hp,C.hearts-1);
  }
  battle();cellOf(room).level=3;
  const [double]=spawn([[200,320,"golem"]]);
  Object.assign(p,{x:290,y:320});enemyStep(double,.01);
  for(let n=0;n<2;n++){
    assert.equal(double.phase,"warn");assert.equal(double.timer,C.golem.warning);
    p.safe=0;p.y=n?420:320;
    enemyStep(double,double.timer);assert.equal(double.phase,"slam");
    assert.equal(p.hp,C.hearts-n);enemyStep(double,C.golem.slamTime);
    assert.equal(p.hp,C.hearts-1);
  }
  assert.equal(double.phase,"walk");

  for(const [index,kind] of kinds.entries())for(const dodge of [false,true]){
    start(0,false,73,index+1);enterRoom(floor.boss+1);warning=0;
    const e=enemies[0];
    Object.assign(e,{x:150,y:320,nextSpecial:true,timer:0});
    Object.assign(p,{x:250,y:320});
    bossStep(e,0);
    const h=hazards[0],delay=index<2?.8:.9;
    assert.equal(e.phase,"special");assert.equal(e.nextSpecial,false);
    assert.equal(h.warn,delay);assert.equal(h.active,false);
    if(index===0){
      assert.equal(h.kind,"cone");assert.equal(h.r,160);assert.equal(h.w,Math.PI/2);
      assert.ok(!inHazard(h,{x:311,y:320}));
      if(dodge)p.y+=110;
    }else if(index===1){
      assert.equal(h.kind,"line");assert.equal(h.w,30);assert.equal(h.len,300);
      assert.ok(!inHazard(h,{x:451,y:320}));
      if(dodge)p.y+=16;
    }else if(index===2){
      if(dodge)Object.assign(p,{x:150+100*Math.cos(tau/16),y:320+100*Math.sin(tau/16)});
    }else{
      assert.deepEqual([h.x,h.y,h.r],[250,320,50]);
      p.x=320;bossStep(e,.3);p.x=390;bossStep(e,.3);
      assert.deepEqual(hazards.map(v=>v.x),[250,320,390]);
      assert.ok(Math.abs(hazards[1].warn-.6)<1e-8);
      assert.equal(hazards[2].warn,.9);
      p.x=dodge?199:250;
    }
    bossStep(e,h.warn-.001);
    assert.equal(h.active,false);assert.equal(shots.length,0);assert.equal(p.hp,C.hearts);
    bossStep(e,.001001);assert.equal(h.active,true);
    if(index===2){
      assert.equal(shots.length,8);
      shots.forEach((s,j)=>{
        assert.ok(s.speed<C.shooter.shotSpeed);
        assert.ok(Math.abs(s.dx-Math.cos(j*tau/8))<1e-8);
        assert.ok(Math.abs(s.dy-Math.sin(j*tau/8))<1e-8);
      });
      tick(150);
    }
    assert.equal(p.hp,C.hearts-(dodge?0:1),kind);
    enterRoom(0);assert.equal(hazards.length,0);
  }
  battle();const [angry]=spawn([[150,320,"boss"]]);
  for(const [hp,remaining] of [[30,2],[29,1.75]]){
    Object.assign(angry,{hp,phase:"orbit",timer:3});
    bossStep(angry,1);assert.equal(angry.timer,remaining);
  }

  battle(4);
  const victim=enemies[0];damageEnemy(victim,victim.hp);damageEnemy(victim,1);
  assert.equal(manaOrbs.length,2);
  const waiting=flies[0];Object.assign(waiting,{state:"wait",waitAt:time,x:p.x+150});
  time+=3.49;flyStep(waiting,.01);assert.equal(waiting.state,"wait");
  time+=.02;flyStep(waiting,.01);assert.equal(waiting.state,"back");
  const treasure=floor.cells.find(c=>c.type==="chest");
  enterRoom(treasure.id+1);
  Object.assign(p,{x:chests[0].x,y:chests[0].y});tick(1);assert.equal(coins,10);
  Object.assign(p,{x:pickups[0].x,y:pickups[0].y});tick(1);assert.equal(pickups.length,0);
  enterRoom(0);enterRoom(treasure.id+1);assert.ok(chests[0].opened);assert.equal(pickups.length,0);

  function cross(dir){
    const from=room,to=doorTarget(room,dir),[dx,dy]=directions[dir];
    Object.assign(p,{x:C.width/2+dx*(C.width/2-45),y:midY+dy*(midY-45)});
    keys.add({e:"KeyD",w:"KeyA",n:"KeyW",s:"KeyS"}[dir]);
    for(let i=0;i<150&&mode==="play";i++)tick(1);
    keys.clear();
    assert.equal(mode,"slide");assert.equal(slideDir,dir);assert.equal(slideFrom,from);assert.equal(slideTo,to);
    tick(50);render();step(C.door.slideTime);
    assert.equal(room,to);
    assert.equal(p.x,C.width/2-dx*(C.width/2-C.door.arrival));
    assert.equal(p.y,midY-dy*(midY-C.door.arrival));
  }
  battle();
  const locked=room,dir=Object.keys(directions).find(k=>doorTarget(room,k)!==null),[dx,dy]=directions[dir];
  Object.assign(p,{x:C.width/2+dx*(C.width/2-40),y:midY+dy*(midY-40)});
  move(p,dx*100,dy*100,C.playerRadius);assert.ok(p.x>0&&p.x<C.width&&p.y>0&&p.y<C.height);
  while(!doorOpen){for(const e of enemies)damageEnemy(e,e.hp);tick(1)}
  cross(dir);
  while(!doorOpen){for(const e of enemies)damageEnemy(e,e.hp);tick(1)}
  cross(opposite[dir]);assert.equal(room,locked);assert.ok(doorOpen);assert.equal(enemies.length,0);
  for(const dir of Object.keys(directions)){
    const c=floor.cells.find(c=>c.doors[dir]!==null&&c.type!=="boss");
    enterRoom(c.id+1);
    while(!doorOpen){for(const e of enemies)damageEnemy(e,e.hp);tick(1)}
    cross(dir);
  }
  function portal(){const t=HUB.interact.find(t=>t.kind==="portal");Object.assign(p,{x:t.x,y:t.y});key("keydown","KeyE");assert.equal(room,floor.entry+1)}
  enterRoom(0);portal();
  Object.assign(p,{x:0,y:midY});tick(1);assert.equal(room,0);assert.deepEqual([p.x,p.y],HUB.portalSpawn);
  for(const releaseEvent of ["keyup","pointerup","blur","hidden"]){
    start();portal();const next=doorTarget(room,"e");
    p.x=C.width;p.y=midY;
    if(releaseEvent==="pointerup")events.canvaspointerdown({button:0,pointerId:1});
    else key("keydown","Space");
    tick(1);assert.equal(mode,"slide");assert.equal(triggers.size,1);
    if(releaseEvent==="keyup")key("keyup","Space");
    if(releaseEvent==="pointerup")events.windowpointerup({button:0});
    if(releaseEvent==="blur")events.windowblur();
    if(releaseEvent==="hidden"){document.hidden=true;events.documentvisibilitychange();document.hidden=false}
    tick(160);assert.equal(room,next);assert.equal(triggers.size,0);
    assert.ok(flies.every(f=>f.state==="orbit"));
  }
  battle(2);
  const shooter=spawn([[700,320,"shooter"]])[0];enemies=[shooter];p.x=C.start[0];
  for(let i=0;i<480&&shooter.phase!=="warn";i++)tick(1);assert.equal(shooter.phase,"warn");assert.equal(shooter.timer,C.shooter.warning);assert.equal(shots.length,0);
  tick(73);assert.equal(shots.length,1);tick(180);assert.equal(p.hp,2);
  assert.equal(advance({x:710,y:150,dx:-1,dy:0},60,C.shooter.shotRadius),false);
  assert.equal(advance({x:930,y:320,dx:1,dy:0},60,C.shooter.shotRadius),false);
  window.debug.newFloor(73,3);
  window.debug.goRoom(floor.boss+1);
  const boss=enemies[0];assert.equal(boss.hp,60);p.x=C.start[0];
  Object.assign(boss,{x:740,y:320});
  function untilPhase(phase){
    for(let i=0;i<120*10&&boss.phase!==phase;i++)tick(1);
    assert.equal(boss.phase,phase);
  }
  untilPhase("warn");
  const aimX=boss.dx,aimY=boss.dy;
  keys.add("KeyW");tick(105);
  assert.equal(boss.phase,"warn");assert.equal(boss.dx,aimX);assert.equal(boss.dy,aimY);
  untilPhase("dash");
  assert.equal(boss.phase,"dash");keys.clear();
  untilPhase("stun");
  assert.equal(boss.phase,"stun");assert.equal(p.hp,3);tick(120);assert.equal(boss.phase,"stun");
  tick(85);assert.equal(boss.phase,"orbit");
  for(const [x,y,wallX] of [[850,320,910],[210,175,290]]){
    Object.assign(boss,{x,y,dx:1,dy:0,phase:"dash"});
    bossStep(boss,1);
    assert.equal(boss.x,wallX-90);assert.equal(boss.timer,1.7);
  }
  for(const phase of ["orbit","warn","dash","stun"]){
    Object.assign(boss,{phase,x:p.x+50,y:p.y});
    for(const back of [false,true]){
      const f=flies[0],hp=boss.hp;
      Object.assign(f,{state:back?"back":"out",x:p.x+(back?100:0),y:p.y,dx:1,dy:0,left:200,
        hits:new Set(),batch:{hits:0,targets:new Set()}});
      flyStep(f,.2);
      assert.equal(hp-boss.hp,phase==="stun"?(back?2:1):0);
      if(phase!=="stun")assert.equal(f.batch.hits,0);
    }
  }
  assert.equal(sparks.length,6);
  [p.x,p.y]=C.boss.reinforcements[0];Object.assign(boss,{x:p.x+50,y:p.y});
  boss.hp=C.boss.hp*C.boss.reinforceAt+1;
  for(let i=0;i<2;i++){
    const f=flies[0];
    Object.assign(f,{state:"out",x:p.x,y:p.y,dx:1,dy:0,left:200,hits:new Set()});flyStep(f,.2);
    assert.equal(enemies.length,5);
  }
  assert.ok(enemies.slice(1).every(e=>e.spawnWarning===C.warning&&dist(e,p)>=200));

  // Thử cơ chế qua thao tác chơi với đồng hồ thực được điều khiển.
  function systemsChecks(){
    save=freshSave();selectedHero="lua";start(0,false,73,1);
    const click=label=>{
      const b=Array.from(el("hub-actions").children).find(b=>b.textContent.startsWith(label));
      assert.ok(b&&!b.disabled,label);b.click();
    };
    const menu=id=>{if(mode==="dialog")closePanel();approach(id);key("keydown","KeyE")};
    menu("herb");click("Luống 1");closePanel();
    save.inventory.herb=4;battle();assert.equal(runHerbs,3);
    const crop=hubState.herbs[0];
    for(const [ms,stage] of [[30000,1],[30000,2],[30000,3]]){
      clock.now+=ms;step(.001);assert.equal(crop.stage,stage);
    }
    p.hp=C.hearts;key("keydown","KeyH");assert.equal(save.inventory.herb,4);
    for(let i=0;i<3;i++){p.hp--;key("keydown","KeyH");assert.equal(p.hp,C.hearts)}
    p.hp--;key("keydown","KeyH");assert.equal(p.hp,C.hearts-1);assert.equal(save.inventory.herb,1);
    const cell=cellOf(room);
    while(!doorOpen){enemies=[];nextWave()}
    assert.equal(coins,5);enterRoom(cell.id+1);assert.equal(coins,5);
    finish(false);assert.equal(save.coins,2);start();
    menu("herb");click("Luống 1");assert.equal(save.inventory.herb,2);closePanel();
    approach("pond");key("keydown","KeyE");assert.equal(hubState.fishing.state,"wait");
    clock.now=biteAt-1;key("keydown","KeyE");assert.equal(save.inventory.fish,0);
    key("keydown","KeyE");clock.now=biteAt+500;step(.001);assert.equal(hubState.fishing.state,"none");
    key("keydown","KeyE");clock.now=biteAt+499;key("keydown","KeyE");assert.equal(save.inventory.fish,1);
    key("keydown","KeyE");assert.equal(hubState.fishing.state,"none");
    clock.now+=20000;key("keydown","KeyE");assert.equal(hubState.fishing.state,"wait");
    menu("gardener");click("Bán");assert.equal(save.coins,10);assert.equal(save.inventory.fish,0);
    save.coins=1000;save.inventory.ore=1;
    menu("anvil");click("Đàn Giáo");assert.equal(save.coins,940);
    menu("upgrade");click("Tim");click("Mana");click("Đom đóm");assert.equal(save.coins,790);
    closePanel();clock.now=720000;portal();
    assert.equal(runNight,true);assert.equal(C.range,325);assert.ok(C.launchSpeed>gearBase.speed);
    assert.deepEqual([p.hp,mana,flies.length],[6,120,6]);
    enterRoom(floor.boss+1);const b=enemies[0];assert.equal(b.hp,66);
    clock.now+=180000;step(.001);assert.equal(runNight,true);
    damageEnemy(b,66);assert.equal(save.coins,790+67);assert.equal(save.inventory.ore,2);
    start();menu("quest");click("Nhận thưởng");assert.equal(save.quest.stage,1);
    menu("anvil");click("Đàn Khiên");assert.equal(save.inventory.ore,1);
    assert.equal(save.coins,777);menu("pet");click("Mèo");closePanel();battle();
    assert.equal(hubState.pet.kind,"cat");
    const x=p.x+115;mana=0;manaOrbs=[{x,y:p.y,value:10}];coinDrops=[{x,y:p.y,value:2}];
    step(.001);assert.equal(mana,10);assert.equal(coins,2);
    shots=[{x:p.x+26,y:p.y,dx:-1,dy:0}];step(.001);
    assert.equal(shots.length,0);assert.equal(flies.filter(f=>f.state==="spent").length,1);
    time+=5.99;orbit();assert.ok(flies.some(f=>f.state==="spent"));time+=.02;orbit();assert.ok(flies.every(f=>f.state==="orbit"));
    key("keydown","KeyI");assert.equal(mode,"dialog");key("keydown","Escape");assert.equal(mode,"play");
    enterRoom(0);menu("pet");click("Cáo");closePanel();battle();warning=0;
    const [near,far]=enemies=spawn([[p.x+80,p.y],[p.x+160,p.y]]);
    time=foxAt-.01;step(.001);assert.equal(near.slow,0);time+=.01;step(.001);
    assert.ok(near.slow>0&&near.slowFactor<1);assert.equal(far.slow,0);
    assert.equal(hubState.pet.fx.kind,"petbolt");assert.equal(skillFx.at(-1).kind,"petbolt");
    enterRoom(floor.boss+1);hurt();damageEnemy(enemies[0],999);assert.equal(save.quest.ready,false);
    start();battle();enterRoom(floor.boss+1);damageEnemy(enemies[0],999);
    start();menu("quest");click("Nhận thưởng");menu("pet");click("Cú");closePanel();battle();warning=0;
    const [enemy]=enemies=spawn([[p.x+85,p.y,"shooter"]]);
    enemy.timer=C.shooter.warning+.31;step(.001);assert.equal(enemy.owlWarn,false);
    enemy.timer=C.shooter.warning+.29;step(.001);assert.equal(enemy.owlWarn,true);assert.equal(enemy.phase,"orbit");
    enterRoom(0);menu("anvil");click("Đàn Chuẩn");closePanel();battle(3);warning=0;
    const [foe]=enemies=spawn([[p.x+40,p.y,"golem"]]);foe.holdUntil=Infinity;
    const hp=foe.hp,mp=mana;key("keydown","KeyQ");
    assert.equal(mana,mp-35);assert.equal(p.shieldT,3);assert.equal(skillCd,10);
    assert.equal(skillFx.at(-1).kind,"shield");assert.ok(flies.every(f=>Math.abs(dist(f,p)-40)<1e-8));
    shots=[{x:p.x+42,y:p.y,dx:-1,dy:0}];tick(1);assert.equal(shots.length,0);assert.equal(foe.hp,hp-1);
    tick(58);assert.equal(foe.hp,hp-1);tick(4);assert.equal(foe.hp,hp-2);tick(310);assert.equal(p.shieldT,0);
    for(const biome of [2,3,4]){battle(biome);enterRoom(floor.boss+1);damageEnemy(enemies[0],999)}
    start();menu("quest");const balance=save.coins;click("Nhận thưởng");
    assert.equal(save.coins,balance+200);assert.equal(save.quest.stage,3);assert.ok(save.title);
    assert.deepEqual(loadSave(),save);menu("book");click("Xóa dữ liệu");key("keydown","Escape");
    assert.equal(save.quest.stage,3);menu("book");click("Xóa dữ liệu");click("Xác nhận xóa");assert.deepEqual(loadSave(),freshSave());
    clock.now=540000;start();
  }
  systemsChecks();
  for(let biome=1;biome<=4;biome++){
    for(const hero of C.heroes){
    selectHero(hero.id);window.debug.newFloor(73,biome);
    portal();
    const shortest=route(floor,floor.entry,floor.boss),visited=[];
    // Đi bằng phím, phóng và gọi theo nhịp. Chạy ngang khi trùm khóa hướng.
    const phases=new Set();
    for(let i=0;i<120*300&&mode!=="win";i++){
      if(mode==="slide"){step(1/120);continue}
      if(doorOpen){
        keys.clear();

        const dir=room?route(floor,room-1,floor.boss)[0]:"e";
        const [dx,dy]=directions[dir];
        if(visited.at(-1)!==room)visited.push(room);
        const across=dx?p.y-midY:p.x-C.width/2;
        if(Math.abs(across)>C.door.width/2-C.playerRadius-2)
          keys.add(dx?(across>0?"KeyW":"KeyS"):(across>0?"KeyA":"KeyD"));
        else keys.add({n:"KeyW",s:"KeyS",w:"KeyA",e:"KeyD"}[dir]);
        step(1/120);continue;
      }
      assert.equal(mode,"play",JSON.stringify({biome,room,time,foes:enemies.map(e=>e.type)}));
      const target=enemies.reduce((a,e)=>dist(e,p)<dist(a,p)?e:a);
      const d=dist(target,p),goal=waypoint(target);
      // 4 anh hùng gốc được cân bằng khi bot không dùng Q; 6 anh hùng mới mạnh nhờ Q nên bot dùng Q.
      if(C.heroes.indexOf(C.heroes.find(h=>h.id===selectedHero))>=4&&!skillCd&&mana>=skillCost()&&d<160)useSkill();
      keys.clear();
      let dx=target.x-p.x,dy=target.y-p.y;
      if(target.type==="boss")phases.add(target.phase);
      const shot=shots.find(s=>dist(s,p)<55&&(p.x-s.x)*s.dx+(p.y-s.y)*s.dy>0);
      const danger=hazards.filter(h=>!h.active&&inHazard(h,p));
      if(danger.length){
        let best=-Infinity;
        for(let j=0;j<8;j++){
          const a=j*tau/8,probe={x:p.x,y:p.y};
          move(probe,Math.cos(a)*85,Math.sin(a)*85,C.playerRadius);
          const score=dist(probe,p)-hazards.filter(h=>inHazard(h,probe)).length*200+dist(probe,target)*.1;
          if(score>best){best=score;dx=probe.x-p.x;dy=probe.y-p.y}
        }
      }else if(shot&&!p.dashCd){
        dx=-shot.dy;dy=shot.dx;
        if(p.y>midY&&dy>0||p.y<midY&&dy<0){dx=-dx;dy=-dy}
      }else if(target.type==="golem"&&target.phase!=="walk"){
        dx=-dx;dy=-dy;
      }else if(target.phase==="warn"||target.phase==="dash"){
        dx=-target.dy;dy=target.dx;
        if(p.y>490&&dy>0||p.y<150&&dy<0||p.x>810&&dx>0||p.x<150&&dx<0){dx=-dx;dy=-dy}
      }else if(cellOf(room)?.type==="boss"&&d<185){
        dx=-dx;dy=-dy;
        if(p.x<110&&dx<0||p.x>850&&dx>0){dx=0;dy=p.y<320?1:-1}
        if(p.y<100&&dy<0||p.y>540&&dy>0){dy=0;dx=p.x<480?1:-1}
      }else if(d>198){
        if(goal!==p){dx=goal.x-p.x;dy=goal.y-p.y}
      }else dx=dy=0;
      if(Math.abs(dx)>.05)keys.add(dx>0?"KeyD":"KeyA");
      if(Math.abs(dy)>.05)keys.add(dy>0?"KeyS":"KeyW");
      if(shot&&!p.dashCd)key("keydown","ShiftLeft");
      if(i%120===0)press("space");if(i%120===75)release("space");
      step(1/120);if(i%10===0)render();
    }
    assert.equal(mode,"win",JSON.stringify({room,x:p.x,y:p.y,hp:p.hp,foes:enemies.length,visited}));
    assert.equal(room,0);assert.deepEqual([p.x,p.y],HUB.portalSpawn);
    assert.equal(visited.length,shortest.length);console.log(hero.id,C.seasons[biome].name,"thắng sau",Math.round(time),"giây, còn",p.hp,"tim. Trạng thái trùm:",[...phases]);
    el("retry").onclick();assert.equal(room,0);assert.equal(best,0);assert.equal(time,0);assert.deepEqual([p.x,p.y],HUB.portalSpawn);
    }
  }
}
