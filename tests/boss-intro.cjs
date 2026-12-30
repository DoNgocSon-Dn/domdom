"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const read=name=>fs.readFileSync(path.join(__dirname,"../js",name+".js"),"utf8");
const images=new Set(),classes=new Set();
const context={document:{body:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}}},
  Image:class{set src(v){assert.ok(fs.statSync(path.join(__dirname,"..",v)).size>0);images.add(v)}},
  triggers:new Set(),arena:{reduced:false}};
const {intro,titles}=vm.runInNewContext(read("boss-variants")+"\n"+read("boss-intro")+"\n;({intro:bossIntro,titles:bossVariants.titles})",context);
intro.begin([{type:"chaser"}]);assert.equal(intro.tick(.1),false);
const roster=Object.keys(titles).map(variant=>({type:"boss",variant}));
for(const street of ["hanoi","hoian","saigon"])for(const type of ["mini","boss"])roster.push({street,type,title:street});
for(const enemy of roster){
  intro.begin([{type:"slug"},enemy]);
  assert.ok(intro.active&&classes.has("boss-intro"));
  assert.ok(intro.tick(enemy.type==="mini"?2.49:3.09));
  assert.ok(intro.active);
  intro.tick(.02);
  assert.ok(!intro.active&&!classes.size);
  intro.begin([enemy]);intro.clear();assert.equal(intro.tick(.1),false);
}
assert.equal(images.size,19);
