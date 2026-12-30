"use strict";

const dungeonNames=[null,"Lò Rèn Dung Nham","Pháo Đài Băng","Điện Tinh Tú","Đền Rêu Cổ"];
let gateMode="story";

// Chỉ đổi độ khó hoặc luật chơi khi đứng cạnh cổng. E luôn vào hầm ngay.
function setGateMode(index){
  updateHeroPrompt();
  if(interactTarget?.kind!=="portal")return;
  const kind=Object.keys(expedition.modes)[index];
  if(!kind)return;
  gateMode=kind;
  updateHeroPrompt();
}

function enterRandomDungeon(){
  if(room||mode!=="play"||interactTarget?.kind!=="portal")return;
  clearInput();
  const streets=Object.keys(streetMaps);
  const roll=Math.floor(Math.random()*(9+streets.length));
  const street=streets[roll-9];
  const kind=gateMode;
  gateMode="story";
  start(0,false,undefined,streetMaps[street]?.biome??roll%4+1,roll>=4,kind,roll===8,street);
  enterRoom(floor.entry+1);
}

// Chỉ hiện tên và cảnh của vùng sau khi đặt chân vào hầm.
function showAreaBanner(season){
  const banner=el("season-banner");
  const title=document.createElement("strong");
  title.textContent=areaName();
  const stage=document.createElement("small");
  stage.textContent=expedition.modes[floor.kind][0]+" · "+(floor.kind==="rush"?"":"Màn ")+stageName();
  const desc=document.createElement("span");
  const [benefit,risk]=season.text.split("▼");
  const up=document.createElement("span"),down=document.createElement("span");
  up.textContent=benefit.trim();
  down.textContent=risk?"▼ "+risk.trim():"";
  desc.append(stage,title,up,down);
  banner.replaceChildren(gateLandscape(floor.street?10+Object.keys(streetMaps).indexOf(floor.street):floor.tet?9:floor.biome-1+(floor.indoor?4:0)),desc);
}
