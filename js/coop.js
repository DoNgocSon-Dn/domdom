"use strict";
// P1 mô phỏng trận đấu, chỉ gửi hình game. P2 gửi trạng thái sáu phím.
// Trao đổi hai mã WebRTC qua kênh riêng, không cần máy chủ ghép phòng.
const coop=(()=>{
  const panel=document.createElement("dialog"),view=document.createElement("section");
  const leave=document.createElement("button");
  panel.id="coop";panel.setAttribute("aria-labelledby","coop-title");
  panel.innerHTML=`
    <button class="coop-close" aria-label="Đóng">×</button>
    <small>ĐỒNG HÀNH · 2 NGƯỜI</small>
    <h2 id="coop-title">Chơi cùng bạn</h2>
    <p>Chủ phòng mở cổng ở Sảnh Anh Hùng để vào một hầm ngẫu nhiên. Bạn đồng hành điều khiển đom đóm lam.</p>
    <div class="coop-roles"><button id="coop-host">Tạo phòng</button><button id="coop-join">Vào phòng</button></div>
    <label id="coop-net"><input type="checkbox"> Khác mạng · Dùng Google STUN để tìm đường kết nối</label>
    <div id="coop-form" hidden>
      <label id="coop-receive"><span></span><textarea maxlength="48000" rows="2" spellcheck="false"></textarea></label>
      <button id="coop-connect">Kết nối</button>
      <label id="coop-send" hidden><span></span><textarea readonly rows="2"></textarea><button id="coop-copy">Sao chép</button></label>
      <button id="coop-reset">Chọn lại</button>
    </div>
    <p role="status" id="coop-note"></p>
    <small>Chỉ chia sẻ mã với bạn tin cậy. Kết nối trực tiếp có thể lộ địa chỉ IP. Tiến trình lưu ở máy chủ phòng.</small>`;
  view.id="coop-view";view.hidden=true;
  view.innerHTML='<video autoplay playsinline muted></video><div><b>P2 · Đóm lam</b> WASD di chuyển　Space tấn công　Q hồi giáp và gây sát thương</div>';
  leave.id="coop-leave";leave.hidden=true;leave.type="button";leave.textContent="Rời nhóm";
  document.body.append(panel,view,leave);
  const note=el("coop-note"),form=el("coop-form"),network=el("coop-net"),roles=panel.querySelector(".coop-roles");
  const source=el("coop-send"),dest=el("coop-receive"),connect=el("coop-connect");
  const output=source.querySelector("textarea"),input=dest.querySelector("textarea"),video=view.querySelector("video");
  let session=null;
  const guest=()=>!!session?.ready&&!session.host;
  const host=()=>!!session?.ready&&session.host;
  function stop(msg=""){
    const s=session;
    session=null;
    if(s){
      clearInterval(s.timer);clearTimeout(s.timeout);clearTimeout(s.lost);
      s.stream?.getTracks().forEach(t=>t.stop());s.pc.close();
      if(s.host)companion.reset();
    }
    video.srcObject=null;
    view.hidden=leave.hidden=form.hidden=source.hidden=true;
    roles.hidden=network.hidden=dest.hidden=connect.hidden=false;
    input.value=output.value="";connect.disabled=false;
    note.textContent=msg;
    if(msg&&!panel.open){
      if(mode==="intro")el("online-note").textContent=msg;
      else reward={name:msg,at:time};
    }
  }
  function open(){
    if(mode!=="intro"||session)return;
    stop();el("online-note").textContent="";
    panel.showModal();
  }
  panel.querySelector(".coop-close").onclick=()=>panel.close();
  panel.onclose=()=>{if(!session?.ready)stop()};
  el("coop-reset").onclick=()=>stop();
  leave.onclick=()=>stop();
  window.addEventListener("pagehide",()=>stop());
  el("coop-copy").onclick=async()=>{
    output.select();
    try{await navigator.clipboard.writeText(output.value);note.textContent="Đã sao chép. Gửi mã này cho bạn của bạn."}
    catch{note.textContent="Nhấn Ctrl+C để sao chép mã đã chọn."}
  };
  function send(s){
    if(s.channel?.readyState==="open"&&s.channel.bufferedAmount<1024)s.channel.send(String(s.bits));
  }
  const keys={KeyA:1,KeyD:2,KeyW:4,KeyS:8,ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,Space:16,KeyQ:32};
  function control(e){
    if(!guest()||!keys[e.code])return;
    e.preventDefault();
    if(e.repeat)return;
    const s=session;
    if(e.type==="keydown")s.bits|=keys[e.code];else s.bits&=~keys[e.code];
    send(s);
  }
  window.addEventListener("keydown",control);
  window.addEventListener("keyup",control);
  window.addEventListener("blur",()=>{if(guest()){session.bits=0;send(session)}});
  function bind(s,ch){
    if(session!==s||s.channel||ch.label!=="dom"){ch.close();return}
    s.channel=ch;
    ch.onmessage=({data})=>{
      if(session!==s||!s.host||typeof data!=="string"||!/^\d{1,2}$/.test(data)||Number(data)>63)return;
      s.edges|=Number(data)&~s.bits&48;
      s.bits=Number(data);s.last=performance.now();
    };
    ch.onclose=()=>{if(session===s)stop("Bạn đồng hành đã rời nhóm.")};
    ch.onopen=()=>{
      if(session!==s)return;
      clearTimeout(s.timeout);s.ready=true;panel.close();leave.hidden=false;
      if(s.host){begin();return}
      view.hidden=false;
      video.play().catch(()=>{});
      s.timer=setInterval(()=>send(s),100);
    };
  }
  async function publish(s){
    if(s.pc.iceGatheringState!=="complete")await new Promise(resolve=>{
      function done(){s.pc.removeEventListener("icegatheringstatechange",check);clearTimeout(timer);resolve()}
      function check(){if(s.pc.iceGatheringState==="complete")done()}
      const timer=setTimeout(done,6000);
      s.pc.addEventListener("icegatheringstatechange",check);
    });
    if(session!==s)return;
    output.value="HDD1-"+btoa(JSON.stringify(s.pc.localDescription));
    source.hidden=false;source.firstElementChild.textContent=s.host?"1 · Gửi mã mời cho bạn":"2 · Gửi mã phản hồi cho chủ phòng";
    if(s.host)dest.hidden=connect.hidden=false;
    note.textContent=s.host?"Đợi bạn gửi lại mã phản hồi.":"Chờ chủ phòng xác nhận mã…";
  }
  function timeout(s){
    s.timeout=setTimeout(()=>{if(session===s&&!s.ready)stop("Chưa kết nối được. Hãy tạo mã mới hoặc thử trên cùng mạng.")},30000);
  }
  async function create(isHost){
    const servers=network.querySelector("input").checked?
      (window.HDD_ICE_SERVERS||[{urls:"stun:stun.l.google.com:19302"}]):[];
    let pc;
    try{pc=new RTCPeerConnection({iceServers:servers})}catch{note.textContent="Trình duyệt chưa hỗ trợ kết nối WebRTC.";return}
    const s=session={pc,host:isHost,ready:false,bits:0,edges:0,last:0,frame:0};
    roles.hidden=network.hidden=true;form.hidden=false;
    dest.hidden=connect.hidden=isHost;
    dest.firstElementChild.textContent=isHost?"2 · Dán mã phản hồi":"1 · Dán mã mời của chủ phòng";
    connect.textContent=isHost?"Bắt đầu kết nối":"Tạo mã phản hồi";
    note.textContent=isHost?"Đang tạo mã mời…":"";
    pc.onconnectionstatechange=()=>{
      if(session!==s)return;
      clearTimeout(s.lost);
      if(pc.connectionState==="failed")stop("Kết nối thất bại. Hãy thử lại trên cùng mạng.");
      else if(pc.connectionState==="disconnected")s.lost=setTimeout(()=>{if(session===s)stop("Mất kết nối.")},8000);
    };
    if(!isHost){
      pc.ontrack=e=>{if(session===s&&e.track.kind==="video")video.srcObject=new MediaStream([e.track])};
      pc.ondatachannel=e=>bind(s,e.channel);
      input.focus();return;
    }
    try{
      const cv=document.createElement("canvas");
      cv.width=1024;cv.height=576;s.ctx=cv.getContext("2d",{alpha:false});
      s.stream=cv.captureStream(24);
      const track=s.stream.getVideoTracks()[0];
      track.contentHint="detail";
      const {sender}=pc.addTransceiver(track,{direction:"sendonly"});
      const params=sender.getParameters();
      params.degradationPreference="maintain-resolution";
      await sender.setParameters(params).catch(()=>{});
      if(session!==s)return;
      bind(s,pc.createDataChannel("dom"));
      await pc.setLocalDescription(await pc.createOffer());
      await publish(s);
    }catch{if(session===s)stop("Không tạo được mã mời. Hãy dùng Chrome hoặc Edge mới.")}
  }
  el("coop-host").onclick=()=>create(true);
  el("coop-join").onclick=()=>create(false);
  connect.onclick=async()=>{
    const s=session;
    if(!s||connect.disabled)return;
    let desc;
    try{
      const raw=input.value.trim();
      if(!raw.startsWith("HDD1-")||raw.length>48000)throw Error();
      desc=JSON.parse(atob(raw.slice(5)));
      if(desc.type!==(s.host?"answer":"offer")||typeof desc.sdp!=="string"||
          !desc.sdp.includes("m=video ")||!desc.sdp.includes("m=application ")||desc.sdp.includes("m=audio "))throw Error();
    }catch{note.textContent="Mã chưa đúng. Hãy dán đầy đủ mã của người kia.";return}
    connect.disabled=true;note.textContent="Đang kết nối…";
    try{
      await s.pc.setRemoteDescription(desc);
      if(session!==s)return;
      if(s.host)timeout(s);
      else{
        dest.hidden=connect.hidden=true;
        await s.pc.setLocalDescription(await s.pc.createAnswer());
        await publish(s);
      }
    }catch{if(session===s)stop("Mã không khớp. Hãy tạo phòng mới.")}
  };
  function tick(dt){
    if(!host())return;
    const s=session;
    if(performance.now()-s.last>500)s.bits=s.edges=0;
    companion.tick(dt,s.bits|s.edges);s.edges=0;
  }
  function draw(ctx,project){if(host())companion.draw(ctx,project)}
  // Ghép hai canvas ngay sau khi WebGL vẽ xong. Không chụp màn hình, DOM hoặc âm thanh.
  function capture(gl){
    if(!host())return;
    const s=session,now=performance.now();
    if(now-s.frame<1000/24||!canvas.width||!canvas.height)return;
    s.frame=now;
    const c=s.ctx,w=c.canvas.width,h=c.canvas.height,k=Math.min(w/canvas.width,h/canvas.height);
    const dw=canvas.width*k,dh=canvas.height*k,x=(w-dw)/2,y=(h-dh)/2;
    c.fillStyle="#070e21";c.fillRect(0,0,w,h);
    if(gl)c.drawImage(gl,x,y,dw,dh);
    c.drawImage(canvas,x,y,dw,dh);
    const status=mode==="play"?(room?stageName()+"  ·  Máu "+p.hp+"/"+C.hearts+"  ·  Giáp "+p.armor+"/"+p.maxArmor:"Chờ chủ phòng vào hầm"):
      mode==="slide"?"Đang chuyển phòng":mode==="pause"?"Tạm dừng":mode==="win"?"Chiến thắng!":mode==="lose"?"Kết thúc lượt chơi":"Chờ chủ phòng";
    c.font="bold 16px Segoe UI, sans-serif";c.fillStyle="#07152dda";c.fillRect(12,12,c.measureText(status).width+26,34);
    c.fillStyle="#caffef";c.fillText(status,25,35);
  }
  return {open,stop,guest,busy:()=>panel.open||guest(),tick,draw,capture};
})();
