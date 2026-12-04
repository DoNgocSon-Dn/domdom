"use strict";
const canvas=document.querySelector("canvas"), ctx=canvas.getContext("2d");
const room=document.querySelector(".room"), tools=document.querySelector(".tools"), stage=document.querySelector(".stage");
const title=document.querySelector("#titleScreen"), modes=document.querySelector("#modeScreen");
const keys=new Set(), hero={x:104,z:100,back:false,left:false};
const art={}, props=[["shelf",48,33],["shelf",86,33],["plant",143,36],["lamp",171,44],["table",79,90],["chair",69,112],["plant",31,128]];
const depth=2/3; // Orthographic projection onto a fixed pixel grid.
const ground=z=>Math.round(27+z*depth);
function show(screen){
  title.hidden=screen!=="title"; modes.hidden=screen!=="modes";room.hidden=tools.hidden=screen!=="room";
  (screen==="room"?canvas:screen==="title"?play:solo).focus();
  keys.clear();target=null;resize();
}
let target=null;
play.onclick=()=>show("modes");back.onclick=()=>show("title");exit.onclick=()=>show("title");
function resize(){
  const scale=Math.max(1,Math.floor(Math.min(stage.clientWidth/canvas.width,stage.clientHeight/canvas.height)));
  canvas.style.width=canvas.width*scale+"px"; canvas.style.height=canvas.height*scale+"px";
}
new ResizeObserver(resize).observe(stage);
Promise.all("floor wall shelf table chair lamp plant keeper keeperBack fly".split(" ").map(async name=>{
  const im=new Image();im.src=name+".png";await im.decode();art[name]=im;
})).then(()=>{solo.onclick=()=>show("room");solo.disabled=false;requestAnimationFrame(frame)}).catch(()=>{solo.textContent="Tải phòng mẫu thất bại"});
solo.disabled=true;
function sprite(name,x,y,flip=false){
  const im=art[name];ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1);
  ctx.drawImage(im,-Math.floor(im.width/2),-im.height);ctx.restore();
}
const movement=["arrowup","arrowdown","arrowleft","arrowright","w","s","a","d"];
addEventListener("keydown",e=>{if(room.hidden)return;if(e.key==="Escape"){show("modes");return}
 const k=e.key.toLowerCase();if(movement.includes(k)){keys.add(k);target=null;e.preventDefault()}});
addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));addEventListener("blur",()=>keys.clear());
canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect();target={x:(e.clientX-r.left)*216/r.width,z:((e.clientY-r.top)*144/r.height-27)/depth}};
const blocked=(x,z)=>x<16||x>200||z<36||z>159||props.some(([id,px,pz])=>Math.abs(x-px)<art[id].width*.38+3&&Math.abs(z-pz)<8);
let previous=0;
function frame(ms){
 const dt=Math.min(.04,(ms-previous)/1000);previous=ms;
 if(!room.hidden){
  const has=(a,b)=>Number(keys.has(a)||keys.has(b));
  let dx=has("d","arrowright")-has("a","arrowleft"),dz=has("s","arrowdown")-has("w","arrowup");
  if(target){dx=target.x-hero.x;dz=target.z-hero.z;if(Math.hypot(dx,dz)<2){target=null;dx=dz=0}}
  const len=Math.hypot(dx,dz);
  if(len){const step=48*dt/len;if(!blocked(hero.x+dx*step,hero.z))hero.x+=dx*step;if(!blocked(hero.x,hero.z+dz*step))hero.z+=dz*step;
   if(Math.abs(dz)>.1)hero.back=dz<0;if(Math.abs(dx)>.1)hero.left=dx<0}
  ctx.fillStyle="#262635";ctx.fillRect(0,0,216,144);
  for(let y=25;y<144;y+=16)for(let x=-24;x<216;x+=24)ctx.drawImage(art.floor,x+(y%32===25?12:0),y);
  for(let x=0;x<216;x+=24)ctx.drawImage(art.wall,x,0);
  const objects=[...props,[hero.back?"keeperBack":"keeper",hero.x,hero.z]];
  for(const [name,x,z] of objects){const y=ground(z),w=art[name].width;ctx.fillStyle="#26233588";ctx.fillRect(Math.round(x-w*.35)+2,y-2,Math.ceil(w*.72),3);ctx.fillRect(Math.round(x-w*.29)+4,y+1,Math.ceil(w*.62),2)}
  const t=ms/1000;
  for(let i=0;i<6;i++){const a=t*.75+i*Math.PI/3;objects.push(["fly",hero.x+19*Math.cos(a),hero.z+18*Math.sin(a),14+Math.round(3*Math.sin(a*2+t))])}
  objects.sort((a,b)=>a[2]-b[2]);for(const [name,x,z,h=0] of objects){const person=name==="keeper"||name==="keeperBack";sprite(name,x,ground(z)-h-(person&&len?Math.floor(t*8)%2:0),person&&hero.left)}
 }
 requestAnimationFrame(frame);
}
