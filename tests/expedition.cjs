"use strict";
// Chạy luồng cổng, vào phòng, hết đợt và chuyển màn thật.
// Giả lập DOM, kho lưu, chiến đấu và việc người chơi xác nhận lựa chọn ấn.
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const src=["config","state","floor","expedition","boss-variants","elites","arena","enemies","special-rooms","map-gate","flow"]
  .map(f=>fs.readFileSync(path.join(__dirname,"../js",f+".js"),"utf8")).join("\n");
const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
const element=()=>({
  getContext:()=>ctx,classList:{toggle:noop},focus:noop,setAttribute:noop,toggleAttribute:noop,style:{},
  children:[],append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}
});
const elements=new Map();
function getElementById(id){
  if(!elements.has(id))elements.set(id,element());
  return elements.get(id);
}
const game=vm.createContext({
  assert,document:{querySelector:element,createElement:element,getElementById},
  gateLandscape:index=>({index}),panel:()=>assert.fail("Không được mở hộp chọn bản đồ tại cổng"),
  legacy:{skillFor:hero=>hero.skill,armorBonus:()=>0},
  gearBase:{range:260,speed:590,mana:100},save:{equipment:{},upgrades:{hp:0,mana:0,flies:0},inventory:{herb:0}},
  hubState:{time01:.5,dummies:[],fishing:{}},HUB:{interact:[],spawn:[960,2100],portalSpawn:[1560,765]},
  relicCombat:{clear:noop},relicBag:{reset:noop,nearby:noop,drop:noop,updateStatus:noop},relics:Array(24),
  blessings:{reset:noop,enter:noop,choose(fn){game.choices++;fn()},power:()=>1,hit:noop},
  moonDamage:x=>x,clearHeroSkills:noop,resetPet:noop,updateWorld:noop,
  orbit:noop,earnCoins:noop,beep:noop,settleRun:noop,clearInput:noop,decorateCell:noop,recordBossWin:noop,
  terrains:new Map(),caveDecor:[],coinDrops:[],interactTarget:null,
  runNight:false,runHerbs:0,baseCoins:0,bossHit:false,foxAt:0,choices:0
});
const state=vm.runInContext(src+`
  let randomSeed=433;
  Math.random=()=>((randomSeed=Math.imul(randomSeed,1664525)+1013904223)>>>0)/4294967296;
  ({
    C,expedition,bossVariants,
    read:()=>({room,mode,mana,doorOpen,enemies,gateMode}),
    rollOnce(value){
      const original=Math.random;
      Math.random=()=>{Math.random=original;return value};
    },
    center(){p.x=C.width/2;p.y=midY},
    clear(){
      for(let i=0;i<6&&!doorOpen;i++){
        // Dọn một đợt mà không sửa trực tiếp trạng thái khóa cổng.
        for(const e of enemies){
          e.spawnWarning=0;
          damageEnemy(e,1e7);
        }
        enemies=enemies.filter(e=>e.hp>0);
        assert.equal(enemies.length,0);
        nextWave();
      }
      assert(doorOpen);
    }
  })
`,game);
// Mô phỏng bỏ qua di chuyển và bước tiền xử lý lưới tìm đường cho quái.
game.buildPaths=noop;
const {expedition:x,bossVariants:v}=state;
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+" != "+b);
const endings={story:20,nightmare:20,rush:12,endless:76};
assert.deepEqual(Object.keys(x.modes).sort(),Object.keys(endings).sort());
let transitions=0,rounds=0;
for(const [kind,limit] of Object.entries(endings)){
  for(const indoor of [false,true])for(let first=1;first<=4;first++){
    game.start(0,false,7,first,indoor,kind);
    game.enterRoom(game.floor.entry+1);
    game.choices=0;
    const seen=new Set();
    for(let n=1;n<=limit;n++){
      const f=game.floor,rush=kind==="rush",endless=kind==="endless";
      const zone=Math.floor((n-1)/(rush?3:5)),stage=rush?(zone+1)*5:Math.min(n,16+(n-1)%5);
      assert.equal(f.kind,kind);
      assert.equal(f.number,n);
      assert.equal(f.biome,1+(first-1+zone)%4);
      assert.equal(f.indoorStart,indoor);
      assert.equal(f.stage,stage);
      assert(stage>=1&&stage<=20);
      const last=!endless&&n===limit;
      assert.equal(x.last(f),last);
      assert.equal(game.stageName(),rush?"Trùm "+n+"/12":endless?"∞ "+n:
        (kind==="nightmare"?"Ác mộng ":"")+(zone+1)+"-"+(1+(n-1)%5));
      const a=state.read();
      assert.equal(a.mode,"play");assert.equal(a.room,1);
      assert(a.doorOpen&&!a.enemies.length);
      assert.equal(game.doorTarget(1,"w"),0);
      assert.equal(game.doorTarget(1,"e"),2);
      assert.equal(f.cells.length,rush?2:10);
      if(rush){
        assert.equal(game.doorTarget(2,"w"),1);
        assert.equal(f.boss,1);assert.equal(f.exit,1);
        assert.equal(f.bossIndex,(n-1)%3);
      }
      // So với cùng một quái trong cùng phòng ở chế độ hành trình.
      for(const type of ["shooter","boss"]){
        const spawn=()=>game.createFoe([240,320,type],0,0);
        const e=spawn();
        game.floor={...f,kind:"story"};
        const base=spawn();
        game.floor=f;
        const loops=endless?Math.max(0,zone-3):0;
        const fast=kind==="nightmare"?1.18:1+Math.min(.35,.035*loops);
        const hp=kind==="nightmare"?1.35:1+.2*loops;
        assert.equal(e.maxHp,hp===1?base.maxHp:Math.ceil(base.maxHp*hp));
        assert.equal(e.hp,e.maxHp);close(e.baseSpeed,base.baseSpeed*fast);
        close(e.speedScale,e.baseSpeed);close(e.timer,base.timer/fast);close(e.periodScale,base.periodScale/fast);
      }
      const mana=n%2?0:29;
      game.setMana(mana);
      game.enterRoom(f.exit+1);
      assert(!state.read().doorOpen);
      assert.equal(game.dungeonStation(),null);
      const army=state.read().enemies;
      const boss=army.find(e=>e.type==="boss");
      assert.equal(!!boss,f.tet||rush||stage%5===0);
      if(f.street){
        assert(army.every(e=>e.street===f.street&&e.title));
        const expected={hanoi:["Xe Trà Đá","Rùa Thành Cổ"],hoian:["Thúng Bão Tố","Hồn Biển"],saigon:["Xe Hủ Tiếu Gõ","Ba Gác Độ"]}[f.street];
        assert.equal(army[0].title,expected[Number(rush)]);
        assert.equal(game.createFoe([240,320,"boss"],0,0).title,expected[1]);
        for(const c of f.cells.filter(c=>c.type==="fight")){
          for(const pack of c.waves){
            const group=game.spawn(pack.map(t=>[240,320,t]));
            assert(group.every(e=>e.street===f.street&&e.title));
            assert.equal(new Set(group.map(e=>e.role)).size,5);
            assert(group.filter(e=>e.elite==="mutant").length<=Number(stage>=6));
          }
        }
        if(!rush){
          assert.equal(army[0].type,"mini");
          assert.equal(f.cells[f.exit].waves[1][0],"boss");
        }
      }
      if(f.tet)assert.equal(boss.variant,"tetRider");
      if(rush){
        assert.equal(army.length,1);
        const name=boss.title||v.titles[boss.variant||boss.bossKind];
        assert.equal(name,f.street?({hanoi:"Rùa Thành Cổ",hoian:"Hồn Biển",saigon:"Ba Gác Độ"})[f.street]:f.tet?"Tổ Lái Jét Jét":v.names(f.biome)[(n-1)%3]);seen.add(name);
      }
      state.clear();state.center();
      assert(game.dungeonStation());
      const preview=x.label(f,1);
      game.useDungeonStation();
      if(last){
        assert.equal(state.read().room,0);
        assert.equal(state.read().mode,"win");
        assert.equal(game.choices,n-1);
      }else{
        assert.equal(state.read().mana,mana);assert.equal(game.choices,n);
        assert.equal(game.stageName(),preview);transitions++;
      }
      rounds++;
    }
    if(kind==="rush")assert.equal(seen.size,12);
    if(kind==="endless"){
      assert.equal(game.floor.number,limit+1);
      game.finish(false);
      assert.equal(state.read().room,0);assert.equal(state.read().mode,"lose");
    }
  }
}
// Mỗi lần đến cổng chỉ tạo một lượt. Phép quay đầu chọn cảnh, các lần sau tạo tầng.
const portal={kind:"portal",x:1560,y:765,r:110,label:"Vào hầm"};
game.HUB.interact.push(portal);
game.start(0,false);
game.setGateMode(1);
game.enterRandomDungeon();
assert.equal(state.read().room,0);
assert.equal(state.read().gateMode,"story");
let entries=0;
const enter=game.enterRoom;
game.enterRoom=(n,...rest)=>{
  if(n)entries++;
  return enter(n,...rest);
};
for(const [index,kind] of Object.keys(x.modes).entries()){
  for(let roll=0;roll<12;roll++){
    game.start(0,true);
    assert.equal(game.interactTarget,portal);
    game.setGateMode(index);
    assert.equal(state.read().gateMode,kind);
    assert(getElementById("hero-prompt").textContent.includes(x.modes[kind][0]));
    const before=entries;
    state.rollOnce((roll+.5)/12);
    game.enterRandomDungeon();
    const floor=game.floor;
    assert.equal(entries,before+1);
    assert.equal(state.read().room,floor.entry+1);
    assert.equal(state.read().mode,"play");
    assert.equal(state.read().gateMode,"story");
    assert.equal(floor.kind,kind);
    assert.equal(floor.biome,[1,3,4][roll-9]??roll%4+1);
    assert.equal(floor.indoor,roll>=4);
    assert.equal(floor.tet,roll===8);
    if(roll>=9){
      assert.equal(floor.street,["hanoi","hoian","saigon"][roll-9]);
      assert.equal(new Set(floor.cells.map(c=>c.block)).size,floor.cells.length);
    }
    if(floor.tet){
      assert.equal(game.areaName(),"Động Hội Xuân");
      assert.equal(floor.cells[0].motif,"bridge");
      assert.equal(floor.cells[floor.exit].motif,"drum");
      assert.equal(new Set(floor.cells.map(c=>c.motif)).size,floor.cells.length);
    }
    let count=0;
    for(let i=0,f=floor;i<(kind==="rush"?12:20);i++,f=x.next(f)){
      if(f.tet){
        assert.equal(f.biome,1);
        assert(f.indoor);
        count++;
      }
    }
    assert.equal(count,1);
    const banner=getElementById("season-banner");
    assert.equal(banner.hidden,false);
    assert.equal(banner.children[0].index,roll>=8?roll+1:roll);
    assert.equal(banner.children[1].children[1].textContent,game.areaName());
    game.enterRandomDungeon();
    assert.equal(game.floor,floor);
    assert.equal(entries,before+1);
  }
}
console.log({modes:4,rushBosses:12,rounds,transitions,entries});
