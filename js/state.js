// Trạng thái dùng chung, canvas và lớp mặt nạ ánh sáng.
"use strict";

const canvas=document.querySelector("canvas");
let g=canvas.getContext("2d");
g.imageSmoothingEnabled=false;
const keys=new Set(), triggers=new Set();
let p,flies,enemies,wave,warning,cooldown,mode,time,freeze,flash,combo,comboTime;
var hazards=[];
let room,shots,returnScale,best,groundPaths,golemPaths,sparks;
const mask=document.createElement("canvas");
mask.width=C.width;
mask.height=C.height;
const shadow=mask.getContext("2d");
const actorLayer=document.createElement("canvas");
actorLayer.width=C.width;
actorLayer.height=C.height;
const actorBrush=actorLayer.getContext("2d");
actorBrush.imageSmoothingEnabled=false;
let doorOpen,doorLift,slide,slideDir,slideFrom,slideTo,slideCross,pickups,reward;
let roomChests,chests,coins;
let mana=C.mana.max,manaOrbs=[],seasonUntil=0;
let skill,skillCd,skillMax,skillFx=[];
let selectedHero="den",heroPrompt=null;
