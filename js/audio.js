// Khởi động âm thanh khi vào chơi và phát hiệu ứng.
"use strict";

let audio;
try{audio=new AudioContext()}catch{}
async function begin(){
  if(mode!=="intro")return;
  previous=undefined;
  mode="play";
  el("intro").hidden=true;
  updateHeroPrompt();
  try{
    if(audio&&!skMuted){
      await audio.resume();
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
      gain.gain.setValueAtTime(C.audioWarmup.gain,t);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t+C.audioWarmup.duration);
    }
  }catch{}
}

function beep(n,blocked=false,hz){
  if(audio?.state!=="running")return;
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
  const duration=blocked?C.boss.clangTime:.1;
  if(blocked)osc.type="triangle";
  osc.frequency.value=blocked?C.boss.clangHz:hz??350*Math.pow(1.105,n); 
  gain.gain.setValueAtTime(.055,t);
  gain.gain.exponentialRampToValueAtTime(.001,t+(blocked?duration:.095));
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t+duration);
}
