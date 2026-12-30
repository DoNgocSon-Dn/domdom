// Khởi động âm thanh khi vào chơi và phát hiệu ứng.
"use strict";

let audio,soundBus,musicBus;
try{
  audio=new AudioContext();
  soundBus=audio.createGain();musicBus=audio.createGain();
  soundBus.connect(audio.destination);musicBus.connect(audio.destination);
}catch{}
function mixSound(cfg,unlock){
  if(!audio)return;
  const t=audio.currentTime,volume=cfg.mute?0:cfg.master/100;
  soundBus.gain.setTargetAtTime(volume*cfg.sfx/100,t,.015);
  musicBus.gain.setTargetAtTime(volume*cfg.music/100,t,.015);
  if(unlock&&!cfg.mute&&audio.state==="suspended")audio.resume().catch(()=>{});
}
// Giai điệu ngũ cung nhẹ, không cần tải thêm tệp âm thanh.
let phraseStep=0;
setInterval(()=>{
  if(audio?.state!=="running"||!window.hddPrefs?.music||skMuted||document.hidden)return;
  const notes=[62,69,74,76,0,74,69,67,64,67,69,0,62,0,57,0];
  const n=notes[phraseStep++%notes.length];if(!n)return;
  const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
  osc.frequency.value=440*2**((n-69)/12);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.055,t+.03);
  gain.gain.exponentialRampToValueAtTime(.0001,t+1.52);
  osc.connect(gain);gain.connect(musicBus);osc.start(t);osc.stop(t+1.55);
},445);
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
      gain.connect(soundBus);
      osc.start(t);
      osc.stop(t+C.audioWarmup.duration);
    }
  }catch{}
}

// Hai nhịp lên ga là tín hiệu chuẩn bị lao, đi cùng dải báo trên mặt sân.
function riderRev(duration){
  if(audio?.state!=="running"||skMuted)return;
  const t=audio.currentTime;
  for(const offset of [0,.41]){
    const start=t+offset*duration,len=(offset?.59:.39)*duration;
    const osc=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();
    osc.type="sawtooth";filter.frequency.value=680;
    osc.frequency.setValueAtTime(69,start);
    osc.frequency.exponentialRampToValueAtTime(offset?207:142,start+len*.64);
    osc.frequency.exponentialRampToValueAtTime(81,start+len);
    gain.gain.setValueAtTime(.001,start);
    gain.gain.linearRampToValueAtTime(.048,start+len*.15);
    gain.gain.exponentialRampToValueAtTime(.001,start+len);
    osc.connect(filter);filter.connect(gain);gain.connect(soundBus);
    osc.start(start);osc.stop(start+len);
  }
}
function exhaustPop(){
  if(audio?.state!=="running"||skMuted)return;
  const t=audio.currentTime,osc=audio.createOscillator(),vol=audio.createGain();
  osc.type="triangle";osc.frequency.setValueAtTime(324,t);
  osc.frequency.exponentialRampToValueAtTime(48,t+.11);
  vol.gain.setValueAtTime(.17,t);vol.gain.exponentialRampToValueAtTime(.001,t+.14);
  osc.connect(vol);vol.connect(soundBus);osc.start(t);osc.stop(t+.14);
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
  gain.connect(soundBus);
  osc.start(t);
  osc.stop(t+duration);
}

// Tiếng dội ngắn, tách hai nhịp để bỏ qua giới thiệu không phát cú va thứ hai.
function bossImpact(reveal,mini){
  if(audio?.state!=="running"||skMuted)return;
  const t=audio.currentTime;
  for(const [high,low,level,life] of (reveal?[[200,44,.15,.52],[910,100,.047,.13]]:[[128,53,.11,.26]])){
    const osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=high>300?"triangle":"sine";
    osc.frequency.setValueAtTime(high,t);
    osc.frequency.exponentialRampToValueAtTime(low,t+life*.68);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level*(mini?.68:1),t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+life);
    osc.connect(gain);gain.connect(soundBus);osc.start(t);osc.stop(t+life);
  }
}
