"use strict";
const game = document.querySelector("#game");
const variant = document.querySelector("#variant");
const statusLabel = document.querySelector("#status");
const gameRoot = new URL("../../",location.href);
let template;
let gemini = true;
let position = {x:350,y:742,dx:0,dy:1};

function privateStorage() {
  const data = new Map();
  Object.defineProperty(window,"localStorage",{value:{
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,String(value)),
    removeItem:key=>data.delete(key), clear:()=>data.clear()
  }});
}

function installMaterials() {
  const previous = window.createHD2DTextures;
  window.createHD2DTextures = function(...args) {
    const textures = previous(...args);
    for (const [name,image] of parent.libraryImages) {
      const canvas = textures.canvases[name];
      const g = canvas.getContext("2d");
      g.imageSmoothingEnabled=false;
      g.clearRect(0,0,canvas.width,canvas.height);
      g.drawImage(image,0,0,canvas.width,canvas.height);
      if (name==="bookshelf") parent.libraryShelfCanvas=canvas;
      if (textures.tex[name]) textures.tex[name].needsUpdate=true;
    }
    return textures;
  };
}

function openRoom(spawn) {
  Object.assign(p,spawn);
  orbit();
  begin();
  window.libraryPosition=()=>room===0?{x:p.x,y:p.y,dx:p.dx,dy:p.dy}:null;
  const waitForRoom=()=>{
    if (!window.view3d) {parent.document.querySelector("#status").textContent="Cần bật WebGL để xem thư viện 3D.";return}
    if (!window.debug3d?.hero) {requestAnimationFrame(waitForRoom);return}
    document.body.dataset.libraryReady="true";
    parent.libraryReady();
  };
  requestAnimationFrame(waitForRoom);
}

function script(text) {
  const tag=document.createElement("script");
  tag.textContent=text;
  return tag;
}

function loadRoom(){
  variant.disabled=true;
  statusLabel.textContent="Đang tải thư viện…";
  const doc=new DOMParser().parseFromString(template,"text/html");
  const base=doc.createElement("base");
  base.href=gameRoot.href;
  doc.head.prepend(base);
  doc.querySelector("script").before(script("("+privateStorage+")()"));
  if(gemini) {
    const renderer=doc.querySelector('script[src="js/three-view.js"]');
    renderer.before(script("("+installMaterials+")()"));
    for(const file of ["props.js","librarian.js"]){
      const addon=doc.createElement("script");
      addon.src=new URL(file,location.href).href;
      renderer.before(addon);
    }
  }
  doc.body.append(script("("+openRoom+")("+JSON.stringify(position)+")"));
  variant.setAttribute("aria-pressed",String(gemini));
  game.srcdoc="<!doctype html>"+doc.documentElement.outerHTML;
}

window.libraryReady=()=>{
  variant.textContent=gemini?"So với bản gốc":"Xem bản Gemini";
  statusLabel.textContent=gemini?"Thư viện · Vật liệu Gemini":"Thư viện · Vật liệu gốc";
  variant.disabled=false;
  game.contentWindow.focus();
};
variant.onclick=()=>{
  position=game.contentWindow.libraryPosition?.()??position;
  gemini=!gemini;
  loadRoom();
};

async function init(){
  const response=await fetch(new URL("index.html",gameRoot));
  if (!response.ok) throw Error(response.status);
  template=await response.text();
  window.libraryImages=await Promise.all([["woodFloor","wood"],["bookshelf","shelf"],["studyRug","rug"]].map(async ([name,file])=>{
    const image=new Image();image.src=file+".png";await image.decode();return [name,image];
  }));
  window.libraryShelfTop=new Image();
  window.libraryShelfTop.src="shelf-top.png";
  await window.libraryShelfTop.decode();
  loadRoom();
}
init().catch(()=>{statusLabel.textContent="Không tải được tài nguyên thư viện. Hãy tải lại trang."});

