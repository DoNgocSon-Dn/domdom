"use strict";
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,"..");
const read=id=>fs.readFileSync(path.join(root,"js",id+".js"),"utf8");
const ctx={
  document:{createElement:()=>({setAttribute(){},addEventListener(){}}),body:{append(){}}},
  selectedHero:"den",save:{story:["intro","p6","p7","p8"]},floor:{kind:"story"}
};
const {book,intro}=vm.runInNewContext(read("lantern-story")+"\n"+read("comic")+"\n;({book:lanternStory,intro:comic})",ctx);
assert.equal(book.chapters.length,10);
assert.equal(book.pages.length,24);
assert.equal(book.branches.length,2);
let prev=0;
for(const [chapter,...panels] of book.pages){
  assert.ok(chapter===prev||chapter===prev+1);
  assert.equal(panels.length,2);
  prev=chapter;
}
assert.equal(prev,10);
for(const entry of [...book.pages,...book.branches]){
  for(const [code,speaker,text] of entry.slice(-2)){
    assert.ok(code%10>=1&&code%10<=6);
    assert.ok(fs.statSync(path.join(root,"assets/pixel/comic-"+Math.floor(code/10)+".png")).size);
    assert.equal(typeof speaker,"string");assert.ok(text.trim());
  }
}
for(const kind of ["endless","rush"]){
  ctx.floor={kind,stage:20};
  assert.equal(intro.interlude(()=>{}),false);
}
ctx.floor={kind:"nightmare",stage:5};
intro.record();intro.record();
assert.deepEqual(ctx.save.story,["intro","p6","p7","p8","den"]);
ctx.save.story.push("chapter6a");
assert.equal(intro.interlude(()=>{}),false);
