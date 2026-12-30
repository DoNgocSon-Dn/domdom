// Thế giới 3D dùng cùng lưới và cửa với mô phỏng trong floor.js.
// Canvas 2D cũ trở thành lớp HUD trong suốt nằm trên; tín hiệu đòn vẽ lên một lớp phủ sát mặt đất.
"use strict";
window.view3d=false;
(function(){
if(!window.THREE||!window.PIX)return;
const T=THREE,W=C.width,H=C.height,V=C.view3d,S=3;
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"})}catch{return}
window.view3d=true;
bossIntro.setStage(createBossStage(T,buildModel));
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const maxAniso=renderer.capabilities.getMaxAnisotropy?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1;
const gl=renderer.domElement;
gl.style.cssText="position:absolute;left:0;top:0;display:block";
canvas.parentNode.insertBefore(gl,canvas);
canvas.style.position="relative";
const vignette=document.createElement("div");
vignette.style.cssText="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,transparent 62%,rgba(12,14,30,.25) 100%)";
canvas.parentNode.insertBefore(vignette,canvas);
let hudW=W,hudH=H,hudDpr=1;
// HD-2D 32° FOV with crisp retro pixel grid (480x320 base) so voxels and pixel art share one unified texel density.
const HD_FOV=32,CAM_DIST_SCALE=Math.tan(V.fov*Math.PI/360)/Math.tan(HD_FOV*Math.PI/360);
const CAM_H=V.camHeight*CAM_DIST_SCALE,CAM_B=V.camBack*CAM_DIST_SCALE;
const profiles={
  "Thấp":      {scale:.6, shadow:512, radius:1, dust:.16, lights:0, trail:.15, bloom:false},
  "Trung bình":{scale:.82,shadow:1024,radius:1.5,dust:.5,lights:2,trail:.4,bloom:false},
  "Cao":       {scale:1,shadow:2048,radius:2,dust:1,lights:4,trail:.65,bloom:false},
  "Ultra":     {scale:1.35,shadow:4096,radius:3,dust:1.6,lights:6,trail:1,bloom:true}
};
let quality=profiles["Cao"],bloomPass=null;
function applyQuality(name){
  quality=profiles[name]||profiles["Cao"];
  const size=Math.min(quality.shadow,renderer.capabilities.maxTextureSize);
  if(sun.shadow.mapSize.x!==size){
    sun.shadow.map?.dispose();
    sun.shadow.map=null;
    sun.shadow.mapSize.set(size,size);
  }
  sun.shadow.radius=quality.radius;
  flyLights.forEach((l,i)=>{l.visible=i<quality.lights});
  if(!quality.bloom&&bloomPass){bloomPass.dispose();bloomPass=null}
}

// Ultra only. Copy the finished scene before HUD composition. Filter bright pixels
// at quarter resolution so the pixel art stays sharp under the diffuse light.
function createBloom(){
  const source=new T.FramebufferTexture(gl.width,gl.height);
  source.minFilter=source.magFilter=T.LinearFilter;
  const w=Math.max(1,gl.width>>2),h=Math.max(1,gl.height>>2);
  const glow=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
  const blur=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
  const view=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),null);
  quad.frustumCulled=false;
  function pass(tex,shader){
    return new T.ShaderMaterial({
      depthTest:false,depthWrite:false,toneMapped:false,
      uniforms:{src:{value:source},lightMap:{value:tex},stepUV:{value:new T.Vector2(1/w,1/h)}},
      vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`varying vec2 v;uniform sampler2D src,lightMap;uniform vec2 stepUV;
        vec3 bright(vec2 p){
          vec3 c=texture2D(src,p).rgb;
          float peak=max(max(c.r,c.g),c.b);
          return c*c*smoothstep(.83,1.,peak)*smoothstep(.36,.82,dot(c,vec3(.3,.55,.15)));
        }
        vec3 soften(vec2 d){
          vec3 a=texture2D(lightMap,v).rgb*.227;
          a+=(texture2D(lightMap,v+d*1.385).rgb+texture2D(lightMap,v-d*1.385).rgb)*.316;
          a+=(texture2D(lightMap,v+d*3.231).rgb+texture2D(lightMap,v-d*3.231).rgb)*.0705;
          return a;
        }
        void main(){${shader}}`
    });
  }
  const extract=pass(null,`vec2 d=stepUV*.25;
    gl_FragColor=vec4(.25*(bright(v+d)+bright(v-d)+bright(v+vec2(d.x,-d.y))+bright(v+vec2(-d.x,d.y))),1.);`);
  const horizontal=pass(glow.texture,'gl_FragColor=vec4(soften(vec2(stepUV.x*1.8,0.)),1.);');
  const vertical=pass(blur.texture,'gl_FragColor=vec4(soften(vec2(0.,stepUV.y*1.8)),1.);');
  const combine=pass(glow.texture,`vec3 c=texture2D(src,v).rgb;
    vec3 halo=texture2D(lightMap,v).rgb;
    c+=.55*halo*(1.-c);
    gl_FragColor=vec4(c,1.);`);
  function draw(target,material){
    quad.material=material;
    renderer.setRenderTarget(target);
    renderer.render(quad,view);
  }
  return {width:gl.width,height:gl.height,render(){
    renderer.copyFramebufferToTexture(source);
    draw(glow,extract);draw(blur,horizontal);draw(glow,vertical);draw(null,combine);
  },dispose(){
    for(const resource of [source,glow,blur,quad.geometry,extract,horizontal,vertical,combine])resource.dispose();
  }};
}
function resize(){
  const box=gl.parentNode,cw=box.clientWidth||W,ch=box.clientHeight||H,a=cw/ch;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  renderer.setPixelRatio(Math.min(2.5,dpr*quality.scale));
  renderer.setSize(cw,ch,false);gl.style.width=cw+"px";gl.style.height=ch+"px";
  hudW=cw;hudH=ch;hudDpr=dpr;
  canvas.width=Math.round(cw*hudDpr);canvas.height=Math.round(ch*hudDpr);
  camera.aspect=a;
  camera.fov=a<W/H?2*Math.atan(Math.tan(HD_FOV*Math.PI/360)*W/H/a)*180/Math.PI:HD_FOV;
  camera.updateProjectionMatrix();setZoom(viewZoom());
}
// Lăn chuột hoặc phím +/- để zoom ra vào.
let zoom=.72,dungeonZoom=1.1,camX=0,camZ=0,lastMana=0;
function viewZoom(){return room?dungeonZoom:zoom}
// Xa nhất: không lộ phòng bên cạnh hoặc khoảng trống ngoài bản đồ.
const maxZoom=()=>{
  const slope=Math.tan(camera.fov*Math.PI/360),distance=Math.hypot(CAM_H,CAM_B);
  const farDepth=CAM_H-CAM_B*slope;
  if(farDepth<=0)return .6;
  const farZ=distance*distance*slope/farDepth,farX=distance*CAM_H*slope*camera.aspect/farDepth;
  return clamp(Math.min((W/2+GAP-110)/farX,(H/2+GAPZ-90)/farZ),.6,1.25);
};
function setZoom(z){
  if(room)dungeonZoom=clamp(z,.58,maxZoom());else zoom=clamp(z,.58,maxZoom());
}
window.applyViewPrefs=key=>{
  const cfg=window.hddPrefs;
  renderer.shadowMap.enabled=cfg.shadow;
  if(!key||key==="quality")applyQuality(cfg.quality);
  renderer.toneMappingExposure=cfg.light/100;
  if(!key||key==="hall")zoom=cfg.hall/100;
  if(!key||key==="cave")dungeonZoom=cfg.cave/100;
  if((key==="quality"||key===undefined)&&window.view3dDungeon)resize();
};

addEventListener("wheel",e=>{
  if(mode==="play")setZoom(viewZoom()*Math.exp(e.deltaY*.0012*(window.hddPrefs?.sensitivity??100)/100));
},{passive:true});
addEventListener("keydown",e=>{if(mode!=="play")return;if(e.code==="Equal"||e.code==="NumpadAdd")setZoom(viewZoom()/1.15);if(e.code==="Minus"||e.code==="NumpadSubtract")setZoom(viewZoom()*1.15)});
addEventListener("resize",resize);

const img={};
let ready=false;
if(window.createHubAssets){
  const ha=window.createHubAssets();
  img.hall_stone_new=ha.hall_stone;
  img.forge_floor_new=ha.forge_floor;
  img.forge_rune_new=ha.forge_rune;
  img.forge_glass_new=ha.forge_glass;
  img.forge_brick_new=ha.forge_brick;
  img.lib_rug_rune=ha.lib_rug_rune;
  img.lib_rug_crown=ha.lib_rug_crown;
  img.gate_floor_new=ha.gate_floor;
  img.portal_vortex_new=ha.portal_vortex;
  img.ritual_floor_new=ha.ritual_floor;
  img.moon_window_new=ha.moon_window;
  img.hall_carpet_new=ha.hall_carpet;
  img.hall_mosaic_new=ha.hall_mosaic;
  img.hall_banner_new=ha.hall_banner;
  img.hall_glass_new=ha.hall_glass;
  img.hall_throne_new=ha.hall_throne;
}
const hubImages = {
  ...PIX,
  libraryWood: "assets/pixel/library/wood.png",
  libraryRug: "assets/pixel/library/rug.png",
  libraryShelf: "assets/pixel/library/shelf.png",
  libraryShelfTop: "assets/pixel/library/shelf-top.png",
  libraryWindow: "assets/pixel/library/window.png",
  libraryFolio: "assets/pixel/library/folio.png"
};
Promise.all(Object.entries(hubImages).map(([n,src])=>new Promise(done=>{
  const i=new Image();i.onload=()=>{img[n]=i;done()};i.onerror=done;i.src=src;
}))).then(build);

function texOf(src,rx=1,ry=1,surface=false){
  const t=src instanceof HTMLCanvasElement?new T.CanvasTexture(src):new T.Texture(src);
  t.needsUpdate=true;t.colorSpace=T.SRGBColorSpace;
  t.magFilter=T.NearestFilter;
  if(surface){
    t.minFilter=T.LinearMipmapLinearFilter;
    t.generateMipmaps=true;
    t.anisotropy=maxAniso;
  }else{
    t.minFilter=T.NearestFilter;
    t.generateMipmaps=false;
  }
  if(rx!==1||ry!==1){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}
  return t;
}
const spriteTex={};
const tx=n=>spriteTex[n]||(spriteTex[n]=texOf(img[n]));
function sheet(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return [c,c.getContext("2d")]}

// ---------- Cảnh, camera, ánh sáng ----------
const scene=new T.Scene();
window.debug3d={scene,get camera(){return camera},get renderer(){return renderer},get zoom(){return viewZoom()},setZoom,get foes(){return foes},get hero(){return hero}};
scene.fog=new T.FogExp2("#000000",.00028);
const camera=new T.PerspectiveCamera(HD_FOV,W/H,20,9000);
const hemi=new T.HemisphereLight();
const sun=new T.DirectionalLight();
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00012;sun.shadow.normalBias=.65;
sun.shadow.radius=2;
// A fixed north reference prevents the shadow grid spinning at solar noon.
sun.shadow.camera.up.set(0,0,-1);
scene.add(hemi,sun,sun.target);
const lantern=new T.PointLight(V.lantern.color,0,0,0);
scene.add(lantern);

const sunDirection=new T.Vector3(-580,520,-240).normalize();
const shadowRight=new T.Vector3(),shadowUp=new T.Vector3(),shadowCorner=new T.Vector3();
function fitShadow(pitch,slope,north){
  // Clip the view frustum to the terrain and visible scenery height range.
  // A finite north edge keeps the fit bounded when a portrait viewport sees the horizon.
  const low=-40,high=360,padding=32;
  const rise=Math.sin(pitch),run=Math.cos(pitch),y=camera.position.y;
  const near=camera.near,far=Math.max(near,(camera.position.z-north)*run+(y-low)*rise);
  const depths=[near,far];
  for(const height of [low,high])for(const edge of [-slope,slope]){
    const depth=(y-height)/(rise-edge*run);
    if(depth>near&&depth<far)depths.push(depth);
  }
  camera.updateMatrixWorld();
  shadowRight.crossVectors(sun.shadow.camera.up,sunDirection).normalize();
  shadowUp.crossVectors(sunDirection,shadowRight);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const depth of depths){
    const bottom=Math.max(-slope*depth,(low-y+depth*rise)/run);
    const top=Math.min(slope*depth,(high-y+depth*rise)/run);
    if(bottom>top+1e-6)continue;
    const side=slope*depth*camera.aspect;
    for(const x of [-side,side])for(const v of [bottom,top]){
      shadowCorner.set(x,v,-depth).applyMatrix4(camera.matrixWorld);
      const sx=shadowCorner.dot(shadowRight),sy=shadowCorner.dot(shadowUp),sz=shadowCorner.dot(sunDirection);
      minX=Math.min(minX,sx);maxX=Math.max(maxX,sx);
      minY=Math.min(minY,sy);maxY=Math.max(maxY,sy);
      minZ=Math.min(minZ,sz);maxZ=Math.max(maxZ,sz);
    }
  }
  // Round the extent outward, then move by whole shadow texels in light space.
  const shadowCamera=sun.shadow.camera;
  const needW=(maxX-minX)/2+padding,needH=(maxY-minY)/2+padding;
  const fitExtent=(need,current)=>need<=current&&need>current-96?current:Math.ceil(need/64)*64;
  const halfW=fitExtent(needW,shadowCamera.right);
  const halfH=fitExtent(needH,shadowCamera.top);
  const texelX=2*halfW/sun.shadow.mapSize.x,texelY=2*halfH/sun.shadow.mapSize.y;
  const centerX=Math.round((minX+maxX)/(2*texelX))*texelX;
  const centerY=Math.round((minY+maxY)/(2*texelY))*texelY;
  // Off-screen casters can share the same light-space footprint as visible receivers.
  const lightDepth=Math.ceil((maxZ+850)/64)*64;
  sun.position.copy(shadowRight).multiplyScalar(centerX).addScaledVector(shadowUp,centerY).addScaledVector(sunDirection,lightDepth);
  sun.target.position.copy(sun.position).addScaledVector(sunDirection,-1);
  const farShadow=Math.ceil((lightDepth-minZ+padding)/64)*64;
  if(shadowCamera.right!==halfW||shadowCamera.top!==halfH||shadowCamera.far!==farShadow){
    Object.assign(shadowCamera,{left:-halfW,right:halfW,bottom:-halfH,top:halfH,near:1,far:farShadow});
    shadowCamera.updateProjectionMatrix();
  }
}

// ---------- Hệ thống làm mờ vật che khuất giữa camera và người chơi (Occlusion Fade) ----------
const occluders=[];
const occRay=new T.Ray(),occBox=new T.Box3(),occHit=new T.Vector3(),occStart=new T.Vector3(),occEnd=new T.Vector3(),occDir=new T.Vector3();
function registerOccluder(target,minOpacity=.22,pad=24){
  const meshes=[],mats=[],cloned=new Map();
  const collect=o=>{
    if(o.isMesh&&o.material){
      // Tách vật liệu riêng cho mỗi nhóm vật che khuất để khi làm mờ không ảnh hưởng vật khác.
      const wrap=m=>{
        if(cloned.has(m))return cloned.get(m);
        const c=m.clone();
        c.userData._occOrigTrans=c.transparent;
        c.userData._occOrigDepth=c.depthWrite;
        cloned.set(m,c);mats.push(c);return c;
      };
      o.material=Array.isArray(o.material)?o.material.map(wrap):wrap(o.material);
      meshes.push(o);
    }
  };
  if(Array.isArray(target))target.forEach(t=>t.traverse(collect));
  else target.traverse(collect);
  if(!meshes.length)return null;
  const entry={target,meshes,mats,minOpacity,pad,opacity:1,box:new T.Box3()};
  occluders.push(entry);
  return entry;
}
function updateOcclusion(dt,px,py,pz){
  if(!occluders.length)return;
  occStart.copy(camera.position);
  const heights=[8,28,54];
  const rate=1-Math.exp(-dt*11);
  for(const o of occluders){
    o.box.makeEmpty();
    for(const m of o.meshes){
      if(!m.visible)continue;
      occBox.setFromObject(m);
      o.box.union(occBox);
    }
    let blocked=false;
    if(!o.box.isEmpty()){
      o.box.min.x-=o.pad;o.box.max.x+=o.pad;
      o.box.min.z-=o.pad*.5;o.box.max.z+=o.pad*.5;
      for(let k=0;k<heights.length;k++){
        occEnd.set(px,py+heights[k],pz);
        occDir.subVectors(occEnd,occStart);
        const segLen=occDir.length();
        if(segLen<1)continue;
        occDir.divideScalar(segLen);
        occRay.set(occStart,occDir);
        if(occRay.intersectBox(o.box,occHit)){
          const d=occHit.distanceTo(occStart);
          if(d>10&&d<segLen-6){blocked=true;break}
        }
      }
    }
    const want=blocked?o.minOpacity:1;
    o.opacity+=(want-o.opacity)*rate;
    if(Math.abs(o.opacity-1)<.012&&!blocked)o.opacity=1;
    const faded=o.opacity<.99;
    for(const m of o.mats){
      const nextTrans=faded?true:m.userData._occOrigTrans;
      if(m.transparent!==nextTrans){m.transparent=nextTrans;m.needsUpdate=true}
      m.opacity=o.opacity;
      m.depthWrite=faded?false:m.userData._occOrigDepth;
    }
  }
}
window.HD2D={registerOccluder,occluders,texOf,sheet,glowTex:null,glowSprite:null,contactTex:null};
// Số đèn cố định để Three.js không phải biên dịch lại shader khi số đóm đổi.
const flyLights=[],ffBodies=[];
for(let i=0;i<6;i++){const l=new T.PointLight(V.flyLight.color,0,V.flyLight.distance,0);flyLights.push(l);scene.add(l)}
if(window.hddPrefs)window.applyViewPrefs(null);

// ---------- Vật dựng chung ----------
const billboards=new Set();
function boxMats(name,w,h,d,tint="#ffffff"){
  const side=(a,b)=>new T.MeshLambertMaterial({map:texOf(img[name],a/48,b/48),color:tint});
  const top=side(w,d),sx=side(d,h),sz=side(w,h);
  return [sx,sx,top,top,sz,sz];
}
function box(group,x0,z0,x1,z1,y0,y1,name,tint){
  const w=x1-x0,h=y1-y0,d=z1-z0;
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),boxMats(name,w,h,d,tint));
  m.position.set(x0+w/2,y0+h/2,z0+d/2);m.castShadow=m.receiveShadow=true;group.add(m);return m;
}
// ---------- Voxel pixel: dựng khối 3D từ ảnh pixel (mỗi điểm ảnh = một khối nhỏ) ----------
const pixCache={},voxGeoCache={};
function pixelsOf(name){
  if(pixCache[name]!==undefined)return pixCache[name];
  const i=img[name];if(!i)return pixCache[name]=null;
  const [c,x]=sheet(i.width,i.height);x.drawImage(i,0,0);
  return pixCache[name]={w:i.width,h:i.height,d:x.getImageData(0,0,i.width,i.height).data};
}
const solidPx=(P,x,y)=>x>=0&&y>=0&&x<P.w&&y<P.h&&P.d[(y*P.w+x)*4+3]>127;
// Ghép các mặt lộ ra của lưới khối thành một hình; màu mỗi mặt lấy từ hàm color(x,y,z,mặt), bóng nướng sẵn theo hướng mặt.
// Camera nghiêng ~54°: mặt đứng hiện ngắn lại, kéo cao khối cho đúng tỉ lệ tranh 3/4.
const VOX_TALL=1.35;
// Màu mặt trên: lấy điểm ảnh bên trong (bỏ hàng viền đen ở mép trên).
const topColor=(P,x,y)=>solidPx(P,x,y+2)?pxColor(P,x,y+2):solidPx(P,x,y+1)?pxColor(P,x,y+1):pxColor(P,x,y);
function voxelMesh(W,H,D,filledImg,colorImg,s){
  // Gộp tham lam: các mặt cùng hướng, cùng lớp, cùng màu nằm liền nhau thành một hình chữ nhật.
  const dims=[W,H,D],fill=(x,y,z)=>filledImg(x,H-1-y,z),names=[["px","nx"],["py","ny"],["pz","nz"]];
  const shade={px:.8,nx:.8,py:1.1,ny:.55,pz:1,nz:.85},pos=[],col=[],nor=[];
  for(let d=0;d<3;d++){const u=(d+1)%3,v=(d+2)%3,nu=dims[u],nv=dims[v],mask=new Int32Array(nu*nv);
    for(const sg of [1,-1]){const fn=names[d][sg>0?0:1],sh=shade[fn],n=[0,0,0];n[d]=sg;
      for(let sl=0;sl<dims[d];sl++){
        const p=[0,0,0];p[d]=sl;
        for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){p[u]=i;p[v]=j;let key=-1;
          if(fill(p[0],p[1],p[2])&&!fill(p[0]+n[0],p[1]+n[1],p[2]+n[2])){const c=colorImg(p[0],H-1-p[1],p[2],fn);if(c)key=Math.round(c[0]*255)<<16|Math.round(c[1]*255)<<8|Math.round(c[2]*255)}
          mask[i+j*nu]=key}
        for(let j=0;j<nv;j++)for(let i=0;i<nu;){const k=mask[i+j*nu];if(k<0){i++;continue}
          let w=1;while(i+w<nu&&mask[i+w+j*nu]===k)w++;
          let h=1;grow:for(;j+h<nv;h++)for(let t=0;t<w;t++)if(mask[i+t+(j+h)*nu]!==k)break grow;
          for(let a=0;a<h;a++)for(let t=0;t<w;t++)mask[i+t+(j+a)*nu]=-1;
          const c0=[0,0,0];c0[d]=sl+(sg>0?1:0);c0[u]=i;c0[v]=j;
          const c1=[...c0];c1[u]+=w;const c2=[...c1];c2[v]+=h;const c3=[...c0];c3[v]+=h;
          const r=(k>>16&255)/255*sh,g=(k>>8&255)/255*sh,b=(k&255)/255*sh;
          for(const c of sg>0?[c0,c1,c2,c0,c2,c3]:[c0,c2,c1,c0,c3,c2]){pos.push((c[0]-W/2)*s,c[1]*s*VOX_TALL,(c[2]-D/2)*s);col.push(r,g,b);nor.push(n[0],n[1],n[2])}
          i+=w}
      }}}
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));
  g.computeBoundingSphere();return g;
}
const pxColor=(P,x,y)=>{const o=(y*P.w+x)*4;return [P.d[o]/255,P.d[o+1]/255,P.d[o+2]/255]};
// Nhân vật: đắp phồng ảnh mặt trước, mặt sau tô bằng ảnh sau lưng (lật ngang); dày tối đa maxD khối.
function figureGeo(front,back,s,maxD=11){
  const key=front+back+s;if(voxGeoCache[key])return voxGeoCache[key];
  const F=pixelsOf(front),B=pixelsOf(back)||F,W=F.w,H=F.h,edge=edgeMap(F),D=maxD,half=(D-1)/2;
  const filled=(x,y,z)=>x>=0&&y>=0&&x<W&&y<H&&z>=0&&z<D&&Math.abs(z-half)<=Math.min(half,edge[y*W+x]*1.6-.6);
  const back2=(x,y)=>solidPx(B,W-1-x,y)?pxColor(B,W-1-x,y):pxColor(F,x,y);
  const vg=voxelMesh(W,H,D,filled,(x,y,z,k)=>k==="ny"?null:k==="nz"?back2(x,y):k==="py"?topColor(F,x,y):(k==="px"||k==="nx")&&z<half?back2(x,y):pxColor(F,x,y),s);
  vg.userData.n=front;return voxGeoCache[key]=vg;
}
// Khoảng cách tới mép bóng (tính 2 lượt), dùng để đắp phồng.
function edgeMap(P){
  const W=P.w,H=P.h,edge=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)edge[y*W+x]=solidPx(P,x,y)?1e3:0;
  for(let pass=0;pass<2;pass++)for(let i0=0;i0<W*H;i0++){const i=pass?W*H-1-i0:i0,x=i%W,y=(i-x)/W,d=pass?1:-1;if(!edge[i])continue;
    const a=x+d>=0&&x+d<W?edge[i+d]:0,b=y+d>=0&&y+d<H?edge[i+d*W]:0;edge[i]=Math.min(edge[i],a+1,b+1)}
  return edge;
}
// Đồ vật: chỉ có ảnh mặt trước, đắp phồng (dày ở giữa, mỏng ở mép) rồi tô màu mặt trước cho mọi mặt.
function propGeo(name,s){
  const key=name+s;if(voxGeoCache[key])return voxGeoCache[key];
  const P=pixelsOf(name),W=P.w,H=P.h,edge=edgeMap(P);
  const D=Math.max(3,Math.round(Math.min(W,H)*.45))|1,half=(D-1)/2;
  const filled=(x,y,z)=>x>=0&&y>=0&&x<W&&y<H&&z>=0&&z<D&&Math.abs(z-half)<=Math.min(half,edge[y*W+x]*1.3-.5);
  // Đồ vật đứng yên, camera luôn nhìn từ phía nam xuống: bỏ mặt sau và mặt đáy.
  const vg=voxelMesh(W,H,D,filled,(x,y,z,k)=>k==="nz"||k==="ny"?null:k==="py"?topColor(P,x,y):pxColor(P,x,y),s);vg.userData.n=name;return voxGeoCache[key]=vg;
}
const voxBasic=new T.MeshBasicMaterial({vertexColors:true}),voxLit=new T.MeshLambertMaterial({vertexColors:true});
function voxelProp(name,scale=2,lit=true){
  if(!pixelsOf(name))return new T.Group();
  const mat=lit?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshBasicMaterial({vertexColors:true});
  const m=new T.Mesh(propGeo(name,scale),mat);m.castShadow=true;m.receiveShadow=true;
  const g=new T.Group();g.add(m);g.vox=m;return g;
}
function billboard(name,scale=V.sprite,glow){
  const i=img[name],w=i.width*scale,h=i.height*scale;
  // Khối voxel nhận sáng như mặt đất bên cạnh (thay tấm ảnh phẳng quay theo camera).
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  if(glow){mat.emissive=new T.Color(glow);mat.emissiveIntensity=.25}
  const m=new T.Mesh(propGeo(name,scale),mat);m.castShadow=true;
  if(glow){const halo=glowSprite(glow,w*2);halo.material.opacity=.26;halo.position.y=h*.5;m.add(halo)}
  return m;
}
function ground(group,c,w,h,x=0,z=0){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:texOf(c,1,1,true),alphaTest:.5}));
  m.rotation.x=-Math.PI/2;m.position.set(x+w/2,0,z+h/2);m.receiveShadow=true;group.add(m);return m;
}
const glowTex=(()=>{const [c,x]=sheet(64,64);const r=x.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,"#fff");r.addColorStop(.25,"rgba(255,255,255,.8)");r.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=r;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const contactTex=(()=>{const [c,x]=sheet(64,64);const r=x.createRadialGradient(32,32,2,32,32,30);
  r.addColorStop(0,"rgba(8,10,16,.58)");r.addColorStop(.55,"rgba(8,10,16,.28)");r.addColorStop(1,"rgba(8,10,16,0)");
  x.fillStyle=r;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
function glowSprite(color,size){
  const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  s.scale.set(size,size,1);return s;
}
// Vệt sáng nằm trên đất để không phủ trắng nhân vật và tín hiệu báo đòn.
function floorAura(group,x,z,y,color,size,alpha){
  const mat=new T.MeshBasicMaterial({color,map:glowTex,blending:T.AdditiveBlending,transparent:true,opacity:alpha,depthWrite:false});
  const m=new T.Mesh(new T.PlaneGeometry(1,1),mat);
  m.rotation.x=-Math.PI/2;m.scale.set(size,size,1);m.position.set(x,y,z);group.add(m);
  return m;
}
const heroAura=floorAura(scene,0,0,0,"#ffcd80",1,0);
const keeperHalo=glowSprite("#ffbe4b",23);
keeperHalo.renderOrder=12;keeperHalo.visible=false;scene.add(keeperHalo);
const flashTint=new T.Color("#ffb348");
window.HD2D.glowTex=glowTex;window.HD2D.glowSprite=glowSprite;window.HD2D.contactTex=contactTex;

// ---------- Chất liệu tự sinh: nhiễu mềm + tô chấm (dither) thay cho ô lát lặp ----------
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function vnoise(x,y,seed,P){
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  const h=(a,b)=>caveHash(seed,P?((a%P)+P)%P:a,P?((b%P)+P)%P:b);
  return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v;
}
function fbm(x,y,seed,P=0,oct=4){let s=0,a=.5,f=1,n=0;for(let i=0;i<oct;i++){s+=a*vnoise(x*f,y*f,seed+i*7,P*f);n+=a;a*=.5;f*=2}return s/n}
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const RAMP={
  grass:["#16261a","#1d321f","#264027","#2f4e2d","#3b5e35","#4a6e3e"],
  moss:["#24413d","#30584a","#427152","#547f53"],
  dirt:["#423336","#533f36","#664f3c","#765c42","#856c50"],
  sand:["#3a3a36","#4a4942","#5b5a50","#6e6c60","#838072","#9a9686"],
  wet:["#25383e","#344f54","#45626a","#5e8080"],
  stone:["#1d2224","#262d2f","#30393a","#3b4645","#485553","#5a6764"],
  ice:["#3d5670","#4d6a86","#62819d","#7d9bb5","#9fbbd0","#c8dcea","#eaf4fa"],
  dust:["#392f42","#433a53","#57445a","#62515d","#735f64","#897071"],
  rockMoss:["#1a201c","#232b24","#2e382d","#3a4736","#4a5944"],
  rockIce:["#2c3a4c","#3a4b60","#4b5f77","#62788f","#8299ad"],
  rockLight:["#4a5258","#5c656b","#6f797e","#848e92","#9aa3a6","#b4bcbe"],
  rockDust:["#292232","#383044","#493854","#594a65","#765c7b"],
  autumn:["#2a170e","#3a2012","#4f2c16","#66391a","#7d4a20","#93602a"],
  snow:["#7f93ad","#93a7c0","#a9bcd2","#c0d0e2","#d8e4f0","#eef4fb"],
  wood:["#3a2414","#4d311b","#634024","#7a522f"],
  ...dungeonView.ramps};
for(const k in RAMP)RAMP[k]=RAMP[k].map(rgb);
function paint(w,h,fn){
  const [c,x]=sheet(w,h),d=x.createImageData(w,h);
  for(let y=0;y<h;y++)for(let q=0;q<w;q++){
    const out=fn(q,y);if(!out)continue;
    const [ramp,v]=out,R=RAMP[ramp];
    const k=clamp(Math.floor(v*(R.length-1)+(out[2]?.5:BAYER[(y&3)*4+(q&3)]/16)),0,R.length-1),i=(y*w+q)*4;
    d.data[i]=R[k][0];d.data[i+1]=R[k][1];d.data[i+2]=R[k][2];d.data[i+3]=255;
  }
  x.putImageData(d,0,0);return c;
}
// Đá 3D pixel: đắp bằng khối lập phương thành tảng tròn gồ ghề, mặt trên sáng hơn (dùng chung lưới theo cỡ và kiểu).
const rockVox={},rockVoxMat=new T.MeshLambertMaterial({vertexColors:true});
function voxRock(r,seed,color,cap){
  const v=Math.max(2,Math.min(4,r/7)),key=Math.round(r/2)+"|"+(seed%6)+"|"+color+(cap?"c":"");if(rockVox[key])return rockVox[key];
  const rx=r/v,ry=r*.72/v,R=Math.ceil(rx)+1,sd=seed%6;
  const on=(i,j,k)=>{if(j<-ry*.25)return false;const d=Math.hypot(i/rx,j/ry,k/rx);return d<1-.28*(fbm((i+j*.7)/2.6+sd*9,(k-j*.5)/2.6,77+sd)-.4)};
  const base=new T.Color(color).lerp(new T.Color("#ffffff"),.08),pos=[],nor=[],col=[],c=new T.Color();
  const F=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
           [[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
  for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(let k=-R;k<=R;k++){if(!on(i,j,k))continue;
    const shade=.72+.38*clamp((j+ry*.25)/(ry*1.25),0,1)+(caveHash(sd,i*31+k,j+40)-.5)*.14;
    for(const [n,q] of F){if(on(i+n[0],j+n[1],k+n[2]))continue;
      if(cap&&n[1]>0)c.set("#eef4fb").multiplyScalar(.9+shade*.1);else c.copy(base).multiplyScalar(shade*(n[1]>0?1.18:n[1]<0?.6:1));
      for(const t of [0,1,2,0,2,3]){const [a,b,e]=q[t];pos.push((i+a/2)*v,(j+ry*.25+b/2)*v,(k+e/2)*v);nor.push(...n);col.push(c.r,c.g,c.b)}}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  return rockVox[key]=g;
}
function boulder(group,x,z,r,color,seed,cap){
  const m=new T.Mesh(voxRock(r,seed,color,cap),rockVoxMat);
  m.position.set(x,heightAt(x,z),z);m.rotation.y=seed;m.castShadow=m.receiveShadow=true;group.add(m);return m;
}

function mergeGeos(list){
  const names=Object.keys(list[0].attributes),out=new T.BufferGeometry();
  for(const nm of names){
    const sz=list[0].attributes[nm].itemSize,total=list.reduce((a,g)=>a+g.attributes[nm].count,0),arr=new Float32Array(total*sz);
    let o=0;for(const g of list){const at=g.attributes[nm];for(let v=0;v<at.count;v++)for(let c=0;c<sz;c++)arr[o++]=at.getComponent(v,c)}
    out.setAttribute(nm,new T.BufferAttribute(arr,sz));
  }
  return out;
}
// ---------- Gió: ngọn lay mạnh, gốc đứng yên (chèn vào shader của vật liệu) ----------
const windU={uTime:{value:0},uPlayer:{value:new T.Vector3(-999,0,-999)},uFlies:{value:[0,1,2,3,4,5].map(()=>new T.Vector3(-999,0,-999))},uTrample:{value:null},uOrigin:{value:new T.Vector2()}};
// Bản đồ vết giẫm (1 ô = 4px thế giới, phủ phòng kể cả mép -40): vẽ mỗi khung, mờ dần, nên cỏ rạp và dựng lại mượt.
const trampleCv=document.createElement("canvas");trampleCv.width=260;trampleCv.height=180;
const trampleG=trampleCv.getContext("2d");const trampleTex=new T.CanvasTexture(trampleCv);trampleTex.flipY=false;windU.uTrample.value=trampleTex;
function stamp(x,z,r,a){const cx=(x+40)/4,cz=(z+40)/4,gr=trampleG.createRadialGradient(cx,cz,0,cx,cz,r/4);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(1,"rgba(255,255,255,0)");trampleG.fillStyle=gr;trampleG.fillRect(cx-r/4,cz-r/4,r/2,r/2)}
let trampleFade=0,trampleRoom=0;window.debug3d.trample=trampleG;
function wind(mat,amp,refH){
  mat.userData.shake={value:0};
  mat.customProgramCacheKey=()=>"wind"+amp+"_"+refH;
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,windU);
    sh.uniforms.uShake=mat.userData.shake;
    sh.vertexShader="uniform float uTime;\nuniform float uShake;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      float hh=clamp(position.y/${refH.toFixed(1)},0.,1.6);
      transformed.x+=sin(uTime*31.)*uShake*7.*hh*hh;
      float ph=modelMatrix[3].x*.021+modelMatrix[3].z*.017;
      transformed.x+=(sin(uTime*1.4+ph)+.45*sin(uTime*2.9+ph*2.3))*${amp.toFixed(1)}*hh*hh;`);
  };
}
// Tự sáng theo đúng màu của khối (không phủ xám như emissive thường) để mặt quay lưng với mặt trời không chìm.
function selfLit(mat,k){
  mat.emissive.setScalar(k);const prev=mat.onBeforeCompile,key=mat.customProgramCacheKey;
  mat.customProgramCacheKey=()=>key.call(mat)+"_lit";
  mat.onBeforeCompile=sh=>{prev(sh);sh.fragmentShader=sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>"+String.fromCharCode(10)+" totalEmissiveRadiance*=diffuseColor.rgb;")};
}
// ---------- Đồng cỏ cao: hàng nghìn ngọn cỏ vẽ một lần (instancing), lay theo gió, rẽ ra quanh người chơi ----------
const MEADOW={x:W/2,z:H/2,rx:W/2+40,rz:H/2+40};
let paths=[];
function roomTrails(n){
  const [sx,sz]=n?[W/2,H/2]:C.start;
  return Object.entries(directions).filter(([dir])=>doorTarget(n,dir)!==null).map(([,d])=>{
    const dx=W/2*(1+d[0])-sx,dz=H/2*(1+d[1])-sz;
    return [sx,sz,dx,dz,dx*dx+dz*dz];
  });
}
function pathDist(x,z){
  let min=Infinity;
  for(const [sx,sz,dx,dz,len] of paths){
    const t=clamp(((x-sx)*dx+(z-sz)*dz)/len,0,1);
    min=Math.min(min,Math.hypot(x-sx-t*dx,z-sz-t*dz));
  }
  return min;
}
// Đồng cỏ phủ gần hết phòng, chừa lối mòn và chân vách. Giá trị dương là trong đồng cỏ.
function inMeadow(x,z){const n=fbm(x/60,z/60,41);return Math.min((pathDist(x,z)-26-n*22)/60,(.8-groundRadius(x,z))*5,(W-70-x)/40)}
function buildMeadow(group,o={}){
  const tipC=o.tip||"#d8c27a",baseC=o.base||"#2c2a18",want=o.count||9000,inside=o.inside||((x,z)=>inMeadow(x,z)>=0),hgt=o.h||[22,20],hue=o.hue||[.11,.35,.38];
  const lv=[[0,1.7],[.3,1.4],[.62,.9],[.85,.45]],pos=[],col=[],idx=[],base=new T.Color(baseC),tip=new T.Color(tipC);
  lv.forEach(([y,w],i)=>{const c=base.clone().lerp(tip,y);pos.push(-w,y,0,w,y,0);col.push(c.r,c.g,c.b,c.r,c.g,c.b);if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)});
  pos.push(0,1,0);col.push(tip.r,tip.g,tip.b);const top=pos.length/3-1;idx.push(top-2,top-1,top);
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));geo.setAttribute("color",new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.customProgramCacheKey=()=>"meadow";
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,windU);
    // Ngọn cỏ phẳng: chiếu sáng như mặt đất (pháp tuyến hướng lên) để quầng đèn tỏa tròn đều, không chỉ sáng phía sau nhân vật.
    sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>"+String.fromCharCode(10)+" normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);");
    sh.fragmentShader=sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>"+String.fromCharCode(10)+" diffuseColor.rgb*=.55;");
    // Độ lệch tính bằng px thế giới SAU khi đặt ngọn cỏ vào chỗ (không bị co theo kích thước từng ngọn).
    sh.vertexShader="uniform float uTime;\nuniform vec3 uPlayer;\nuniform vec3 uFlies[6];\nuniform sampler2D uTrample;\nuniform vec2 uOrigin;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vec4 wp=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      float hh=position.y;
      float gust=sin(uTime*1.5+wp.x*.022+wp.z*.015)+.5*sin(uTime*3.1+wp.x*.07-wp.z*.03);
      vec3 off=vec3(gust*5.*hh*hh,0.,gust*1.5*hh*hh);
      float bend=0.;
      vec2 d=wp.xz-uPlayer.xz;float dl=max(length(d),.001);float k=1.-smoothstep(6.,34.,dl);
      off.xz+=d/dl*k*22.*hh;bend+=k;
      vec2 tu=vec2((wp.x-uOrigin.x+40.)/1040.,(wp.z-uOrigin.y+40.)/720.),dx=vec2(5./1040.,0.),dz=vec2(0.,5./720.);
      float tr=smoothstep(.04,1.,texture(uTrample,tu).a);
      vec2 gr=vec2(texture(uTrample,tu+dx).a-texture(uTrample,tu-dx).a,texture(uTrample,tu+dz).a-texture(uTrample,tu-dz).a);
      float gl=length(gr);vec2 dir=gl>.002?-gr/gl:vec2(.3,.95);
      off.xz+=dir*tr*18.*hh;bend+=tr*.95;
      for(int i=0;i<6;i++){vec2 e=wp.xz-uFlies[i].xz;float el=max(length(e),.001);float f=(1.-smoothstep(4.,28.,el))*uFlies[i].y;off.xz+=e/el*f*14.*hh;bend+=f*.6;}
      bend=min(bend,1.);`).replace("#include <project_vertex>",`
      vec4 ip=instanceMatrix*vec4(transformed,1.);
      ip.y=wp.y+(ip.y-wp.y)*(1.-bend*.6);
      ip.xyz+=off;
      vec4 mvPosition=modelViewMatrix*ip;
      gl_Position=projectionMatrix*mvPosition;`);
  };
  const spots=[];
  const box=o.box||[MEADOW.x-MEADOW.rx*1.2,MEADOW.z-MEADOW.rz*1.2,MEADOW.x+MEADOW.rx*1.2,MEADOW.z+MEADOW.rz*1.2],seed=o.seed||40;
  for(let i=0;i<want*4&&spots.length<want;i++){
    const x=box[0]+caveHash(seed,i,1)*(box[2]-box[0]),z=box[1]+caveHash(seed,i,2)*(box[3]-box[1]);
    if(!inside(x,z)||groundRadius(x,z)>.82||(cellOf(terrainRoom)?.type==="chest"&&Math.hypot(x-W/2,z-midY+48)<28)||roomData(terrainRoom).pillars.some(([a,b,w,h])=>x>a-6&&x<a+w+6&&z>b-6&&z<b+h+6))continue;
    spots.push([x,z,caveHash(seed,i,3)]);
  }
  const mesh=new T.InstancedMesh(geo,mat,spots.length),m4=new T.Matrix4(),c=new T.Color();mesh.renderOrder=12;// cỏ vẽ sau bóng mờ: không làm bóng mờ hiện lên chân
  spots.forEach(([x,z,r],i)=>{
    const h=hgt[0]+r*hgt[1],edge=o.inside?1:clamp(inMeadow(x,z)*3,.35,1);
    m4.makeScale(1.3+r*.9,h*edge,1);m4.setPosition(x,heightAt(x,z)-.5,z);mesh.setMatrixAt(i,m4);
    const patch=o.inside?0:fbm(x/220,z/220,47)*.12;mesh.setColorAt(i,c.setHSL(hue[0]+patch+r*.03,hue[1]+r*.2,hue[2]+r*.25));
  });
  mesh.receiveShadow=true;mesh.frustumCulled=false;group.add(mesh);
}

// ---------- Nền hang gồ ghề, san phẳng ở ngưỡng cửa ----------
const RADII={hx:W/2+38,hy:H/2+60};
const GAP=460,GAPZ=420;
const hasRelief=n=>!!n&&(floor.indoor||roomBiome(n)!==3);
function roomPos(n){
  const c=n?cellOf(n):floor.cells[floor.entry];
  return [(c.gx-(n?0:1))*(W+GAP),c.gy*(H+GAPZ)];
}
const environment=n=>n&&floor.street?streetView.lights[floor.street]:n&&floor.tet?tetCourt.light:n&&floor.indoor?dungeonView.themes[roomBiome(n)].light:V.biomes[roomBiome(n)];
const terrainLook=n=>n&&floor.tet?tetCourt:(floor.indoor?dungeonView.themes:TERRAIN_LOOK)[roomBiome(n)];
let terrainRoom=0;
function groundRadius(x,z){
  const nx=(x-W/2)/RADII.hx,ny=(z-H/2)/RADII.hy,ang=Math.atan2(ny,nx);
  const seed=floor.indoor?terrainRoom+floor.biome*9:terrainRoom;
  return Math.pow(nx**8+ny**8,1/8)+.04*Math.sin(ang*5+2+seed*1.7)+.03*Math.sin(ang*11+seed)+.06*(fbm(x/120,z/120,31+seed*7)-.5);
}
function heightAt(x,z){
  if(!hasRelief(terrainRoom))return 0;
  if(floor.street)return 4;
  const edge=Math.min(x,W-x,z,H-z);
  const bump=5+(fbm(x/170,z/170,21+terrainRoom*5)-.5)*8;
  return 1.2+(bump-1.2)*ease(clamp((edge-10)/40,0,1));
}
const TERRAIN_LOOK=[
  {ground:"grass",alt:"moss",path:"dirt",meadow:{tip:"#d8c27a",base:"#2c2a18",hue:[.11,.35,.38],count:30000},
   short:{tip:"#7fa070",base:"#16241a",hue:[.28,.25,.32],count:7000},trees:["oak3","pine3","birch3","bush3","oak3"],rock:"#5d6760",leaf:"#5f7a4a"},
  {ground:"autumn",alt:"dirt",path:"dirt",meadow:{tip:"#ffd78d",base:"#844c25",hue:[.06,.44,.48],count:15500,h:[5,9]},
   short:{tip:"#ffdc88",base:"#613e1d",hue:[.09,.32,.44],count:4900,h:[3,4]},trees:["oak3a","birch3a","oak3a","bush3a","deadtree3","pine3"],rock:"#8d7c73",leaf:"#d2722e"},
  {ground:"snow",alt:"snow",path:"ice",meadow:null,
   short:null,trees:["pine3s","pine3s","birch3s","bush3s","deadtree3"],rock:"#4e5866",leaf:"#eef4ff"},null,
  {ground:"moss",alt:"wet",path:"wet",short:{tip:"#638879",base:"#182d24",hue:[.39,.33,.27],count:3800},trees:["deadtree3","bush3","deadtree3"],rock:"#415b52",leaf:"#6ea599"}];
function chamberGround(group,n){
  const GW=W/S,GH=Math.ceil(H/S),L=terrainLook(n);
  const biome=roomBiome(n);
  const pick=(q,y)=>{
    const x=q*S,z=y*S,r=groundRadius(x,z);
    const n1=fbm(x/110,z/110,3+n),n2=fbm(x/22,z/22,7+n),fine=caveHash(8+n,q,y);
    if(floor.indoor){
      const d=pathDist(x+(n1-.5)*42,z+(n2-.5)*26);
      return dungeonView.surface(biome,r,d,n1,n2,fine);
    }
    if(r>.82+.09*n2&&pathDist(x,z)>56)return [biome===2?"ice":biome===4?"wet":"dirt",.27+.3*n2];
    const path=pathDist(x,z)<18+n1*34;
    if(path)return [L.path,clamp((L.path==="ice"?.1:.2)+n2*.5,0,1)];
    if(L.meadow&&inMeadow(x,z)>0)return [biome===1?"autumn":"dirt",clamp(.1+n2*.5,0,1)];
    if(biome===2)return ["snow",clamp(.5+(n1-.5)*1.1+(n2-.5)*.15,0,1)];
    return [n1>.62?L.alt:L.ground,clamp(n1*.85+n2*.2-.1,0,1)];
  };
  const c=floor.street?streetView.tiles(n):floor.tet?tetCourt.tiles(GW,GH,n):paint(GW,GH,(q,y)=>{const o=pick(q,y);if(o&&biome===2)o[2]=1;return o});
  const geo=new T.PlaneGeometry(W,H,120,96);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,shades=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+W/2,z=pos.getZ(i)+H/2;
    pos.setY(i,heightAt(x,z));
    const edge=Math.min(x,W-x,z,H-z);
    const light=.34+.66*ease(clamp((edge-9)/70,0,1));
    shades.push(light,light,light);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(shades,3));
  geo.computeVertexNormals();
  const tex=texOf(c),m=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,vertexColors:true}));
  m.position.set(W/2,0,H/2);m.receiveShadow=true;group.add(m);
  floorPaint[n]={c,tex};
}
// Cây đổi mùa: tô lại điểm ảnh lá xanh của sprite thành lá thu hoặc phủ tuyết (giữ độ sáng tối gốc).
function recolor(src,name,fn){
  const i=img[src];if(!i)return;const [c,x]=sheet(i.width,i.height);x.drawImage(i,0,0);
  const d=x.getImageData(0,0,i.width,i.height),a=d.data;
  for(let k=0;k<a.length;k+=4){const [R,G,Bb]=[a[k],a[k+1],a[k+2]];if(a[k+3]&&G>R+10&&G>Bb-30){const l=(.3*R+.59*G+.11*Bb)/255;const o=fn(l,k/4%i.width,Math.floor(k/4/i.width));a[k]=o[0];a[k+1]=o[1];a[k+2]=o[2]}}
  x.putImageData(d,0,0);img[name]=c;
}
const lerp3=(p,l)=>{const t=clamp(l,0,1)*(p.length-1),i=Math.min(p.length-2,Math.floor(t)),f=t-i;return [0,1,2].map(k=>p[i][k]+(p[i+1][k]-p[i][k])*f)};
function seasonTrees(){
  const fall=[[70,22,14],[150,52,22],[214,104,36],[246,170,70]],ice=[[34,52,70],[70,96,120],[190,210,232],[240,246,255]];
  for(const t of ["oak3","birch3","bush3"])recolor(t,t+"a",l=>lerp3(fall,l*1.5));
  for(const t of ["pine3","birch3","bush3"])recolor(t,t+"s",(l,x,y)=>lerp3(ice,l*1.7+((x+y*3)%5===0?.3:0)));
}
// ---------- Dựng phòng ----------
const rooms=[],trees=[];
const floorPaint=[],chestMeshes=[];
function caveFloor(n){
  const GW=W/S,GH=Math.ceil(H/S);
  const c=paint(GW,GH,(q,y)=>{
    const x=q*S,z=y*S,n1=fbm(x/120,z/120,n*5),n2=fbm(x/20,z/20,n*5+3);
    const edge=Math.min(x,z,W-x,H-z);
    // Lối mòn từ cửa vào tới cửa ra, uốn theo nhiễu.
    if(pathDist(x,z)<22+n2*16)return ["dirt",.25+n2*.35];
    return [n1>.66?"dirt":"dust",clamp(n1*.6+n2*.6-.15,0,1)];
  });
  const x=c.getContext("2d");
  // Bóng tiếp xúc tối dưới chân cột và chân tường.
  for(const [px,py,pw,ph] of roomData(n).pillars){const cx=(px+pw/2)/S,cy=(py+ph/2)/S,r=(Math.max(pw,ph)*.5+30)/S,gr=x.createRadialGradient(cx,cy,r*.3,cx,cy,r);gr.addColorStop(0,"rgba(0,0,0,.55)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(cx-r,cy-r,2*r,2*r)}
  const e=36/S,sides=[[0,0,GW,e,0,0,0,e],[0,GH-e,GW,e,0,GH,0,GH-e],[0,0,e,GH,0,0,e,0],[GW-e,0,e,GH,GW,0,GW-e,0]];
  for(const [rx,ry,rw,rh,a,b,c2,d] of sides){const gr=x.createLinearGradient(a,b,c2,d);gr.addColorStop(0,"rgba(0,0,0,.6)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(rx,ry,rw,rh)}
  return [c,GW*S,GH*S];
}
function rockCluster(g,x,y,w,h,tint,s,tall=1.4,cap){
  const cx=x+w/2,cz=y+h/2,cols=Math.max(1,Math.round(w/42)),rows=Math.max(1,Math.round(h/42));
  const rocks=[];
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const r=Math.max(w/cols,h/rows)*.72;
    const b=boulder(g,x+(i+.5)*w/cols,y+(j+.5)*h/rows,r,tint,s+i*7+j,cap);
    b.scale.y=tall+caveHash(s,i,j)*.5;
    b.userData.pillar=true;
    rocks.push(b);
  }
  for(let i=0;i<5;i++){const a=caveHash(s,i,9)*6.283;boulder(g,cx+Math.cos(a)*(w/2+4),cz+Math.sin(a)*(h/2+4),7+caveHash(s,i,8)*9,tint,s+20+i)}
  return rocks;
}
function buildCave(n){
  const g=new T.Group();
  const [c,gw,gh]=caveFloor(n);
  floorPaint[n]={c,tex:ground(g,c,gw,gh).material.map};
  roomData(n).pillars.forEach(([x,z,w,h],i)=>rockCluster(g,x,z,w,h,"#655442",n*100+i*40));
  const cave=voxelFigure(T);
  for(const d of caveDecor[n-1]){
    const x=d.x+d.size*.5,z=d.y+d.size*.5;
    if(d.name==="root"){
      for(let i=0;i<7;i++){
        const a=x+(i-3)*5,b=z+6*Math.sin(i*.84);
        cave.block(cave.root,a,1,b,6,6-i*.46,7-i*.3,i%3?"#785138":"#a47544");
        if(i===3||i===5)cave.block(cave.root,a+2,1,b+4,4,5,8,"#8b623f");
      }
    }else if(d.name==="pebbles"||d.name==="puddle"){
      for(let i=0;i<5;i++){
        const w=3+5*caveHash(i,d.x,d.y);
        cave.block(cave.root,x+Math.cos(i*2.4)*9,w*.26,z+Math.sin(i*2.4)*6,w,w*.65,w*.8,i%2?"#907165":"#68534e",.24);
      }
    }
    if(d.name!=="mushroom"||pathDist(d.x,d.y)<50)continue;
    const m=new T.Mesh(dungeonTreeGeo("mush_cave"),new T.MeshLambertMaterial({vertexColors:true,emissive:"#ff9938",emissiveIntensity:.48}));
    floorAura(g,d.x,d.y,.36,"#fe924d",117,.22);
    const glow=glowSprite("#ffbb68",56);glow.position.set(d.x,17,d.y);glow.material.opacity=.24;g.add(glow);
    m.scale.setScalar(.85+caveHash(23,d.x|0,d.y|0)*.4);m.rotation.y=caveHash(24,d.x|0,d.y|0)*tau;
    m.position.set(d.x,0,d.y);m.castShadow=m.receiveShadow=true;g.add(m);
  }
  g.add(cave.finish());
  return {g};
}
function buildGrotto(n){
  const g=new T.Group(),biome=roomBiome(n),L=terrainLook(n),pil=roomData(n).pillars;
  chamberGround(g,n);
  if(floor.street)return streetView.build(n,{T,g,glowSprite,floorAura,selfLit});
  if(floor.tet)return tetCourt.build(n,{T,g,heightAt,glowSprite,floorAura});
  if(L.meadow)buildMeadow(g,{...L.meadow,box:[-40,-40,W,H+40],seed:40+n*9});
  // Cỏ thấp phủ khắp hang (một lưới instancing duy nhất).
  if(L.short)buildMeadow(g,{seed:43+n*9,h:[5,6],...L.short,box:[-60,-50,W+40,H+50],inside:(x,z)=>groundRadius(x,z)<.83&&(!L.meadow||inMeadow(x,z)<0)&&pathDist(x,z)>14&&caveHash(44+n,x|0,z|0)>.25});
  // Cây 3D pixel-voxel thật cho 4 mùa trong màn chơi (đồng bộ phong cách Vườn Hoàng Gia, không còn tấm phẳng voxGeo).
  const tree=(x,z,kind,scale=1)=>{
    const list=L.trees,h=caveHash(6+n,x|0,z|0),name=kind||list[Math.floor(h*list.length)];
    const sc=(.85+caveHash(7,x|0,z|0)*.32)*scale,mat=new T.MeshLambertMaterial({vertexColors:true});
    wind(mat,name.startsWith("bush")?1.8:4.2,110);selfLit(mat,.32);
    const geo=dungeonTreeGeo(name);
    const m=new T.Mesh(geo,mat);m.scale.setScalar(sc);m.rotation.y=caveHash(9,x|0,z|0)*tau;m.castShadow=m.receiveShadow=true;
    m.position.set(x,heightAt(x,z),z);
    const treeH=(name.startsWith("bush")?32:name.startsWith("pine")?112:name.startsWith("dead")?84:102)*sc;
    m.userData.tree={x,z,n,h:treeH,leaf:!name.startsWith("dead"),snowAt:biome===2&&name.endsWith("3s")?0:undefined};
    g.add(m);trees.push(m);
  };
  if(floor.indoor){
    return dungeonView.decorate(n,{T,g,tree,rockCluster,boulder,heightAt,pathDist,glowSprite,floorAura});
  }
  const clearRim=(x,z)=>Math.min(x,z,W-x,H-z)>C.wall+14&&pathDist(x,z)>C.door.width/2+28;
  for(let i=0;i<15;i++){
    const a=caveHash(12+n,i,1)*tau,k=.74+caveHash(12+n,i,2)*.1,x=W/2+Math.cos(a)*RADII.hx*k,z=H/2+Math.sin(a)*RADII.hy*k;
    if(!clearRim(x,z)||pathDist(x,z)<C.door.width/2+60)continue;
    if(z>H/2&&caveHash(12+n,i,3)<.7)continue;
    tree(x,z,z>H/2||i%3===0?["","bush3a","bush3s","","bush3"][biome]:null,.78);
  }
  pil.forEach(([x,y,w,h],k)=>rockCluster(g,x,y,w,h,L.rock,n*1000+k*40,1.25,biome===2));
  for(let i=0;i<12;i++){
    const a=caveHash(13+n,i,1)*tau,x=W/2+Math.cos(a)*(W/2-45),z=H/2+Math.sin(a)*(H/2-43);
    if(clearRim(x,z))boulder(g,x,z,4+caveHash(13+n,i,2)*9,L.rock,600+i+n*50,biome===2);
  }
  if(biome===1)for(let i=0;i<18;i++){
    const a=caveHash(14+n,i,1)*tau,k=36+caveHash(14+n,i,2)*28;
    const x=W/2+Math.cos(a)*(W/2-k),z=H/2+Math.sin(a)*(H/2-k);
    if(!clearRim(x,z))continue;
    const m=new T.Mesh(dungeonTreeGeo("reeds_a"),new T.MeshLambertMaterial({vertexColors:true}));
    m.rotation.y=caveHash(19+n,i,3)*tau;m.position.set(x,heightAt(x,z),z);m.castShadow=true;g.add(m);
  }
  if(biome===4){
    const wet=new T.MeshStandardMaterial({color:"#387070",roughness:.12,metalness:.4});
    for(let i=0;i<12;i++){
      const x=80+caveHash(n,i,4)*(W-160),z=80+caveHash(n,i,8)*(H-160),y=heightAt(x,z);
      const pool=new T.Mesh(new T.CircleGeometry(1,20),wet);
      pool.rotation.x=-Math.PI/2;pool.scale.set(32,19,1);pool.position.set(x,y+1,z);g.add(pool);
      const fog=glowSprite("#7aaea9",135);fog.scale.y=18;fog.position.set(x,y+8,z);fog.material.opacity=.13;g.add(fog);
      const m=new T.Mesh(dungeonTreeGeo("mush_swamp"),new T.MeshLambertMaterial({vertexColors:true,emissive:"#22b8cc",emissiveIntensity:.45}));
      m.scale.setScalar(.9+caveHash(25+n,i,5)*.45);m.rotation.y=caveHash(26+n,i,6)*tau;
      m.position.set(x+22,y,z);m.castShadow=true;g.add(m);
      floorAura(g,x+22,z,y+2,"#48dbef",103,.14);
    }
  }
  return {g};
}

// ---------- Cây 3D pixel-voxel cho các tầng hầm ngục (4 mùa: Xuân/Thu/Đông/Đầm) — 1 mesh gộp, không z-fighting ----------
function dungeonTreeGeo(name){
  const key="dtree|"+name;if(voxCache[key])return voxCache[key];
  const pos=[],nor=[],col=[],cc=new T.Color();
  const F=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
           [[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
  const box=(cx,cz,w,d,y0,h,hex)=>{
    cc.set(hex);const cy=y0+h/2,hx=w/2,hy=h/2,hz=d/2;
    for(const [n,q] of F)for(const t of [0,1,2,0,2,3]){const [a,b,e]=q[t];pos.push(cx+a*hx,cy+b*hy,cz+e*hz);nor.push(...n);col.push(cc.r,cc.g,cc.b)}
  };
  const autumn=name.endsWith("3a"),snow=name.endsWith("3s");
  if(name.startsWith("reeds")){
    const stem=name==="reeds_a"?"#8c6b32":"#356e39",tip=name==="reeds_a"?"#c49442":"#4d8c47";
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.35,ox=Math.cos(a)*5,oz=Math.sin(a)*5,sh=16+i*3.8;
      box(ox,oz,2.4,2.4,0,sh,i%2?stem:tip);
      if(i<2)box(ox,oz,4,4,sh-5,6,"#5e341c");
    }
  }else if(name.startsWith("mush")){
    const glow=name==="mush_swamp";
    const cap1=glow?"#2cc5d9":"#a87b52",cap2=glow?"#7cf5ff":"#d6b282",stem=glow?"#c4f0f5":"#e3d7be";
    // Cụm 3 nấm 3D pixel-voxel (1 lớn + 2 nhỏ)
    box(0,0,5.5,5.5,0,12,stem);box(0,0,15,15,11.5,5.5,cap1);box(0,0,10,10,17,3.2,cap2);
    box(8,5,3.5,3.5,0,7.5,stem);box(8,5,9.5,9.5,7.2,3.8,cap1);box(8,5,5.5,5.5,11,2.2,cap2);
    box(-7,6,3,3,0,6,stem);box(-7,6,8,8,5.8,3.2,cap1);
  }else if(name.startsWith("bush")){
    const pal=name==="bushStar"?["#38284e","#694b9c","#9d73ce","#edb6f1"]:autumn?["#5e2418","#a64522","#d97b32","#f2b655"]:snow?["#263c4d","#3c586e","#bfd4e8","#eef6ff"]:["#1e3d26","#2e5e34","#468243","#6ca852"];
    box(0,0,24,22,0,12,pal[0]);
    for(let i=0;i<5;i++){
      const a=i*tau/5+.3,rr=10+(i%2)*4;
      box(Math.cos(a)*rr,Math.sin(a)*rr,16+i*.8,15+(4-i)*.8,1.5+i*1.1,12+(i%3)*2.2,pal[1]);
    }
    box(-2,-1,18,16,13.5,8.5,pal[2]);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;box(Math.cos(a)*8,Math.sin(a)*7,6.5,6.5,18+i*1.2,4.5,pal[3])}
  }else if(name.startsWith("dead")){
    // Cây khô xoắn cho vùng Đầm Nấm & Tuyết
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;box(Math.cos(a)*9,Math.sin(a)*9,7,7,0,6+i*.5,"#2a2220")}
    box(0,0,13,13,0,26,"#3b302c");
    box(2,-1,10,10,24,26,"#473a35");
    box(-2,1,7.5,7.5,48,22,"#52443e");
    // 3 cành khô gãy vươn ra bất đối xứng
    box(11,4,16,5.5,42,6,"#3f332e");box(20,6,6,5.5,47,16,"#4d3f39");
    box(-12,-5,15,5.5,52,5.5,"#3b302c");box(-19,-7,5.5,5,56,15,"#4a3d38");
    box(3,-12,5.5,14,60,5,"#473a35");box(4,-19,4.5,4.5,64,12,"#594b45");
    box(-5,8,6,6,26,4,"#3c6b58"); // mảng rêu ẩm
  }else if(name.startsWith("pine")){
    // Cây thông 4 tầng chóp 3D pixel-voxel (xanh đậm hoặc phủ tuyết trắng)
    const pal=snow?["#24384a","#344f66","#bfd6ec","#eef6ff"]:["#183324","#244c34","#356b46","#4f8c58"];
    box(0,0,12,12,0,26,"#3e281c");box(0,0,9,9,24,20,"#4f3424");
    const tiers=[[22,44,17,pal[0]],[37,36,16,pal[1]],[52,28,15,pal[1]],[66,20,14,pal[2]],[79,12,13,pal[2]],[91,6,11,pal[3]]];
    tiers.forEach(([y0,w,h,c],i)=>{
      box(0,0,w,w,y0,h,c);
      if(i<4){
        for(let k=0;k<4;k++){
          const a=k*Math.PI/2+.4,rr=w*.34;
          box(Math.cos(a)*rr,Math.sin(a)*rr,w*.36,w*.36,y0+k*1.1,h*.72,snow&&k%2?pal[2]:c);
        }
        if(snow)box(0,0,w*.84,w*.84,y0+h-.4,3.2,pal[3]);
      }
    });
  }else{
    // Cây Sồi & Bạch Dương 3D pixel-voxel (Xuân xanh / Thu cam-đỏ / Đông băng giá)
    const birch=name.startsWith("birch");
    const barkD=birch?"#b8c0c8":"#3a2518",barkM=birch?"#dfe4e8":"#543724",barkH=birch?"#eef2f5":"#6b482f";
    const pal=name==="birchStar"?["#402558","#664193","#ac68c4","#efafe9"]:autumn
      ?(birch?["#8f4a16","#cf7a24","#f0ae3c","#ffe078"]:["#6b1f16","#b54222","#e07834","#f7ba54"])
      :snow?["#2b4156","#486882","#c8dcf0","#f0f7ff"]
      :(birch?["#2a542e","#44803c","#6aad4a","#98d464"]:["#203f28","#316338","#4b8946","#73b056"]);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;box(Math.cos(a)*9,Math.sin(a)*9,8,8,0,6+i*.4,barkD)}
    const tw=birch?11:14;
    box(0,0,tw,tw,0,25,barkM);box(1,-1,tw-2,tw-2,23,27,barkM);box(-1,1,tw-4,tw-4,44,17,barkH);
    if(birch)for(const by of [10,22,36])box(0,tw/2+.2,5,1.2,by,2.2,"#3b424d");
    for(let i=0;i<3;i++){const a=i*tau/3+.4;box(Math.cos(a)*13,Math.sin(a)*13,7,7,45+i*1.2,9,barkD)}
    // 3 tầng tán lá 3D lệch cao độ từng khối -> 0 z-fighting!
    for(let i=0;i<5;i++){
      const a=i*tau/5+.2,rr=20+(i%2)*4;
      box(Math.cos(a)*rr,Math.sin(a)*rr,28+(i%3)*4,26+((i+1)%3)*4,48+i*1.7,17+(i%3)*2,pal[0]);
    }
    for(let i=0;i<6;i++){
      const a=i*tau/6+.5,rr=16+(i%3)*3;
      box(Math.cos(a)*rr,Math.sin(a)*rr,29+(i%3)*3.5,27+((i+2)%3)*3.5,62+i*1.8,18+(i%3)*1.8,pal[1]);
    }
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.7,rr=11+(i%2)*4;
      box(Math.cos(a)*rr,Math.sin(a)*rr,24+i*.8,22+(3-i)*.8,78+i*2,14+i*1.2,pal[2]);
    }
    box(0,-2,27,25,88.5,13,pal[2]);
    box(-3,-3,16,14,101,7,pal[3]);
    for(let i=0;i<5;i++){const a=i*1.25+.3,rr=14+(i%3)*6;box(Math.cos(a)*rr,Math.sin(a)*rr,8,8,90+i*2.1,5,pal[3])}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  return voxCache[key]=g;
}

// ---------- Nhân vật 3D pixel: mỗi điểm ảnh của sprite thành một khối lập phương, giữa dày hơn mép cho tròn khối ----------
const voxCache={};
function voxGeo(name,s=2,md=4){
  const key=name+"|"+s+"|"+md;if(voxCache[key])return voxCache[key];
  const i=img[name],w=i.width,h=i.height,[c,x]=sheet(w,h);x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h).data;
  const on=(u,v)=>u>=0&&v>=0&&u<w&&v<h&&d[(v*w+u)*4+3]>127;
  // Độ dày theo khoảng cách tới mép hình (tối đa 4 khối).
  const depth=new Array(w*h).fill(0);
  for(let v=0;v<h;v++)for(let u=0;u<w;u++)if(on(u,v)){let k=1;while(k<md&&on(u-k,v)&&on(u+k,v)&&on(u,v-k)&&on(u,v+k))k++;depth[v*w+u]=k}
  const pos=[],nor=[],col=[],cc=new T.Color();
  const F=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
           [[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){const k=depth[v*w+u];if(!k)continue;const o=(v*w+u)*4;
    cc.setRGB(d[o]/255,d[o+1]/255,d[o+2]/255,T.SRGBColorSpace);
    const cx=(u-w/2+.5)*s,cy=(h-1-v+.5)*s,hz=k*s/2;
    for(const [n,q] of F){
      // Bỏ mặt bên bị khối kế bên che (chỉ khi khối kế dày bằng hoặc hơn).
      if(n[0]&&depth[v*w+u+n[0]]>=k&&on(u+n[0],v))continue;
      if(n[1]&&on(u,v-n[1])&&depth[(v-n[1])*w+u]>=k)continue;
      for(const t of [0,1,2,0,2,3]){const [a,b,e]=q[t];pos.push(cx+a*s/2,cy+b*s/2,e*hz);nor.push(...n);col.push(cc.r,cc.g,cc.b)}}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  return voxCache[key]=g;
}
// Khối 3D thật từ 2 hình chiếu: giữ ô nằm trong cả bóng hình nghiêng (trục x) lẫn hình trước (trục z).
// Không có hình trước: xoay nửa phải hình nghiêng quanh trục giữa (cây, bụi thành khối tròn).
function voxHull(name,front,s=2){
  const key="hull|"+name+"|"+front+"|"+s;if(voxCache[key])return voxCache[key];
  const read=n=>{const i=img[n],[c,x]=sheet(i.width,i.height);x.drawImage(i,0,0);return {w:i.width,h:i.height,d:x.getImageData(0,0,i.width,i.height).data}};
  const A=read(name),B=front?read(front):null,w=A.w,h=A.h,D=B?B.w:w,cx=(w-1)/2,cz=(D-1)/2,dv=B?B.h-h:0;
  const px=(I,u,v)=>u>=0&&v>=0&&u<I.w&&v<I.h&&I.d[(v*I.w+u)*4+3]>127;
  const rad=(u,k)=>Math.round(cx+Math.hypot(u-cx,k-cz)*(u<cx?-1:1));
  // Ô (u,v,k): hình nghiêng tại (u,v), hình trước tại (k,v) — hai hình canh theo đáy.
  // Bo tròn mặt cắt mỗi hàng (siêu elip trong khung bóng nghiêng × bóng trước) để khỏi thành hộp vuông.
  const ext=(I,v,dvv)=>{let a=-1,b=-1;for(let q=0;q<I.w;q++)if(px(I,q,v+dvv)){if(a<0)a=q;b=q}return [(a+b)/2,Math.max(.5,(b-a+1)/2)]};
  const rows=B?[...Array(h)].map((_,v)=>[ext(A,v,0),ext(B,v,dv)]):null;
  const round=(u,v,k)=>{if(!rows)return true;const [[uc,ru],[kc,rk]]=rows[v];return Math.abs((u-uc)/ru)**2.5+Math.abs((k-kc)/rk)**2.5<=1.05};
  const on=(u,v,k)=>k>=0&&k<D&&px(A,u,v)&&(B?px(B,k,v+dv)&&round(u,v,k):px(A,rad(u,k),v));
  const colOf=(I,u,v,cc)=>{const o=(v*I.w+u)*4;return cc.setRGB(I.d[o]/255,I.d[o+1]/255,I.d[o+2]/255,T.SRGBColorSpace)};
  const pos=[],nor=[],col=[],cc=new T.Color();
  const F=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
           [[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]]];
  for(let v=0;v<h;v++)for(let u=0;u<w;u++)if(px(A,u,v))for(let k=0;k<D;k++){if(!on(u,v,k))continue;
    for(const [n,q] of F){if(on(u+n[0],v-n[1],k+n[2]))continue;
      // Mặt hướng camera lấy màu hình nghiêng; mặt hông lấy màu hình trước (cây: màu theo bán kính).
      // Mặt trên: lấy màu thân ngay dưới viền tối.
      if(n[0]&&B)colOf(B,k,v+dv,cc);else if(n[0])colOf(A,px(A,rad(u,k),v)?rad(u,k):u,v,cc);else colOf(A,u,n[1]>0&&px(A,u,v+1)?v+1:v,cc);
      const cxp=(u-w/2+.5)*s,cy=(h-1-v+.5)*s,cz2=(k-D/2+.5)*s;
      for(const t of [0,1,2,0,2,3]){const [a,b,e]=q[t];pos.push(cxp+a*s/2,cy+b*s/2,cz2+e*s/2);nor.push(...n);col.push(cc.r,cc.g,cc.b)}}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(col,3));
  return voxCache[key]=g;
}
// ---------- Mô hình 3D xếp hộp (Gemini thiết kế trong js/vendor/models.js): mỗi bộ phận một nhóm xoay quanh khớp ----------
function buildModel(name,unit,unlit,source){
  const M=source||(typeof bossVariants!=="undefined"&&bossVariants.model(name))||(window.MODELS&&MODELS[name]);if(!M)return null;
  // Vật liệu riêng mỗi con: nháy trắng khi trúng đòn không lan sang con khác.
  const modelMat=unlit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true}),modelGlow=new T.MeshLambertMaterial({vertexColors:true});selfLit(modelGlow,1.3);
  let x0=1e9,x1=-1e9,y0=1e9,z0=1e9,z1=-1e9;
  for(const pt of M.parts){for(const [x,y,z,w,h,d] of pt.boxes||[]){x0=Math.min(x0,x);x1=Math.max(x1,x+w);y0=Math.min(y0,y);z0=Math.min(z0,z);z1=Math.max(z1,z+d)}
    for(const {p:[x,y,z],s:[w,h,d]} of pt.shapes||[]){x0=Math.min(x0,x-w/2);x1=Math.max(x1,x+w/2);y0=Math.min(y0,y-h/2);z0=Math.min(z0,z-d/2);z1=Math.max(z1,z+d/2)}}
  const cx=M.center?.[0]??(x0+x1)/2,cz=M.center?.[2]??(z0+z1)/2,root=new T.Group(),c=new T.Color();root.parts=[];root.mat=modelMat;
  for(const pt of M.parts){
    const [px,py,pz]=pt.pivot||[cx,y0,cz],list=[];
    // Khối tròn (cầu, viên nang, trụ côn): đổ bóng hoạt hình nướng sẵn vào màu đỉnh, ánh sáng từ trên-trước-trái.
    for(const sh of pt.shapes||[]){
      const [w,h,d]=sh.s,g=sh.t==="sphere"?new T.SphereGeometry(.5,20,14):sh.t==="capsule"?new T.CapsuleGeometry(.5,Math.max(.01,h/w-1),6,16):sh.t==="cyl"?new T.CylinderGeometry(.5*(sh.k??1),.5,1,sh.n??20):new T.BoxGeometry(1,1,1);
      const sc=sh.t==="capsule"?[w,w,d]:[w,h,d],m4=new T.Matrix4().compose(new T.Vector3((sh.p[0]-px)*unit,(sh.p[1]-py)*unit,(sh.p[2]-pz)*unit),new T.Quaternion().setFromEuler(new T.Euler(...(sh.r||[0,0,0]).map(a=>a*Math.PI/180))),new T.Vector3(sc[0]*unit,sc[1]*unit,sc[2]*unit));
      const ng=(g.index?g.toNonIndexed():g);ng.deleteAttribute("uv");ng.applyMatrix4(m4);
      c.set(sh.c);const n=ng.attributes.position.count,ca=new Float32Array(n*3),nm=ng.attributes.normal;
      for(let i=0;i<n;i++){const l=nm.getX(i)*-.35+nm.getY(i)*.75+nm.getZ(i)*.55,k=pt.glow?1.2:.58+.55*Math.max(0,l)+(l<-.2?-.08:0);ca[i*3]=c.r*k;ca[i*3+1]=c.g*k;ca[i*3+2]=c.b*k}
      ng.setAttribute("color",new T.BufferAttribute(ca,3));list.push(ng);
    }
    for(const [x,y,z,w,h,d,col] of pt.boxes||[]){
      const g=new T.BoxGeometry(w*unit,h*unit,d*unit).toNonIndexed();g.deleteAttribute("uv");
      g.translate((x+w/2-px)*unit,(y+h/2-py)*unit,(z+d/2-pz)*unit);
      c.set(col);const n=g.attributes.position.count,ca=new Float32Array(n*3);
      // Mặt trên sáng hơn, mặt dưới tối hơn: khối đọc rõ dưới ánh trăng.
      for(let i=0;i<n;i++){const ny=g.attributes.normal.getY(i),k=ny>0?1.15:ny<0?.6:1;ca[i*3]=c.r*k;ca[i*3+1]=c.g*k;ca[i*3+2]=c.b*k}
      g.setAttribute("color",new T.BufferAttribute(ca,3));list.push(g);
    }
    if(!list.length)continue;
    const m=new T.Mesh(mergeGeos(list),pt.glow?modelGlow:modelMat);m.castShadow=true;
    const grp=new T.Group();grp.position.set((px-cx)*unit,(py-y0)*unit,(pz-cz)*unit);grp.add(m);grp.userData.anim=pt.anim||"none";
    root.add(grp);root.parts.push(grp);
  }
  return root;
}
// walk: 0..1 độ mạnh bước; t: thời gian; act: 0..1 (há hàm, sắp bắn).
function animModel(root,t,walk,act=0){
  const s=Math.sin(t),k=walk;
  for(const g of root.parts){const r=g.rotation;switch(g.userData.anim){
    case "legL":r.x=s*.7*k;break;case "legR":r.x=-s*.7*k;break;
    case "armL":r.x=-s*.6*k+Math.sin(t*.3)*.05;break;case "armR":r.x=s*.25*k;break;
    case "head":r.x=Math.sin(t*.5)*.04+Math.abs(s)*.05*k;r.y=Math.sin(t*.23)*.12;break;
    case "wingL":r.y=-.15-Math.abs(Math.sin(t))*.9;break;case "wingR":r.y=.15+Math.abs(Math.sin(t))*.9;break;
    case "tail":r.y=Math.sin(t*.7)*.35;break;case "jaw":r.x+=(act*.7-r.x)*.25;break}}
}
// Viền sáng mỏng quanh từng bộ phận (mặt sau phóng to): nhân vật tách khỏi nền đêm, đọc dáng ngay.
function outlineModel(root,color,k=1.08){
  const mat=new T.MeshBasicMaterial({color,side:T.BackSide,transparent:true,opacity:.85,depthWrite:false});
  for(const g of root.parts)for(const m of [...g.children])if(m.isMesh){const o=new T.Mesh(m.geometry,mat);m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new T.Vector3());o.position.copy(c).multiplyScalar(1-k);o.scale.setScalar(k);g.add(o)}
  return mat;
}
// Vệt bóng khi tốc biến: vài bản sao mờ dần dọc đường lướt.
const trail=[];let trailNext=0,trailAt=-9;
// ---------- Nhân vật ----------
let hero,ghost,ghostIn,heroShadow,heroRing,heroId;const lobbyFigs=[];
const foes=new Map(),flySprites=[],shotSprites=[];
let walkClock=0,lastX=0,lastY=0,idleSince=0,heroYaw=0,heroWalk=0,heroIdle=0,heroLift=0;const HS=1.6;

// ---------- Hạt bay theo môi trường ----------
const N=640,dotPos=new Float32Array(N*3),dotVel=new Float32Array(N*3);
const dotGeo=new T.BufferGeometry();dotGeo.setAttribute("position",new T.BufferAttribute(dotPos,3));
const dotMat=new T.PointsMaterial({map:glowTex,size:3,transparent:true,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
const dots=new T.Points(dotGeo,dotMat);dots.frustumCulled=false;scene.add(dots);
let dotKind="";
function seedDot(i,ox,oz,kind,top){
  const r=Math.random,j=i*3;
  dotPos[j]=ox+r()*W*1.5-W*.25;dotPos[j+2]=oz+r()*H*1.5-H*.25;
  dotPos[j+1]=kind==="drip"||kind==="snow"?(top?120+r()*40:r()*160):4+r()*70;
  dotVel[j]=kind==="snow"?-8+r()*16:kind==="drip"?0:-10+r()*20;
  dotVel[j+1]=kind==="drip"?-(180+r()*80):kind==="snow"?-(28+r()*18):-3+r()*6;
  dotVel[j+2]=kind==="drip"?0:-6+r()*12;
}
function stepDots(dt,ox,oz,biome,bx=ox,bz=oz){
  const d=biome.dots,count=Math.min(N,Math.round(d.n*quality.dust));
  dotGeo.setDrawRange(0,count);
  if(dotKind!==[d.kind,ox,oz,count].join("/")){dotKind=[d.kind,ox,oz,count].join("/");for(let i=0;i<count;i++)seedDot(i,bx,bz,d.kind,false)}
  dotMat.color.set(d.color);dotMat.size=d.size;
  dotMat.blending=d.kind==="snow"?T.NormalBlending:T.AdditiveBlending;
  const movers=flies.filter(f=>f.state!=="orbit");movers.push(p);
  for(let i=0;i<count;i++){
    const j=i*3;
    // Đóm bay qua làm bụi/tuyết/phấn hoa cuộn lên.
    if(d.kind!=="drip")for(const f of movers){
      const dx=dotPos[j]-ox-f.x,dz=dotPos[j+2]-oz-f.y;
      if(dx*dx+dz*dz<1600){dotVel[j]+=dx*.6;dotVel[j+2]+=dz*.6;dotVel[j+1]+=20}
    }
    if(d.kind!=="drip"){dotVel[j]*=.985;dotVel[j+2]*=.985;if(d.kind!=="snow")dotVel[j+1]=dotVel[j+1]*.97+Math.sin(time+i)*.3;else dotVel[j]+=Math.sin(time*.9+i*1.7)*.5}
    dotPos[j]+=dotVel[j]*dt;dotPos[j+1]+=dotVel[j+1]*dt;dotPos[j+2]+=dotVel[j+2]*dt;
    if(dotPos[j+1]<0||dotPos[j+1]>220||dotPos[j]<bx-W*.3||dotPos[j]>bx+W*1.3||dotPos[j+2]<bz-H*.3||dotPos[j+2]>bz+H*1.3)seedDot(i,bx,bz,d.kind,true);
  }
  dotGeo.attributes.position.needsUpdate=true;
}

// ---------- Tia sáng tung ra khi quái chết ----------
const BN=240,bPos=new Float32Array(BN*3).fill(-999),bV=new Float32Array(BN*4);let bNext=0;
const bGeo=new T.BufferGeometry();bGeo.setAttribute("position",new T.BufferAttribute(bPos,3));
const bursts=new T.Points(bGeo,new T.PointsMaterial({color:"#efffb4",size:5,sizeAttenuation:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));bursts.frustumCulled=false;scene.add(bursts);
const burstLight=new T.PointLight("#e8ffa0",0,135,0);scene.add(burstLight);
function burst(x,z,n){burstLight.position.set(x,24,z);burstLight.intensity=.22;bursts.material.color.set(hfx().hit);burstLight.color.set(hfx().hit);bursts.material.size=hfx().hitSize;
  for(let k=0;k<n;k++){const i=bNext++%BN,a=Math.random()*6.283,s=60+Math.random()*110;bPos.set([x,10,z],i*3);bV.set([Math.cos(a)*s,90+Math.random()*120,Math.sin(a)*s,.45+Math.random()*.3],i*4)}}
function stepBurst(dt){
  burstLight.intensity=Math.max(0,burstLight.intensity-dt*1.1);
  for(let i=0;i<BN;i++){const j=i*3,v=i*4;if(bPos[j+1]<-500)continue;
    if((bV[v+3]-=dt)<0||bPos[j+1]<0){bPos[j+1]=-999;continue}
    bV[v+1]-=360*dt;bPos[j]+=bV[v]*dt;bPos[j+1]+=bV[v+1]*dt;bPos[j+2]+=bV[v+2]*dt}
  bGeo.attributes.position.needsUpdate=true}
// ---------- Hiệu ứng đánh riêng từng anh hùng ----------
// den: đóm vàng xanh, vệt ấm, tóe lửa vàng; suong: tinh thể băng, sương lấp lánh, vỡ mảnh; gio: lưỡi gió vàng nhạt, lá xoáy, vệt chém cung.
// Hồ sơ hình ảnh đom đóm + VFX từng anh hùng (chỉ hình ảnh, không đụng gameplay).
// c: màu quầng theo 3 trạng thái [cạnh mình, chờ ở xa, đang lao về]; move: kiểu bay; ff: sprite AGY ff_<id>_{a,b,fx}.
const HFX={
  den:{c:["#ffe08a","#ffc24a","#fff6c8"],trail:"#ffc860",hit:"#ffd36a",hitSize:5,swirl:0,move:"circle"},
  suong:{c:["#bfe9ff","#8fd2ff","#ffffff"],trail:"#9fdcff",hit:"#e6f8ff",hitSize:8,swirl:0,move:"spin"},
  gio:{c:["#9ff5d8","#5fe0c0","#e8fff6"],trail:"#b6f0d0",hit:"#e8fff6",hitSize:4,swirl:1,move:"spiral"},
  lua:{c:["#ff9a4a","#ff6a2a","#ffd27a"],trail:"#ff8a3a",hit:"#ffb060",hitSize:6,swirl:0,move:"steady"},
  kysu:{c:["#7ff0ff","#3fc8ff","#e0fbff"],trail:"#6fe8ff",hit:"#b8f6ff",hitSize:5,swirl:0,move:"formation"},
  ninja:{c:["#b68cff","#7a4ad8","#e6d6ff"],trail:"#8a5ad8",hit:"#c9a6ff",hitSize:7,swirl:0,move:"flicker"},
  cung:{c:["#b8f56a","#7ed43c","#efffb0"],trail:"#9be05a",hit:"#d8ff8a",hitSize:5,swirl:1,move:"natural"},
  hon:{c:["#8ff7e8","#4fd8c8","#eafffb"],trail:"#6ff0dc",hit:"#c8fff6",hitSize:7,swirl:0,move:"ghost"},
  kim:{c:["#d9f55a","#b07cff","#f6ffb0"],trail:"#c6e85a",hit:"#d6b0ff",hitSize:6,swirl:0,move:"bounce"},
  nguyet:{c:["#ff5a7a","#d81e46","#ffc0cc"],trail:"#ff4060",hit:"#ff8aa0",hitSize:6,swirl:0,move:"arc"}};
for(const id in HFX)HFX[id].ff="ff_"+id;
const hfx=(id=selectedHero)=>HFX[id]||HFX.den;
// Lệch vị trí/độ mờ theo kiểu bay (chỉ hình ảnh, quanh vị trí mô phỏng).
function ffMotion(move,t,i){
  switch(move){
    case "spin":return [0,Math.sin(t*2+i)*2,0,1];
    case "spiral":return [Math.cos(t*9+i)*5,Math.sin(t*6+i)*2,Math.sin(t*9+i)*5,1];
    case "steady":return [0,Math.sin(t*1.5+i)*1,0,1];
    case "formation":return [0,Math.sin(t*4)*1.5,0,1];
    case "flicker":{const on=Math.sin(t*7+i*2.3)>-.6;return [Math.round(Math.sin(t*3+i))*3,0,0,on?1:.25]}
    case "natural":return [Math.sin(t*1.3+i)*4,Math.sin(t*2.1+i)*3,Math.cos(t*1.7+i)*3,1];
    case "ghost":return [Math.sin(t*.9+i)*3,Math.sin(t*1.4+i)*6+3,0,.85];
    case "bounce":return [0,Math.abs(Math.sin(t*4+i))*7-2,0,1];
    case "arc":return [Math.sin(t*2.4+i)*6,Math.abs(Math.cos(t*2.4+i))*4,Math.sin(t*4.8+i)*3,1];
    default:return [0,Math.sin(t*6+i)*3,0,1];
  }
}
const ffMats={};
function ffMat(name){if(!img[name])return null;if(!ffMats[name])ffMats[name]=new T.SpriteMaterial({map:tx(name),transparent:true,depthWrite:false});return ffMats[name]}
function ffSprite(){const s=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false}));s.scale.set(15,15,1);s.renderOrder=12;scene.add(s);return s}
const wingTextures=Object.fromEntries(Object.entries(keeperFireflies.wingSets).map(([id,set])=>[id,{
  frames:set.frames.map(c=>texOf(c,1,1,true)),trail:texOf(set.trail,1,1,true),scale:set.scale
}]));
function keeperTail(body,f,set){
  let tail=body.userData.keeperTail;
  const reach=f?keeperFireflies.reach(f):0;
  if(!reach){if(tail)tail.visible=false;return}
  if(!tail){
    tail=new T.Sprite(new T.SpriteMaterial({map:set.trail,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
    tail.center.set(1,.5);tail.renderOrder=11;scene.add(tail);body.userData.keeperTail=tail;
  }
  tail.material.map=set.trail;
  const a=keeperFireflies.direction(f);
  tail.visible=true;tail.position.copy(body.position);
  tail.material.rotation=Math.atan2(-Math.sin(a)*Math.abs(Math.sin(camera.rotation.x)),Math.cos(a));
  tail.material.opacity=f.state==="orbit"?.46:.69;
  if(set===wingTextures.hon)tail.scale.set(reach*1.48,f.state==="orbit"?6:11,1);
  else tail.scale.set(reach,f.state==="orbit"?5:9,1);
}
function ffFrame(sp,id,t,i,vx,state="orbit"){
  const set=id==="den"&&DEN_V2_MODE!=="blender"?null:wingTextures[id];
  const index=set?keeperFireflies.frame(t,i,state):-1;
  if(index>=0){
    sp.visible=true;
    if(!sp.material.map)sp.material.needsUpdate=true;
    sp.material.map=set.frames[index];
    sp.material.userData.map=sp.material.map;
    sp.material.rotation=keeperFireflies.tilt(t,i,vx,state);
    return true;
  }
  const P=hfx(id),m=ffMat(DEN_V2_MODE==="compact"&&id==="den"?"den24_firefly":P.ff+(Math.floor(t*9+i)%2?"_b":"_a"));sp.visible=!!m;if(!m)return false;
  sp.material.map=m.map;sp.material.needsUpdate=sp.material.userData.map!==m.map;sp.material.userData.map=m.map;
  if(P.move==="spin")sp.material.rotation=t*2+i;else sp.material.rotation=0;
  if(vx)sp.scale.x=Math.abs(sp.scale.x)*(vx<0?-1:1);return true}
// Hạt hiệu ứng riêng (ff_<id>_fx): vệt bay, nổ khi trúng, chọn anh hùng, hồi mana, tung chiêu.
const fxPool=[];let fxNext=0;
function emitFx(id,x,y,z,n=1,spread=8,speed=30,life=.55){const name=hfx(id).ff+"_fx",m=ffMat(name);if(!m)return;
  for(let k=0;k<n;k++){let p=fxPool[fxNext++%120];if(!p){p=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false}));p.renderOrder=12;scene.add(p);fxPool.push(p)}
    p.material.map=m.map;p.material.needsUpdate=true;const a=Math.random()*tau;
    p.position.set(x+Math.cos(a)*spread*Math.random(),y,z+Math.sin(a)*spread*Math.random());
    p.userData={vx:Math.cos(a)*speed,vy:12+Math.random()*speed*.6,vz:Math.sin(a)*speed,born:time,life,rot:(Math.random()-.5)*6};p.visible=true}}
function stepFx(dt){for(const p of fxPool){if(!p.visible)continue;const u=p.userData,a=(time-u.born)/u.life;if(a>=1){p.visible=false;continue}
  p.position.x+=u.vx*dt;p.position.y+=u.vy*dt;p.position.z+=u.vz*dt;u.vx*=.92;u.vz*=.92;u.vy-=20*dt;
  p.material.opacity=1-a;p.material.rotation+=u.rot*dt;const k=10*(1-a*.5);p.scale.set(k,k,1)}}
const TN=200,tPos=new Float32Array(TN*3).fill(-999),tV=new Float32Array(TN*4);let tNext=0;
const tGeo=new T.BufferGeometry();tGeo.setAttribute("position",new T.BufferAttribute(tPos,3));
const tMat=new T.PointsMaterial({map:glowTex,size:5,sizeAttenuation:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
const trailPts=new T.Points(tGeo,tMat);trailPts.frustumCulled=false;scene.add(trailPts);
function emitTrail(x,y,z){const i=tNext++%TN,a=Math.random()*6.283;tPos.set([x,y,z],i*3);tV.set([Math.cos(a)*8,4+Math.random()*6,Math.sin(a)*8,.45],i*4)}
function stepTrail(dt){const sw=hfx().swirl;
  for(let i=0;i<TN;i++){const j=i*3,v=i*4;if(tPos[j+1]<-500)continue;if((tV[v+3]-=dt)<0){tPos[j+1]=-999;continue}
    // Lá xoáy (gió): vận tốc xoay quanh trục đứng.
    if(sw){const vx=tV[v],vz=tV[v+2],k=dt*6;tV[v]=vx-vz*k;tV[v+2]=vz+vx*k}
    tPos[j]+=tV[v]*dt;tPos[j+1]+=tV[v+1]*dt;tPos[j+2]+=tV[v+2]*dt}
  tGeo.attributes.position.needsUpdate=true}
// Vòng/vệt phẳng trên sàn: vệt chém cung khi trúng (gió) và hiệu ứng chiêu Q.
const flats=[];
function flat(geo,color,x,z,rot,life,grow){let f=flats.find(f=>!f.m.visible);if(!f){f={m:new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))};f.m.rotation.x=-Math.PI/2;scene.add(f.m);flats.push(f)}
  f.m.geometry=geo;f.m.material.color.set(color);f.m.position.set(x,3,z);f.m.rotation.z=rot;f.at=time;f.life=life;f.grow=grow;f.m.visible=true;return f}
function stepFlats(){for(const f of flats){if(!f.m.visible)continue;const a=(time-f.at)/f.life;if(a>=1){f.m.visible=false;continue}
  f.m.material.opacity=1-a;const k=f.grow?.2+a*.8:1;f.m.scale.set(k,k,1)}}
const arcGeo=new T.RingGeometry(16,22,16,1,0,2.2),ringGeo=new T.RingGeometry(.9,1,48),plateGeo=new T.PlaneGeometry(1,1);
// ---------- Vật lý riêng từng hang: nước bắn (rêu), tuyết tung + dấu chân (băng), bụi mù (bụi) ----------
const KN=300,kPos=new Float32Array(KN*3).fill(-999),kV=new Float32Array(KN*4);let kNext=0;
const kGeo=new T.BufferGeometry();kGeo.setAttribute("position",new T.BufferAttribute(kPos,3));
const kMat=new T.PointsMaterial({size:4,sizeAttenuation:true,transparent:true,opacity:.85,depthWrite:false});
const kicks=new T.Points(kGeo,kMat);kicks.frustumCulled=false;scene.add(kicks);
const KICK={1:{color:"#d2722e",up:[40,40],spread:45,grav:160,life:.9,size:4},2:{color:"#f4f8ff",up:[30,40],spread:50,grav:120,life:.9,size:4},3:{color:"#c9ab82",up:[12,20],spread:24,grav:-8,life:.65,size:4},4:{color:"#a1d3d8",up:[24,32],spread:38,grav:150,life:.5,size:3}};
function kick(x,z,n,k){for(let i=0;i<n;i++){const j=kNext++%KN,a=Math.random()*6.283,s=Math.random()*k.spread;kPos.set([x,2,z],j*3);kV.set([Math.cos(a)*s,k.up[0]+Math.random()*k.up[1],Math.sin(a)*s,k.life*(.6+Math.random()*.6)],j*4)}}
let stepDist=0,stepSide=1;const prints=[];
function stepKicks(dt,ox,oz,moved){
  const biome=roomBiome(room);
  const k=KICK[biome];kicks.visible=!!k;if(!k)return;
  kMat.color.set(k.color);kMat.size=k.size;kMat.blending=biome===1?T.AdditiveBlending:T.NormalBlending;
  kMat.opacity=biome===3?.36:.85;
  if(moved&&(stepDist+=C.playerSpeed*dt)>16){stepDist=0;stepSide=-stepSide;
    kick(ox+p.x,oz+p.y+V.feet,biome===1?8:biome===2?5:6,k);
    if(biome===2)footprint(p.x-p.dy*4*stepSide,p.y+V.feet+p.dx*4*stepSide)}
  // Đàn đóm lao sát mặt đất cũng hất nước/tuyết/bụi.
  for(const f of flies)if(f.state!=="orbit"&&Math.random()<dt*(biome===3?14:7)){
    kick(ox+f.x,oz+f.y,2,k)}
  for(let i=0;i<KN;i++){const j=i*3,v=i*4;if(kPos[j+1]<-500)continue;
    if((kV[v+3]-=dt)<0||kPos[j+1]<0){kPos[j+1]=-999;continue}
    const drag=biome===3?.96:.99;kV[v]*=drag;kV[v+2]*=drag;kV[v+1]-=k.grav*dt;
    kPos[j]+=kV[v]*dt;kPos[j+1]+=kV[v+1]*dt;kPos[j+2]+=kV[v+2]*dt}
  kGeo.attributes.position.needsUpdate=true}
// Dấu chân in thẳng vào ảnh nền hang băng, giữ lại suốt lượt chơi.
function footprint(x,z){const f=floorPaint[room];if(!f)return;const c=f.c.getContext("2d");c.fillStyle="rgba(70,92,124,.55)";c.beginPath();c.ellipse(x/S,z/S,1.6,2.4,0,0,6.283);c.fill();f.tex.needsUpdate=true}
// ---------- Lá rụng: rơi lả tả, đung đưa, nằm lại trên đất rồi mờ ----------
const LN=90,leafPos=new Float32Array(LN*3).fill(-999),leafV=new Float32Array(LN*4);let leafNext=0;
const leafGeo=new T.BufferGeometry();leafGeo.setAttribute("position",new T.BufferAttribute(leafPos,3));
const leaves=new T.Points(leafGeo,new T.PointsMaterial({color:"#5f7a4a",size:4,sizeAttenuation:true}));leaves.frustumCulled=false;scene.add(leaves);
function leafDrop(x,y,z){const i=leafNext++%LN;leafPos.set([x,y,z],i*3);leafV.set([(Math.random()-.5)*30,-(20+Math.random()*20),Math.random()*6,3],i*4)}
function stepLeaves(dt,ox,oz){
  for(let i=0;i<LN;i++){const j=i*3,v=i*4;if(leafPos[j+1]<-500)continue;
    if(leafPos[j+1]>heightAt(leafPos[j]-ox,leafPos[j+2]-oz)+1){leafPos[j]+=(leafV[v]+Math.sin(time*3+i)*18)*dt;leafPos[j+1]+=leafV[v+1]*dt;leafPos[j+2]+=leafV[v+2]*dt}
    else if((leafV[v+3]-=dt)<0)leafPos[j+1]=-999;}
  leafGeo.attributes.position.needsUpdate=true;leaves.visible=hasRelief(room);leaves.material.color.set(terrainLook(room)?.leaf||"#5f7a4a");
}

// ---------- Vệt đóm trên đồng cỏ, lá xoáy và bụi tuyết từ tán cây ----------
const WN=300,wPos=new Float32Array(WN*3).fill(-999),wVel=new Float32Array(WN*4);
const wColor=new Float32Array(WN*4),wGeo=new T.BufferGeometry();
wGeo.setAttribute("position",new T.BufferAttribute(wPos,3));wGeo.setAttribute("color",new T.BufferAttribute(wColor,4));
const wMats=[0,1,2].map(n=>new T.PointsMaterial({size:[9,4,8][n],vertexColors:true,transparent:true,depthWrite:false,
  map:n===1?null:glowTex,blending:n===0?T.AdditiveBlending:T.NormalBlending}));
const wake=new T.Points(wGeo,wMats[0]);wake.frustumCulled=false;scene.add(wake);
let wNext=0,wRoom=-1;
function wakeGrain(x,y,z,dx,up,dz,life){
  const biome=roomBiome(room);
  const i=wNext++%WN,j=i*3,v=i*4;
  wPos[j]=x;wPos[j+1]=y;wPos[j+2]=z;wVel[v]=dx;wVel[v+1]=up;wVel[v+2]=dz;wVel[v+3]=life;
  wColor[v]=1;wColor[v+1]=biome===2?.96:biome===1?.06+Math.random()*.24:.72;
  wColor[v+2]=biome===2?1:biome===1?.012:.17;wColor[v+3]=biome===0?.45:.9;
}
function stepWake(dt,ox,oz){
  const biome=roomBiome(room);
  wake.visible=biome>=0&&biome<wMats.length;
  if(room!==wRoom){wRoom=room;wPos.fill(-999);if(wake.visible)wake.material=wMats[biome]}
  if(!wake.visible)return;
  if(biome<2)for(let k=0;k<flies.length;k++){
    const f=flies[k];if(f.state!=="back"||Math.random()>dt*30)continue;
    const behind=4+Math.random()*12,x=f.x-f.dx*behind,z=f.y-f.dy*behind;
    if(biome===0&&inMeadow(x,z)<0)continue;
    const phase=time*19+k*2,side=Math.cos(phase)*7,speed=biome===1?95:52;
    wakeGrain(ox+x-f.dy*side,heightAt(x,z)+(biome===1?2:18),oz+z+f.dx*side,
      f.dx*speed-f.dy*side*4,(biome===1?62:24)+Math.sin(phase)*14,f.dy*speed+f.dx*side*4,biome===1?2:.85);
  }
  for(let i=0;i<WN;i++){
    const j=i*3,v=i*4;if(wPos[j+1]<-500)continue;
    const life=wVel[v+3]-=dt;
    if(life<=0){wPos[j+1]=-999;continue}
    const drift=biome===1?Math.sin(time*10+i)*22:0,drag=Math.exp(-(biome===1?2:1.3)*dt);
    wVel[v]*=drag;wVel[v+2]*=drag;wVel[v+1]=Math.max(-38,wVel[v+1]-(biome===1?95:biome===2?110:18)*dt);
    wPos[j]+=(wVel[v]+drift)*dt;wPos[j+2]+=(wVel[v+2]+drift*.55)*dt;wPos[j+1]+=wVel[v+1]*dt;
    if(biome!==0&&wVel[v+1]<0&&wPos[j+1]<heightAt(wPos[j]-ox,wPos[j+2]-oz)+1)wPos[j+1]=-999;
    wColor[v+3]=biome===0?Math.min(.5,life*.85)*(.88+.12*Math.sin(time*9+i)):Math.min(.9,life*2);
  }
  wGeo.attributes.position.needsUpdate=wGeo.attributes.color.needsUpdate=true;
}

// ---------- Lớp phủ mặt đất: tín hiệu đòn, vạch ngắm, vệt sáng đọng ----------
const [ovC,ov]=sheet(W,H),[resC,res]=sheet(W,H);
const ovTex=new T.CanvasTexture(ovC);ovTex.colorSpace=T.SRGBColorSpace;
const overlay=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:ovTex,transparent:true,depthWrite:false,toneMapped:false}));
overlay.rotation.x=-Math.PI/2;overlay.renderOrder=5;scene.add(overlay);
function dashBand(e){
  const d=flightLength(e,e.r),s=C.realism.dash,r=e.r;
  g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(e.dy,e.dx));
  rect(0,-r,d,2*r,s.core);
  g.strokeStyle=s.rim;g.lineWidth=s.width;g.strokeRect(0,-r,d,2*r);
  rect(0,r-s.bar,d*clamp(1-e.timer/C.boss.warning,0,1),s.bar,s.rim);
  const a=Math.min(s.arrowSize,d/(s.arrows+1));
  for(let i=1;i<=s.arrows;i++){const x=i*d/(s.arrows+1);g.beginPath();g.moveTo(x-a,-a);g.lineTo(x,0);g.lineTo(x-a,a);g.stroke()}
  ring(d,0,C.boss.impactRadius,s.rim,s.width);g.restore();
}
function drawOverlay(){
  res.globalCompositeOperation="destination-out";res.fillStyle="rgba(0,0,0,.06)";res.fillRect(0,0,W,H);
  res.globalCompositeOperation="lighter";res.fillStyle="rgba(216,242,122,.22)";
  for(const f of flies)if(f.state==="back"){res.beginPath();res.arc(f.x,f.y,3,0,tau);res.fill()}
  const saved=g;g=ov;
  g.clearRect(0,0,W,H);g.drawImage(resC,0,0);
  arena.draw(g,true);
  swarmGifts.draw(g);
  if(doorOpen)for(const [dir,[dx,dy]] of Object.entries(directions)){
    const next=doorTarget(room,dir);
    if(next===null)continue;
    g.save();g.translate(W/2+dx*(W/2-52),H/2+dy*(H/2-52));g.rotate(Math.atan2(dy,dx));
    const tint=next===0?"#ffd586":cellOf(next).cleared?"#a2eaff":"#b1ff7e";
    g.globalAlpha=.87+.13*Math.sin(time*5);
    for(const delta of [0,12]){
      const x=delta+5*Math.sin(time*4);
      g.beginPath();g.moveTo(x-8,-13);g.lineTo(x+4,0);g.lineTo(x-8,13);
      g.strokeStyle="#141830";g.lineWidth=8;g.stroke();
      g.strokeStyle=tint;g.lineWidth=4;g.stroke();
    }
    g.restore();
  }
  for(const e of enemies){
    const {x,y}=e,remaining=warning||e.spawnWarning;
    if(remaining>0){ring(x,y,18+5*remaining,"#d28572",2);ring(x,y,6+12*(1-remaining),"#ffb694");continue}
    drawFoeHealth(e,x,y+16,"#ffe1c8");
    if(e.type==="shooter"&&e.phase==="warn")ring(x,y,18+5*(1-e.timer/C.shooter.warning),"#ffeba7",2);
    if(e.variant==="tetRider")tetFoes.skid(g,e);
    if(e.type==="boss"&&e.phase==="warn")dashBand(e);
    // Dơi báo bổ nhào: vạch đỏ tới chỗ sẽ lao; khổng lồ băng: vòng báo rồi sóng dậm đất.
    if(e.type==="bat"&&e.phase==="warn"){const tx=x+e.dx*(e.left||0),ty=y+e.dy*(e.left||0);g.save();g.strokeStyle="#ff6a5a";g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();g.restore();ring(tx,ty,10,"#ff6a5a",2)}
    // Quái báo đòn theo hướng khóa e.a: vạch đứt + mũi tên tới đích (sên vồ, bọ lăn, sói vồ, nhện ngắm).
    if(floor.tet&&e.type==="shooter"&&e.phase==="warn")tetFoes.sight(g,e);
    const reach={slug:floor.tet?e.left:90,beetle:260,wolf:140,spider:320}[e.type];
    if(reach&&(e.state==="warn"||e.state==="aim")){const a=e.type==="slug"&&e.tx!==undefined?Math.atan2(e.ty-y,e.tx-x):e.a,col=e.type==="spider"?"#ffd36a":"#ff6a5a",tx=x+Math.cos(a)*reach,ty=y+Math.sin(a)*reach;
      g.save();g.lineCap="round";g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.strokeStyle="rgba(0,0,0,.55)";g.lineWidth=11;g.stroke();
      g.strokeStyle=col;g.lineWidth=e.type==="spider"?4:6;g.setLineDash(e.type==="spider"?[4,7]:[12,8]);g.lineDashOffset=-time*60;g.stroke();g.setLineDash([]);
      g.translate(tx,ty);g.rotate(a);g.beginPath();g.moveTo(-16,-12);g.lineTo(0,0);g.lineTo(-16,12);g.lineWidth=6;g.stroke();g.restore();ring(x,y,20+Math.sin(time*20)*4,col,4)}
    if(e.type==="golem"){const R=C.golem?.slamRadius??110;if(e.phase==="warn"){ring(x,y,R,"#9fe7ff",2);g.fillStyle="rgba(159,231,255,.12)";g.beginPath();g.arc(x,y,R*clamp(1-e.timer/(C.golem?.warning??.8),0,1),0,tau);g.fill()}if(e.phase==="slam"&&e.slamR)ring(x,y,e.slamR,"#e6fbff",4)}
  }
  // Vòng hồi tốc biến dưới chân: đầy là dùng được.
  if(C.dash&&p.dashCd>0){g.save();g.strokeStyle="rgba(200,240,255,.7)";g.lineWidth=2;g.beginPath();g.arc(p.x,p.y+V.feet,16,-Math.PI/2,-Math.PI/2+tau*(1-p.dashCd/(C.dash.cooldown??.9)));g.stroke();g.restore()}
  if(floor.street)streetFoes.draw(g);
  for(const h of hazards){
    if(h.owner)continue;
    if(h.exhaust){tetFoes.mark(g,h);continue}
    g.save();g.translate(h.x,h.y);g.rotate(h.a);g.beginPath();
    if(h.kind==="line")g.rect(0,-h.w/2,h.len,h.w);
    else if(h.kind==="cone"){g.moveTo(0,0);g.arc(0,0,h.r,-h.w/2,h.w/2);g.closePath()}
    else g.arc(0,0,h.r,0,tau);
    // Vùng nguy hiểm: nền tối + viền sáng nhấp nháy, tô đậm dần khi sắp nổ.
    const k=h.active?1:clamp(1-h.warn/1,0,1);
    g.fillStyle="rgba(20,0,0,.35)";g.fill();g.fillStyle=h.active?"rgba(255,90,60,.75)":`rgba(255,120,80,${.18+.4*k})`;g.fill();
    g.lineWidth=5;g.strokeStyle=Math.floor(time*12)%2?"#ffd0b8":"#ff7a5a";g.stroke();g.restore();
  }
  for(const s of sparks)ring(s.x,s.y,C.boss.sparkRadius,"#fff",2);
  if(triggers.size){
    const locked=new Set();g.lineWidth=2;g.setLineDash([6,6]);
    for(const f of flies)if(f.state==="out"||f.state==="wait"){
      const dx=f.x-p.x,dy=f.y-p.y,l2=dx*dx+dy*dy;if(!l2)continue;
      let color="rgba(227,246,140,.35)";
      for(const e of enemies){
        if(warning||e.spawnWarning)continue;
        const t=clamp(((e.x-p.x)*dx+(e.y-p.y)*dy)/l2,0,1);
        if(Math.hypot(p.x+t*dx-e.x,p.y+t*dy-e.y)<=e.r){locked.add(e);color=C.aimGuide.bright}
      }
      g.strokeStyle=color;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(p.x,p.y);g.stroke();
    }
    g.setLineDash([]);
    for(const e of locked)ring(e.x,e.y,e.r+C.aimGuide.lockGap,C.aimGuide.bright,2);
  }
  g=saved;ovTex.needsUpdate=true;
}

// Nhân vật pixel 2D kiểu HD-2D: tấm sprite đứng sắc nét, tỉ lệ 1:1 chuẩn, ngả nhẹ về camera, nhận ánh sáng môi trường hài hòa.
const SPR_SCALE=1.65,SPR_TILT=-0.34;
function makeSpriteMat(map){
  const mat=new T.MeshLambertMaterial({map,alphaTest:.5,side:T.DoubleSide});
  selfLit(mat,.62);
  return mat;
}
function makeSpriteDepth(map){
  return new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.5});
}
function makeContactShadow(rx=16,rz=10,opacity=.7){
  const m=new T.Mesh(new T.PlaneGeometry(rx*2,rz*2),new T.MeshBasicMaterial({map:contactTex,transparent:true,opacity,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.y=.65;return m;
}
const bodyTemplates=new Map();
// Hair, cloth, trim and metal are shared across the body and its equipment.
const heroColors={
  den:["#c2a7d4","#454878","#f2c882","#e1d8cf"],
  suong:["#293c75","#375eaa","#9dedff","#e1f2ff"],
  gio:["#254652","#35877a","#94e1bb","#e0eadb"],
  lua:["#773d34","#934333","#ffb153","#68778c"],
  kysu:["#b85f38","#a87949","#6ad1cc","#35495c"],
  ninja:["#4f325c","#473253","#b88bd3","#766487"],
  cung:["#714a34","#557448","#c7a767","#594c35"],
  hon:["#969bc9","#545080","#9ae2de","#b4adc9"],
  kim:["#a87d46","#64804b","#e8bd63","#e5d2ab"],
  nguyet:["#533444","#873a53","#f5beb5","#d3a166"],
  mech:["#415e68","#a85e43","#7de3d9","#95a2ab"],
  smith:["#4a3222","#8f3328","#ffb85c","#5c3d28"],
  librarian:["#b9c1d6","#244963","#8fe6ff","#d4a652"],
  quest:["#d4a652","#8c1f36","#f0cc75","#9ca8b5"],
  gardener:["#754829","#397845","#9cff8a","#d9b35f"],
  walker:["#3f2b4d","#583470","#ffd275","#c99b49"]
};

function sculptHero(id){
  const [hair,cloth,accent,trim]=heroColors[id],robot=id==="mech";
  const ink="#332938",skin="#efc1a0",leather="#69483c",brass="#d29954";
  const colors=new Map(),parts=[],unit=robot?2.6:2.25,W=40,H=40,D=28;
  let cells=new Map();
  const index=(x,y,z)=>(y*D+z+14)*W+x+20;
  function put(x,y,z,c){
    if(x>=-20&&x<20&&y>=0&&y<H&&z>=-14&&z<14)cells.set(index(x,y,z),c);
  }
  function box(x,y,z,w,h,d,c){
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++)put(x+i,y+j,z+k,c);
  }
  function round(x,y,z,rx,ry,rz,c){
    for(let i=-rx;i<=rx;i++)for(let j=-ry;j<=ry;j++)for(let k=-rz;k<=rz;k++)
      if((i/(rx+.35))**2+(j/(ry+.35))**2+(k/(rz+.35))**2<=1)put(x+i,y+j,z+k,c);
  }
  function rod(a,b,c){
    const steps=Math.max(...a.map((v,i)=>Math.abs(v-b[i])),1);
    for(let n=0;n<=steps;n++)put(...a.map((v,i)=>Math.round(v+(b[i]-v)*n/steps)),c);
  }
  function finish(joint,x,y,z){
    for(const [op,a,b,c,d,e,f,color] of window.heroSculpts?.[id]?.[joint]||[]){
      if(op==="ell")round(a,b,c,d,e,f,color);
      else if(op==="box")box(a,b,c,d,e,f,color);
      else rod([a,b,c],[d,e,f],color);
    }
    const at=(i,j,k)=>i>=0&&i<W&&j>=0&&j<H&&k>=0&&k<D?cells.get(index(i-20,H-1-j,k-14)):null;
    const geom=voxelMesh(W,H,D,at,(i,j,k)=>{
      const hex=at(i,j,k);
      if(!colors.has(hex)){const c=new T.Color(hex);colors.set(hex,[c.r,c.g,c.b])}
      return colors.get(hex);
    },unit);
    geom.scale(1,1/VOX_TALL,1);
    const pivot=new T.Vector3(x*unit,y*unit,z*unit);
    geom.translate(-pivot.x,-pivot.y,-pivot.z);
    parts.push({joint,geom,pivot});cells=new Map();
  }
  for(const sign of [-1,1]){
    round(sign*3,5,0,2,4,2,robot?trim:leather);
    round(sign*3,2,1,3,2,3,robot?cloth:ink);
    box(sign*3-1,3,3,3,1,1,robot?accent:brass);
    finish(sign<0?"legR":"legL",sign*3,8,0);
  }
  round(0,12,0,6,6,4,cloth);
  if(["den","suong","hon","kim","nguyet"].includes(id)){
    for(let y=6;y<=13;y++)round(0,y,0,7-Math.floor((y-6)/3),1,4, y===7?accent:cloth);
    box(-2,8,4,4,6,1,trim);
  }
  round(0,16,0,7,3,4,robot?trim:cloth);
  box(-5,11,3,11,2,2,leather);box(-1,11,5,3,2,1,brass);
  box(-3,16,3,7,2,2,trim);box(0,15,5,2,2,1,accent);
  if(id==="cung"||id==="kysu"||robot){
    round(0,14,-4,4,5,2,leather);
    for(const x of [-2,1]){box(x,16,-5,1,6,1,brass);put(x,21,-5,trim)}
  }
  finish("body",0,10,0);
  round(0,23,0,8,7,6,robot?trim:hair);
  if(robot){
    round(0,23,4,7,4,3,ink);box(-4,23,7,9,2,1,accent);
    rod([3,28,0],[5,34,0],trim);round(5,34,0,1,1,1,brass);
  }else{
    round(0,22,2,6,5,5,skin);
    for(const x of [-3,2]){box(x,22,7,2,2,1,ink);put(x,23,7,"#fff0dd")}
    put(0,20,7,"#a96561");
    round(0,27,0,8,4,6,hair);
    for(const x of [-6,6])round(x,24,2,2,3,3,hair);
    rod([-4,26,5],[0,24,6],hair);rod([0,26,5],[3,25,6],hair);
    if(["den","gio","ninja","nguyet"].includes(id)){
      round(-5,22,-5,3,5,3,hair);round(-6,17,-5,2,3,2,hair);box(-7,15,-4,3,2,2,accent);
    }
    if(id==="suong"){
      round(0,28,0,11,1,8,cloth);
      for(let i=0;i<8;i++)round(Math.floor(i/3),29+i,0,Math.max(1,6-i),1,Math.max(1,5-i),i===1?trim:cloth);
      round(-4,30,4,1,1,1,accent);
    }else if(id==="lua"){
      round(0,27,0,9,5,7,trim);box(-6,25,5,13,2,2,ink);
      round(0,32,-1,2,3,5,cloth);box(-1,26,6,3,3,1,brass);
    }else if(id==="kim"||id==="cung"){
      round(0,28,-1,9,4,6,cloth);round(0,27,2,9,1,6,cloth);
      rod([4,29,1],[8,33,0],accent);
    }else if(id==="kysu"){
      for(const x of [-6,6])round(x,29,-2,3,3,3,hair);
      box(-6,26,5,13,2,2,leather);
      for(const x of [-4,2]){box(x,25,6,4,3,2,brass);box(x+1,26,8,2,1,1,accent)}
    }else if(id==="ninja"){
      round(0,20,3,6,2,4,cloth);rod([4,20,-2],[9,18,-6],accent);
    }else if(id==="nguyet"){
      box(-5,28,3,11,2,2,trim);
      for(const x of [-5,0,5])rod([x,29,4],[x,32,4],trim);
      put(0,29,5,"#ef6376");
    }else if(id==="hon")round(-5,27,-2,3,3,3,trim);
    else if(id==="smith"){
      round(0,19,5,5,2,3,hair);box(-4,17,5,9,2,2,hair);
    }else if(id==="librarian"){
      round(0,28,-1,9,4,7,cloth);
      for(const x of [-4,1]){box(x,21,7,3,3,1,brass);put(x+1,22,7,accent)}
      box(-1,22,7,2,1,1,brass);
    }else if(id==="quest"){
      round(0,27,0,9,5,7,trim);box(-6,25,5,13,2,2,ink);
      round(0,32,-1,2,3,5,cloth);box(-1,26,6,3,3,1,brass);
    }else if(id==="gardener"){
      round(0,28,0,12,1,10,trim);round(0,30,0,7,3,6,trim);round(0,29,0,8,1,7,cloth);
    }else if(id==="walker"){
      round(0,28,-1,9,3,7,cloth);rod([4,29,0],[8,34,-2],accent);
    }
    if(id==="den"||id==="gio"||id==="hon"||id==="nguyet"){
      const streak=id==="den"?"#e3cced":id==="gio"?"#527c82":id==="hon"?"#c3c6df":"#805365";
      rod([-5,28,4],[-3,30,2],streak);rod([-3,30,2],[1,30,-2],streak);
      round(-5,26,4,2,2,2,hair);rod([-4,26,6],[-2,24,7],hair);
    }
    if(id==="den"){
      round(-6,29,-3,2,2,2,"#826295");round(-3,29,-5,2,2,2,"#826295");
      put(-5,30,-4,brass);
    }
  }
  finish("head",0,18,0);
  for(const sign of [-1,1]){
    const x=sign*7;
    round(x,15,0,3,3,3,robot||id==="lua"?trim:cloth);
    round(x,12,1,2,3,2,cloth);round(x,10,2,2,2,2,robot?trim:skin);
    if(sign===-1){
      if(id==="den"){
        rod([x,11,4],[x-4,12,4],brass);rod([x-4,12,4],[x-4,9,4],brass);
        round(x-4,7,4,3,3,2,brass);box(x-6,6,6,4,3,1,"#ffe492");box(x-4,6,7,1,3,1,brass);
      }else if(id==="lua"){
        round(x-2,12,4,4,6,2,brass);round(x-2,12,5,3,5,2,cloth);rod([x-2,9,7],[x-2,14,7],accent);
      }else if(id==="cung"){
        const bow=[[x-2,5,3],[x-5,9,5],[x-5,15,5],[x-2,19,3]];
        for(let i=1;i<bow.length;i++)rod(bow[i-1],bow[i],brass);rod(bow[0],bow[3],trim);
      }else if(id==="suong"||id==="hon"){
        box(x-3,3,3,2,19,2,leather);round(x-2,23,3,3,3,3,accent);put(x-2,25,4,"#f2ffff");
      }else if(id==="kim"){
        round(x-2,9,4,3,3,3,"#63b688");box(x-3,12,3,3,2,2,brass);
      }else if(id==="gio"||id==="ninja"||id==="nguyet"){
        const length=id==="ninja"?5:10;box(x-2,11,4,5,1,2,brass);
        for(let i=0;i<length;i++)box(x-1-Math.floor(i/4),12+i,4,2,1,1,id==="nguyet"?accent:trim);
      }else if(id==="kysu"||robot){
        box(x-2,8,3,2,8,2,trim);box(x-3,16,3,1,2,2,trim);box(x,16,3,1,2,2,trim);
      }else if(id==="smith"){
        box(x-2,6,3,2,12,2,leather);box(x-4,17,2,6,4,4,"#8a96a3");
      }else if(id==="librarian"){
        box(x-4,9,3,6,6,3,leather);box(x-3,10,5,4,4,1,accent);
      }else if(id==="quest"){
        box(x-2,11,4,5,1,2,brass);for(let i=0;i<11;i++)box(x-1,12+i,4,2,1,1,trim);
      }else if(id==="gardener"){
        box(x-4,7,3,6,5,5,leather);round(x-1,12,5,3,2,3,accent);
      }else if(id==="walker"){
        rod([x,11,4],[x-4,12,4],brass);round(x-4,8,4,3,3,2,brass);box(x-6,7,6,4,3,1,"#ffe492");
      }
    }
    finish(sign<0?"armR":"armL",x,17,0);
  }
  return parts;
}
// ---------- V2 Upgraded Lantern Keeper (den) 8-Directional Elevated 3/4 HD-2D Pixel Sprite System ----------
// Preserves V1 (sculptHero("den") & assets/pixel/v4/hero7_den_*.png) AND previous V2 sprites completely intact.
// Toggleable via ?den_v1=1, ?den_v2_prev=1, or debug3d.setDenVersion("v1"|"v2_prev"|"v2").
let DEN_V2_MODE=keeperVariant||!window.keeperMesh?initialKeeperMode:"blender";
const denV2Assets={idle:null,walk:null,idle3q:null,walk3q:null,idle3qEm:null,walk3qEm:null,ffFrames:[],ready:false};
const denContactTex=(()=>{
  const [c,x]=sheet(64,64);
  const r=x.createRadialGradient(32,32,2,32,32,30);
  r.addColorStop(0,"rgba(8,10,20,.82)");
  r.addColorStop(.42,"rgba(8,10,20,.46)");
  r.addColorStop(.78,"rgba(8,10,20,.14)");
  r.addColorStop(1,"rgba(8,10,20,0)");
  x.fillStyle=r;x.fillRect(0,0,64,64);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
})();
function makeDenV2PrevMat(map){
  const mat=new T.MeshLambertMaterial({map,alphaTest:.5,side:T.DoubleSide});
  mat.emissive.setScalar(.44);
  mat.customProgramCacheKey=()=>"den_v2_clamped_hd2d";
  mat.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader
      .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;")
      .replace("#include <opaque_fragment>","outgoingLight=min(outgoingLight,diffuseColor.rgb*1.12);\n#include <opaque_fragment>");
  };
  return mat;
}
function makeDenV2Mat(map,emissiveMap){
  // Separates emissive glow (lantern core via emissiveMap) from base albedo, fixes edge-on sun normal,
  // and preserves sprite colors cleanly across dark Royal Castle and bright Snow Cavern.
  const mat=new T.MeshLambertMaterial({
    map,emissiveMap,emissive:new T.Color("#ffffff"),emissiveIntensity:.68,
    alphaTest:.5,side:T.DoubleSide
  });
  mat.customProgramCacheKey=()=>"den_v2_3q_emissive_hd2d";
  mat.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace(
      "#include <beginnormal_vertex>",
      "vec3 objectNormal = normalize(vec3(0.0, 0.84, 0.54));"
    );
    sh.fragmentShader=sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      "vec3 denLitDiff = clamp(outgoingLight - totalEmissiveRadiance, diffuseColor.rgb * 0.44, diffuseColor.rgb * 1.04);\n outgoingLight = denLitDiff + totalEmissiveRadiance;\n#include <opaque_fragment>"
    );
  };
  return mat;
}

function denV2PrevBody(compact=false){
  const idleT=texOf(compact?img.den24_keeper:denV2Assets.idle),walkT=compact?idleT:texOf(denV2Assets.walk);
  idleT.repeat.set(1/4,1/8);walkT.repeat.set(compact?1/4:1/6,1/8);
  idleT.wrapS=idleT.wrapT=walkT.wrapS=walkT.wrapT=T.ClampToEdgeWrapping;
  const SW=compact?48:62,SH=compact?64:82;
  const geo=new T.PlaneGeometry(SW,SH);
  geo.translate(0,SH*(.5-3.5/64),0);
  const mat=makeDenV2PrevMat(idleT);
  const depthMat=makeSpriteDepth(idleT);
  const spr=new T.Mesh(geo,mat);
  spr.rotation.x=compact?-.97:SPR_TILT;spr.castShadow=true;spr.customDepthMaterial=depthMat;
  const model=new T.Group();
  model.add(spr);
  const updateV2=(yaw,moving,walkClk,t)=>{
    const norm=((yaw/(Math.PI*2))%1+1)%1;
    const dirIdx=Math.round(norm*8)%8;
    const tex=moving?walkT:idleT,cols=moving&&!compact?6:4;
    if(mat.map!==tex){mat.map=tex;depthMat.map=tex;mat.needsUpdate=true;depthMat.needsUpdate=true}
    const f=moving?Math.floor(walkClk*10)%cols:compact?0:Math.floor(t*4.5)%cols;
    tex.offset.set(f/cols,1-(dirIdx+1)/8);
    return {tex,cols,dirIdx,f};
  };
  Object.assign(model,{parts:[],mat,spr,idleT,walkT,depthMat,updateV2,isDenV2:true,isDenV2Prev:true,base:"hero7_den",volumetric:false,sprH:76});
  return model;
}
function denV2Body(){
  if(DEN_V2_MODE==="v2_prev"||!denV2Assets.idle3q||!denV2Assets.walk3q)return denV2PrevBody();
  const setupSheet=(imgSrc,cols)=>{
    const t=texOf(imgSrc);
    t.repeat.set(1/cols,1/8);
    t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
    return t;
  };
  const idleT=setupSheet(denV2Assets.idle3q,4),walkT=setupSheet(denV2Assets.walk3q,6);
  const idleEmT=setupSheet(denV2Assets.idle3qEm,4),walkEmT=setupSheet(denV2Assets.walk3qEm,6);
  // Exact 1:1 square-pixel camera-pitch aspect compensation for the elevated 53.6° camera:
  // Tilted -0.24 rad (~13.8°) keeps head cleanly in front of north walls/pillars while SH/(cos(camPitch-tilt))
  // restores exact 1:1 square texel density with zero vertical squashing or dropped pixel rows.
  const CAM_PITCH=Math.atan2(CAM_H,CAM_B),DEN_TILT=-.24;
  const WORLD_PER_PX=1.18; // exact 1:1 square aspect matching V1 hero & castle/snow world scale at zoom 0.72
  const SW=48*WORLD_PER_PX;
  const SH=(64*WORLD_PER_PX)/Math.cos(CAM_PITCH-Math.abs(DEN_TILT));
  const geo=new T.PlaneGeometry(SW,SH);
  geo.translate(0,SH*(.5-5.8/64),0); // exact foot sole pivot at y=0
  const mat=makeDenV2Mat(idleT,idleEmT);
  const spr=new T.Mesh(geo,mat);
  spr.rotation.x=DEN_TILT;
  spr.castShadow=false; // Volumetric silhouette proxy below casts natural soft 3D shadow instead of an edge-on line!
  const model=new T.Group();
  model.add(spr);

  // Invisible volumetric shadow-only proxy so directional sunlight casts a natural grounded 3D shadow
  const shProxyMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  const shBody=new T.Mesh(new T.CylinderGeometry(7.2,10.5,34,10),shProxyMat);
  shBody.position.set(0,17,-1);shBody.castShadow=true;shBody.userData.aux=true;
  const shHead=new T.Mesh(new T.SphereGeometry(8.5,10,8),shProxyMat);
  shHead.position.set(0,39,-1.5);shHead.castShadow=true;shHead.userData.aux=true;
  model.add(shBody,shHead);

  // Two-tier ground contact shadow (soft wide penumbra + crisp boot-core anchor)
  const shOuter=new T.Mesh(new T.PlaneGeometry(34,21),new T.MeshBasicMaterial({map:denContactTex,transparent:true,opacity:.84,depthWrite:false}));
  shOuter.rotation.x=-Math.PI/2;shOuter.position.set(0,.55,-1.5);shOuter.renderOrder=2;shOuter.userData.aux=true;
  const shCore=new T.Mesh(new T.PlaneGeometry(19,11),new T.MeshBasicMaterial({map:denContactTex,transparent:true,opacity:.62,depthWrite:false}));
  shCore.rotation.x=-Math.PI/2;shCore.position.set(0,.62,-1);shCore.renderOrder=3;shCore.userData.aux=true;
  model.add(shOuter,shCore);

  const updateV2=(yaw,moving,walkClk,t)=>{
    const norm=((yaw/(Math.PI*2))%1+1)%1;
    const dirIdx=Math.round(norm*8)%8;
    const tex=moving?walkT:idleT,emTex=moving?walkEmT:idleEmT,cols=moving?6:4;
    if(mat.map!==tex){mat.map=tex;mat.emissiveMap=emTex;mat.needsUpdate=true}
    const f=moving?Math.floor(walkClk*10)%cols:Math.floor(t*4.5)%cols;
    const ox=f/cols,oy=1-(dirIdx+1)/8;
    tex.offset.set(ox,oy);emTex.offset.set(ox,oy);
    return {tex,emTex,cols,dirIdx,f};
  };
  Object.assign(model,{parts:[],mat,spr,idleT,walkT,idleEmT,walkEmT,updateV2,isDenV2:true,isDenV2Prev:false,base:"hero7_den",volumetric:false,sprH:76});
  return model;
}
window.debug3d.setDenVersion=v=>{
  DEN_V2_MODE=["blender","compact","v1","v2_prev"].includes(v)?v:"v2";
  if(heroId==="den")setHero("den");
};
window.debug3d.denV2Status=()=>({mode:DEN_V2_MODE,ready:denV2Assets.ready,active:!!hero?.isDenV2,isPrev:!!hero?.isDenV2Prev});

// Mỗi đỉnh voxel gắn cứng vào đúng một xương của bộ xương Blender.
// Thân và nét mặt dùng chung skeleton, chỉ đổi hình học mặt khi đổi cảm xúc.
const keeperScale=2.2;
function keeperTemplate({colors,xyz,weights,triangles}){
  const palette=colors.map(hex=>{
    const glass=["#fffdd2","#ffdf4a","#ff9c16","#83ffff"].includes(hex);
    return new T.Color(hex).multiplyScalar(glass?2.4:1);
  });
  const templates={};
  for(const [key,faces] of Object.entries(triangles)){
    const count=faces.length/4*3;
    const pos=new Float32Array(count*3),rgb=new Float32Array(pos.length);
    const indices=new Uint16Array(count*4),strength=new Float32Array(count*4);
    let n=0;
    for(let i=0;i<faces.length;i+=4){
      const color=palette[faces[i]];
      for(let j=1;j<=3;j++){
        const v=faces[i+j];
        indices[n*4]=weights[v];strength[n*4]=1;
        color.toArray(rgb,n*3);
        for(let k=0;k<3;k++)pos[n*3+k]=xyz[v*3+k]*keeperScale;
        n++;
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute("position",new T.BufferAttribute(pos,3));
    geom.setAttribute("color",new T.BufferAttribute(rgb,3));
    geom.setAttribute("skinIndex",new T.BufferAttribute(indices,4));
    geom.setAttribute("skinWeight",new T.BufferAttribute(strength,4));
    geom.computeVertexNormals();
    templates[key]=geom;
  }
  return templates;
}
function keeperModel(id,mat){
  const data=id==="hon"?window.honMesh:id==="cung"?window.cungMesh:id==="lua"?window.luaMesh:id==="kysu"?window.kysuMesh:id==="kim"?window.kimMesh:id==="nguyet"?window.nguyetMesh:id==="ninja"?window.ninjaMesh:id==="gio"?window.gioMesh:id==="suong"?window.suongMesh:window.keeperMesh;
  const key=id+"_blender";
  if(!bodyTemplates.has(key))bodyTemplates.set(key,keeperTemplate(data));
  const templates=bodyTemplates.get(key);
  const m=new T.Group(),joints={},parts=[];
  const aliases={spine:"body","upper_arm.R":"armR","upper_arm.L":"armL","thigh.R":"legR","thigh.L":"legL"};
  const positions=data.bones.map(([,,x,y,z])=>new T.Vector3(x,y,z).multiplyScalar(keeperScale));
  data.bones.forEach(([name,parent],i)=>{
    const bone=new T.Bone();
    bone.name=name;bone.userData.anim=aliases[name]||name;
    bone.position.copy(positions[i]);
    if(parent>=0)bone.position.sub(positions[parent]);
    (parts[parent]||m).add(bone);
    joints[name]=bone;
    parts.push(bone);
  });
  m.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(parts);
  if(!mat){mat=new T.MeshLambertMaterial({vertexColors:true});selfLit(mat,.55)}
  function skin(geometry){
    const mesh=new T.SkinnedMesh(geometry,mat);
    mesh.bind(skeleton);
    mesh.castShadow=true;mesh.frustumCulled=false;
    m.add(mesh);
    return mesh;
  }
  skin(templates.body);
  const clips={};
  const takes=id==="hon"?["idle","walk","pulse","sweep","summon","dream","observe","dash"]:
    id==="cung"?["idle","walk","shoot","volley","dash","listen","whistle"]:
    id==="lua"?["idle","walk","salute","bash","sweep","guard","dash","blush"]:
    id==="kysu"?["idle","walk","lead","echo","dance","tune","flash","dash"]:
    id==="kim"?["idle","walk","pump","flick","flash","dash","study","oops","reload"]:
    id==="nguyet"?["summon","idle","walk","reap","return","flash","dash","laugh","bow"]:
    id==="ninja"?["walk","flash","dash","throw","backhand","groom","stretch","decoy"]:id==="gio"?["walk","flash","dash","cut","rise"]:["walk","flash","dash"];
  for(const key of takes){
    const {names,frames,fps}=data[key];
    clips[key]={frames,fps,cellOffsets:data[key].cellOffsets,bones:names.map(name=>joints[name])};
  }
  m.keeper={id,skill:id==="hon"?"summon":id==="cung"?"rain":id==="lua"?"shield":id==="kim"?"poison":id==="nguyet"?"moon":id==="ninja"?"stealth":id==="gio"?"wind":id==="suong"?"ice":"flash",joints,skeleton,templates,face:skin(templates.calm),axis:new T.Vector3(),
    hipHeight:joints.pelvis.position.y,clips};
  if(id==="kysu"){
    m.keeper.skill="mech";
    m.keeper.shell=skin(templates.pilot);
    m.keeper.links=Array.from({length:7},(_,i)=>{
      const light=joints["link"+i];
      return {light,z:light.position.z};
    });
    m.keeper.signal=new T.Vector3();
  }
  if(id==="cung")m.keeper.nock=new T.Vector3();
  if(joints.cell)m.keeper.socket=joints.cell.position.clone();
  if(data.tip){
    const tip=new T.Object3D();
    tip.position.fromArray(data.tip).multiplyScalar(keeperScale);
    joints.lantern.add(tip);
    m.keeper.blade={tip,world:new T.Vector3(),history:[],rotation:new T.Euler(),
      from:new T.Quaternion(),to:new T.Quaternion()};
  }
  return Object.assign(m,{mat,parts,base:"hero7_"+id,volumetric:true,sprH:88});
}
function windMood(m,t){
  if(m===hero){
    if(mode==="lose")return "puff";
    if(time-p.hurtAt<.24)return "hurt";
    if(time-p.hurtAt<1.28)return "puff";
    const cast=skillFx.find(f=>f.kind==="wind"&&f.at>=p.dashAt);
    if(cast&&time-cast.at<.78)return time-cast.at<.36?"gust":"smirk";
    if(p.dashT>0)return "dash";
    if(p.swordCut&&time-p.swordCut.at<p.swordCut.duration)return p.swordCut.key==="rise"?"smirk":"focused";
    if(p.sitting)return "whistle";
    if(mode==="win")return "grin";
    if(!room&&heroWalk<.05){
      const beat=t%8;
      if(beat>6.4)return "challenge";
      if(beat>4.8)return "smirk";
    }
  }else{
    if(mode==="dialog"&&dialog?.speaker?.id==="gio"){
      const mood=portraitCtrl.mood;
      if(mood==="shy")return "puff";
      if(portraitCtrl.talking&&Math.sin(performance.now()*.025)>.38)return "talk";
      return ({smirk:"challenge",happy:"grin"})[mood]||mood;
    }
    const state=m.userData.life?.state;
    if(state==="Practice")return t%2.4<1.08?"focused":t%2.4<1.8?"grin":"challenge";
    if(state==="Work")return t%5>3.5?"puff":"focused";
    const mood=({React:"challenge",Interact:"smirk",Socialize:"grin",Rest:"whistle"})[state];
    if(mood)return mood;
  }
  return (t+.4)%3.12<.14?"blink":"calm";
}
function catActivity(m,t,moving,pose){
  const rig=m.keeper;
  const idle=mode==="play"&&!moving&&m!==cloneFig&&(m===hero?
    !p.sitting&&pose!==9&&heroWalk<.05&&!triggers.size&&!(p.dashT>0||p.stealthT>0)&&
    time-(p.hurtAt??-9)>.4&&time-(p.swordCut?.at??-9)>.5:
    ["Rest","Idle","Work"].includes(m.userData.life?.state));
  if(!idle||t<rig.lastTime){
    rig.nextTrick=rig.trick=null;
  }
  rig.lastTime=t;
  if(!idle)return;
  rig.nextTrick??=t+4+Math.random()*3;
  if(t>=rig.nextTrick&&!rig.trick){
    const key=rig.lastTrick?(rig.lastTrick==="groom"?"stretch":"groom"):(Math.random()<.5?"groom":"stretch");
    rig.trick={key,at:t,duration:key==="groom"?1.75:1.95};
    rig.lastTrick=key;
  }
  if(rig.trick&&t-rig.trick.at>=rig.trick.duration){
    rig.trick=null;
    rig.nextTrick=t+6+Math.random()*5;
  }
}
function ninjaMood(m,t){
  const trick=m.keeper.trick;
  if(trick){
    const phase=(t-trick.at)/trick.duration;
    if(phase>.12&&phase<.84)return trick.key==="groom"?"cat":phase<.49?"meditate":"happy";
  }
  const blink=(t+.16)%3.25<.14;
  if(m===hero){
    if(mode==="lose")return "sad";
    if(time-p.hurtAt<.25)return "hurt";
    if(p.dashT>0)return "dash";
    if(p.stealthT>0)return p.stealthT>skill.duration-.18?"meditate":"vanish";
    if(time-p.swordCut?.at<p.swordCut?.sweep)return p.swordCut.key==="backhand"?"smirk":"focused";
    if(p.sitting)return "cat";
    if(mode==="win")return "happy";
    if(!room&&heroWalk<.05&&t%9>6)return t%9>8?"smirk":"peek";
  }else{
    if(m===cloneFig){
      const frame=m.userData.decoyPhase*(ninjaMesh.decoy.frames.length-1);
      let mood="calm";
      for(const [at,key] of ninjaMesh.decoy.expressions){
        if(at>frame)break;
        mood=key;
      }
      return mood;
    }
    if(mode==="dialog"&&dialog?.speaker===m.userData.life){
      if(blink)return "blink";
      return ({happy:"cat",excited:"startled",calm:"peek"})[portraitCtrl.mood]||portraitCtrl.mood;
    }
    const h=m.userData.life;
    if(h?.state==="Rest")return "meditate";
    if(h?.state==="React")return h.emoteUntil-hubClock>1.48?"startled":"peek";
    if(!blink)return ({Practice:"focused",Work:h?.act?.[5],Socialize:"cat",Interact:"smirk"})[h?.state]||"calm";
  }
  return blink?"blink":"calm";
}
function keeperMood(m,t){
  if(m.keeper.id==="ninja")return ninjaMood(m,t);
  if(m.keeper.id==="gio")return windMood(m,t);
  const witch=m.keeper.id==="suong";
  const blink=witch?(t+1)%3.6<.17:(t+1.1)%2.75<.21;
  if(m===hero){
    if(mode==="lose")return "sad";
    if(time-p.hurtAt<.32)return "hurt";
    if(p.dashT>0)return "focused";
    if(skillFx.some(f=>f.kind===m.keeper.skill&&time-f.at<(witch?1.32:.65)))return witch?"frost":"excited";
    if(triggers.size)return "focused";
    if(p.sitting)return witch?"doze":"happy";
    if(heroLift>.22)return "smirk";
  }else if(mode==="dialog"&&dialog?.speaker?.id===m.keeper.id){
    if(witch&&(!portraitCtrl.talking||Math.sin(performance.now()*.018)<=.2)){
      return ({shy:"bashful",happy:"delight",focused:"reading"})[portraitCtrl.mood]||portraitCtrl.mood;
    }
    return portraitCtrl.talking&&Math.sin(performance.now()*.018)>.2?"talk":portraitCtrl.mood;
  }else if(witch){
    const state=m.userData.life?.state;
    if(state==="Rest")return "doze";
    if(blink)return "blink";
    if(state==="React")return m.userData.life.emoteUntil-hubClock>1.55?"startle":"bashful";
    return ({Work:"reading",Practice:"frost",Interact:"bashful",Socialize:"delight"})[state]||"calm";
  }else if(m.userData.life?.state==="Socialize")return "happy";
  return blink?"blink":"calm";
}
function keeperClip(rig,key,t,amount,legsOnly=false,upperOnly=false){
  const {frames,bones,fps}=rig.clips[key];
  const frame=key==="walk"||key==="idle"?t*fps%frames.length:clamp(t,0,1)*(frames.length-1);
  const i=Math.floor(frame),k=frame-i;
  const a=frames[i],b=frames[(i+1)%frames.length];
  const value=n=>a[n]+(b[n]-a[n])*k;
  const offsets=rig.clips[key].cellOffsets;
  if(offsets){
    const start=offsets[i],end=offsets[Math.min(i+1,offsets.length-1)];
    for(let axis=0;axis<3;axis++){
      const value=start[axis]+k*(end[axis]-start[axis]);
      rig.joints.cell.position.setComponent(axis,rig.socket.getComponent(axis)+value*keeperScale*amount);
    }
  }
  const hip=rig.joints.pelvis.position;
  if(!upperOnly)hip.y+=(rig.hipHeight+value(0)*keeperScale-hip.y)*amount;
  bones.forEach((bone,index)=>{
    const cloth=/^(cape|hem\.|pony|ear|fur)/.test(bone.name);
    const leg=/^(thigh|shin|foot)\./.test(bone.name);
    if(legsOnly&&!cloth&&!leg||upperOnly&&(leg||rig.id==="ninja"&&bone.name.startsWith("hem.")))return;
    const r=bone.rotation,n=index*3+1;
    if(rig.blade){
      // Blender XYZ (trục cố định) thành YZX nội tại sau đổi hệ tọa độ.
      // Nội suy cung ngắn để cổ tay không lật khi góc vượt qua ±π.
      const {rotation,from,to}=rig.blade;
      from.setFromEuler(rotation.set(a[n],a[n+1],a[n+2],"YZX"));
      to.setFromEuler(rotation.set(b[n],b[n+1],b[n+2],"YZX"));
      bone.quaternion.slerp(from.slerp(to,k),amount);
      return;
    }
    r.set(r.x+(value(n)-r.x)*amount,r.y+(value(n+1)-r.y)*amount,r.z+(value(n+2)-r.z)*amount,rig.shell?"YZX":"XZY");
  });
}
function gunPoseWeight(){
  if(!p.swordCut||p.swordCut.at<p.dashAt||p.dashT>0||p.sitting)return 0;
  const age=time-p.swordCut.at;
  const fade=clamp((p.swordCut.duration-age)/.11,0,1);
  return age<0?0:fade*fade*(3-2*fade);
}
function poseEngineer(m,t,moving,pose){
  const rig=m.keeper,{joints:b,templates,axis}=rig,h=m.userData.life;
  const player=m===hero,walk=player?heroWalk:Number(moving);
  const power=player&&p.mechT>0,suit=player&&(room>0||power);
  rig.shell.geometry=suit?templates.armor:templates.pilot;
  rig.links.forEach(({light,z},i)=>{
    const ready=player?flies[i]?.state==="orbit":h?.state!=="Work"||(t*5)%10<i+1;
    light.position.z=z-(ready?0:.82*keeperScale);
  });
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(m.rotation.y),0,Math.sin(m.rotation.y)),suit?-.22:-.16);
  keeperClip(rig,"idle",t,1);
  if(walk>.001)keeperClip(rig,"walk",player?walkClock*1.52:t*1.27,walk);
  let mood=moving?"grin":"curious";
  function explore(beat){
    // Mắt liếc trước, đầu xoay theo rồi nghiêng về phía vừa phát hiện.
    const u=beat%4.8,side=u<2.4?-1:1,v=u%2.4;
    const lean=Math.sin(Math.PI*clamp((v-.1)/1.96,0,1));
    b.head.rotation.y+=side*.42*lean;
    b.head.rotation.z-=side*.18*lean;
    b.head.rotation.x-=.12*lean;
    mood=v<.47?(side<0?"left":"right"):v<1.02?"curious":v<1.62?"wonder":v<2?"glee":"grin";
  }
  function play(key,u){
    const w=clamp(Math.min(u,1-u)*8,0,1);
    keeperClip(rig,key,u,w*w*(3-2*w),false,walk>.1);
  }
  function dance(beat){
    const u=beat/1.84;
    if(u<1){play("dance",u);mood=u<.38?"glee":u<.7?"wink":"beat"}
  }
  function tune(beat){
    const u=beat/1.4;
    if(u<1){play("tune",u);mood=u<.28?"focused":u<.56?"oops":u<.8?"wonder":"glee"}
  }
  if(player){
    const dash=time-p.dashAt,shot=p.swordCut,age=time-shot?.at;
    const charge=power?skill.duration-p.mechT:Infinity;
    if(mode==="lose"||pose===9)mood="sad";
    else if(p.sitting)mood=t%5<3?"sleep":"happy";
    else if(dash>=0&&dash<.33){play("dash",dash/.33);mood="focused"}
    else{
      if(charge<1.12)play("flash",charge/1.12);
      if(age>=0&&age<shot.duration&&shot.at>=p.dashAt){
        play(shot.key,age/shot.duration);
        mood=shot.key==="lead"?"focused":"wink";
      }else if(!power&&!moving&&!triggers.size){
        const beat=Math.max(0,time-idleSince)%9;
        if(beat<4.8)explore(beat);
        else if(beat<6.7)tune(beat-4.8);
        else dance(beat-6.7);
      }
      if(power){
        const k=clamp(Math.min(charge*3,p.mechT*4),0,1);
        b["vent.L"].rotation.z-=.49*k;
        b["vent.R"].rotation.z+=.49*k;
        for(const side of [".R",".L"])b["rotor"+side].rotateZ((side===".R"?1:-1)*charge*5);
        mood=charge<.27?"beat":charge<1.2?"overdrive":charge<1.65?"glee":"grin";
      }
    }
    if(time-p.hurtAt<.21)mood="hurt";
    if(mode==="win")mood="happy";
  }else if(h&&mode==="dialog"&&dialog?.speaker===h){
    mood=portraitCtrl.talking&&Math.sin(performance.now()*.026)>.32?"talk":portraitCtrl.mood;
  }else if(h&&!moving){
    const beat=h.duration-h.timer;
    if(h.state==="Practice"||h.state==="Socialize")dance(beat%3);
    else if(h.state==="Work")tune(beat%2.4);
    else if(h.state==="React"){
      b.head.rotation.z+=.18*Math.sin(t*4);
      mood=t%2<.55?"wonder":"grin";
    }else if(h.state==="Idle")explore(t);
    else mood=({Rest:"sleep",Interact:"grin"})[h.state]||mood;
  }
  if(["curious","grin","left","right"].includes(mood)&&t%2.43<.115)mood="blink";
  b.head.rotation.x-=suit?.26:.36;
  rig.face.geometry=templates[mood]||templates.calm;
}
function poseAlchemist(m,t,moving,pose){
  const rig=m.keeper,{joints:b,templates,axis}=rig,player=m===hero,h=m.userData.life;
  const yaw=m.rotation.y,amount=player?heroWalk:Number(moving);
  b.cell.position.copy(rig.socket);
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(yaw),0,Math.sin(yaw)),room?-.12:-.16);
  keeperClip(rig,"idle",t,1);
  if(amount>.001)keeperClip(rig,"walk",player?walkClock*1.72:t*1.32,amount);
  let mood=moving?"smirk":"calm";
  const play=(key,u)=>{
    const weight=clamp(Math.min(u,1-u)*7,0,1);
    keeperClip(rig,key,u,weight*weight*(3-2*weight),false,amount>.1);
  };
  function experiment(beat){
    if(beat<1.55){
      play("study",beat/1.55);
      mood=beat<.94?"study":"idea";
    }else if(beat<3.21){
      const phase=(beat-1.55)/1.66;
      play("oops",phase);
      mood=phase<.49?"oops":phase<.72?"sneeze":"shy";
    }else if(beat<4)mood="happy";
  }
  if(player){
    const dash=time-p.dashAt,age=time-p.swordCut?.at;
    const firing=gunPoseWeight();
    const reload=Number.isFinite(p.reloadAt)?time-Math.max(p.reloadAt,(p.swordCut?.at??-Infinity)+C.interval):-1;
    const cast=skillFx.find(f=>f.kind==="poison"&&time>=f.at&&time-f.at<1);
    if(mode==="lose"||pose===9)mood="sad";
    else if(p.sitting){mood=t%6<3?"sleep":"happy"}
    else if(firing>0){
      const recoil=clamp(age/C.interval,0,1);
      if(reload>=0&&p.reloadAt>=p.dashAt)play("reload",reload/.76);
      keeperClip(rig,p.swordCut.key,recoil,firing,false,amount>.1);
      b.root.setRotationFromAxisAngle(axis,(room?-.12:-.16)*(1-firing));
      // Giữ nòng song song đường ngắm ngay cả khi đang chạy hoặc camera nghiêng.
      const {from,to}=rig.blade;
      from.identity();
      for(let bone=b.lantern.parent;bone!==m;bone=bone.parent)from.premultiply(bone.quaternion);
      to.copy(from).invert();
      b.lantern.quaternion.slerp(to,firing);
      mood="focused";
    }
    else if(dash>=0&&dash<.33){play("dash",dash/.33);mood="dash"}
    else if(cast){
      const u=time-cast.at;
      play("flash",u);mood=u<.37?"mix":u<.79?"idea":"happy";
    }else if(reload>=0&&reload<.76&&p.reloadAt>=p.dashAt){
      play("reload",reload/.76);mood=reload<.48?"study":"idea";
    }else if(!moving&&time-idleSince>3.5)experiment((time-idleSince-3.5)%10);
    if(time-p.hurtAt<.23)mood="hurt";
    if(mode==="win")mood="happy";
  }else if(h&&mode==="dialog"&&dialog?.speaker===h){
    mood=portraitCtrl.talking&&Math.sin(performance.now()*.025)>.38?"talk":portraitCtrl.mood;
  }else if(!moving&&h){
    const beat=h.duration-h.timer;
    if(h.state==="Practice"){
      const u=beat%3.8;
      if(u<1.2){play("flash",u/1.2);mood=u<.55?"mix":"idea"}
      else if(u<2.8){play("oops",(u-1.2)/1.6);mood=u<2?"oops":u<2.4?"sneeze":"shy"}
    }else if(h.state==="Work")experiment(beat%5);
    else mood=({Socialize:"happy",Rest:"sleep",React:"oops",Interact:"excited"})[h.state]||mood;
  }
  if((mood==="calm"||mood==="study"||mood==="smirk")&&t%3.18<.12)mood="blink";
  b.head.rotation.x-=mood==="study"?.57:.34;
  rig.face.geometry=templates[mood]||templates.calm;
}
function poseQueen(m,t,moving,pose){
  const rig=m.keeper,{joints:b,templates,axis}=rig,player=m===hero;
  const h=m.userData.life,bench=player&&p.sitting,yaw=m.rotation.y;
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const play=(key,u)=>keeperClip(rig,key,u,smooth(Math.min(u,1-u)*6));
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(yaw),0,Math.sin(yaw)),room?-.12:-.16);
  keeperClip(rig,"idle",t,1);
  if(!bench)keeperClip(rig,"walk",t,player?heroWalk:Number(moving));
  let mood=t%3.6<.12?"blink":moving?"smirk":t%8<4?"calm":"proud";
  let size=1;
  if(player){
    const age=time-p.swordCut?.at,dash=time-p.dashAt;
    const cast=p.moonT>0?skill.duration-p.moonT:Infinity;
    const idle=(time-idleSince-4)%12;
    if(bench){
      size=.001;
      b.pelvis.position.y=rig.hipHeight;
      mood=t%6<3?"sleep":"happy";
      rig.summonedAt=time;
    }else if(pose===9||mode==="lose"){
      mood="sad";
    }else if(dash>=0&&dash<.36){
      play("dash",dash/.36);mood="dash";
    }else if(cast>=0&&cast<1.24){
      play("flash",cast/1.24);mood=cast<.33?"bow":"eclipse";
    }else if(age>=0&&age<p.swordCut.duration&&p.swordCut.at>=p.dashAt){
      const {key,sweep,duration,join}=p.swordCut;
      const w=Math.min(join+age/.05,(duration-age)/(duration-sweep));
      keeperClip(rig,key,age/sweep,smooth(w));
      mood=key==="reap"?"focused":"smirk";
    }else if(p.moonT>0)mood="eclipse";
    else if(!moving&&idle>=0&&idle%6<2){
      const u=idle%6/2,laugh=idle<6;
      play(laugh?"laugh":"bow",u);
      if(u>.18&&u<.83)mood=laugh?"laugh":"bow";
      else if(laugh)mood="shy";
    }
    // Chỉ gọi trăng khi đổi sang Nữ Hoàng hoặc đứng dậy từ ghế đá.
    if(!bench&&rig.summonedAt!=null){
      const u=(time-rig.summonedAt)*1.2;
      if(u<0||u>=1||age<.5||dash<.36||cast<1.24)rig.summonedAt=null;
      else{
        keeperClip(rig,"summon",u,smooth((1-u)*5));
        size=Math.max(.001,smooth((u-.16)/.78));
        mood=u<.38?"bow":"proud";
      }
    }
    if(time-p.hurtAt<.24)mood="hurt";
    if(mode==="win")mood="happy";
  }else if(mode==="dialog"&&h&&dialog?.speaker===h){
    mood=portraitCtrl.talking&&Math.sin(performance.now()*.025)>.38?"talk":portraitCtrl.mood;
  }else if(h?.state==="Practice"){
    const u=t%3.2;
    if(u<2)keeperClip(rig,u<1?"reap":"return",u%1,smooth(Math.min(u,2-u)*6));
    mood=u<1?"focused":"smirk";
  }else if(!moving){
    const u=t%5/2;
    if(u<1&&h?.state==="Work"){play("laugh",u);mood=u<.7?"laugh":"shy"}
    if(u<1&&h?.state==="Socialize"){play("bow",u);mood="bow"}
    if(h?.state==="Rest")mood="sleep";
    if(h?.state==="React")mood="excited";
  }
  b.throne.scale.setScalar(size);
  b.head.rotation.x-=.29;
  rig.face.geometry=templates[mood]||templates.calm;
}
function poseDragon(m,t,moving,pose){
  const rig=m.keeper,{joints:b,templates,axis}=rig,h=m.userData.life;
  const player=m===hero,walk=player?heroWalk:Number(moving);
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(m.rotation.y),0,Math.sin(m.rotation.y)),room?-.1:-.14);
  keeperClip(rig,"idle",t,1);
  if(walk>.001)keeperClip(rig,"walk",player?walkClock*1.57:t*1.32,walk);
  function play(key,u){
    const k=clamp(Math.min(u,1-u)*9,0,1);
    keeperClip(rig,key,u,k*k*(3-2*k),false,walk>.1);
  }
  let mood=t%4.15<.12?"blink":"calm";
  if(player){
    const dash=time-p.dashAt,idle=(time-idleSince-4)%14;
    const cast=skillFx.find(f=>f.kind==="summon"&&f.at>=p.dashAt&&time-f.at<1.16);
    if(p.sitting){
      play("dream",.46+.08*Math.sin(t*2));mood=t%8<5?"dream":"sleep";
    }else if(pose===9||mode==="lose")mood="sad";
    else if(dash>=0&&dash<.34){play("dash",dash/.34);mood="focused"}
    else if(cast){
      const u=(time-cast.at)/1.16;
      play("summon",u);
      mood=u<.18?"dream":u<.39?"chant":u<.82?"aura":"guard";
    }else if(gunPoseWeight()>0){
      play(p.swordCut.key,(time-p.swordCut.at)/p.swordCut.duration);
      mood=p.swordCut.key==="pulse"?"focused":"guard";
    }else if(!moving&&idle>=0&&idle%7<2.2){
      const u=idle%7/2.2;
      play(idle<7?"dream":"observe",u);
      mood=idle<7?"dream":u<.6?"observe":u<.75?"guard":u<.82?"blink":"calm";
    }
    if(time-p.hurtAt<.24)mood="hurt";
    if(mode==="win")mood="happy";
  }else if(mode==="dialog"&&h&&dialog?.speaker===h){
    mood=portraitCtrl.talking&&Math.sin(performance.now()*.025)>.38?"talk":portraitCtrl.mood;
  }else if(!moving&&h){
    const u=t%4/2.3;
    if(h.state==="Practice"&&u<1){play("observe",u);mood=u<.48?"observe":"guard"}
    else if(h.state==="Work"&&u<1){play("dream",u);mood="dream"}
    else if(h.state==="React")mood="observe";
    else if(h.state==="Socialize")mood="calm";
    else if(h.state==="Rest"){play("dream",.46+.09*Math.sin(t*2));mood="sleep"}
  }
  if(player&&minions.length){
    for(let i=0;i<8;i++)b["coil"+i].rotation.y+=.055*Math.sin(time*8-.47*i);
  }
  b.head.rotation.x-=.3;
  rig.face.geometry=templates[mood]||templates.calm;
}
function poseElf(m,t,moving,pose){
  const rig=m.keeper,{joints:b,templates,axis}=rig,h=m.userData.life;
  const player=m===hero,walk=player?heroWalk:Number(moving);
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(m.rotation.y),0,Math.sin(m.rotation.y)),room?-.12:-.16);
  keeperClip(rig,"idle",t,1);
  if(walk>.001)keeperClip(rig,"walk",player?walkClock*1.57:t*1.32,walk);
  let mood=t%3.32<.125?"blink":"calm";
  rig.draw=null;
  function play(key,u,shot){
    const k=clamp(Math.min(u,1-u)*9,0,1);
    keeperClip(rig,key,u,k*k*(3-2*k),false,walk>.1);
    if(shot)rig.draw={u,volley:key==="volley",shot};
  }
  if(player){
    const cast=skillFx.find(f=>f.kind==="rain"&&time-f.at<.89&&f.at>=p.dashAt);
    const dash=time-p.dashAt,idle=(time-idleSince-3)%10;
    if(p.sitting)mood=t%6<4?"whistle":"sleep";
    else if(pose===9||mode==="lose")mood="sad";
    else if(dash>=0&&dash<.35){
      play("dash",dash/.35);mood="focused";
    }else if(cast){
      const u=(time-cast.at)/.89;
      play("volley",u,cast);mood=u<.28?"focused":u<.65?"volley":"excited";
    }else if(gunPoseWeight()>0){
      const u=(time-p.swordCut.at)/p.swordCut.duration;
      play("shoot",u,p.swordCut);mood=u<.56?"aim":"smirk";
    }else if(!moving&&idle>=0&&idle%5<1.8){
      const u=idle%5/1.8;
      play(idle<5?"listen":"whistle",u);
      mood=idle<5?(u<.66?"listen":"wink"):(u<.8?"whistle":"happy");
    }
    if(time-p.hurtAt<.24)mood="hurt";
    if(mode==="win")mood="wink";
  }else if(mode==="dialog"&&h&&dialog?.speaker===h){
    mood=portraitCtrl.talking&&Math.sin(performance.now()*.025)>.38?"talk":portraitCtrl.mood;
  }else if(h&&!moving){
    const u=t%4.4/1.65;
    if(h.state==="Practice"&&t%2.6<1.1){
      play("shoot",t%2.6/1.1);mood=t%2.6<.6?"aim":"wink";
    }else if(h.state==="React"){
      const v=clamp(1-(h.emoteUntil-hubClock)/2.2,0,1);
      play("listen",v);mood=v<.6?"listen":"wink";
    }else if(u<1){
      const listen=h.state==="Work";
      play(listen?"listen":"whistle",u);mood=listen?"listen":"whistle";
    }else if(h.state==="Rest")mood="sleep";
  }
  b.head.rotation.x-=.28;
  rig.face.geometry=templates[mood]||templates.calm;
}
function poseKnight(m,t,moving,pose){
  const rig=m.keeper,{joints:b,templates,axis}=rig,h=m.userData.life;
  const player=m===hero,walk=player?heroWalk:Number(moving);
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(m.rotation.y),0,Math.sin(m.rotation.y)),room?-.12:-.16);
  keeperClip(rig,"idle",t,1);
  if(walk>.001)keeperClip(rig,"walk",player?walkClock*1.57:t*1.32,walk);
  function play(key,u){
    const k=clamp(Math.min(u,1-u)*8,0,1);
    keeperClip(rig,key,u,k*k*(3-2*k),false,walk>.1);
  }
  let mood=t%3.8<.12?"blink":moving?"brave":"calm";
  if(player){
    const dash=time-p.dashAt,idle=(time-idleSince-4)%12;
    if(p.sitting)mood=t%6<4?"sleep":"happy";
    else if(pose===9||mode==="lose")mood="sad";
    else if(dash>=0&&dash<.34){
      play("dash",dash/.34);mood="focused";
    }else if(p.shieldT>0){
      const elapsed=p.shieldDuration-p.shieldT;
      // Giương nhanh, giữ chắc, rồi hạ khiên trong nhịp cuối.
      play("guard",.5*clamp(elapsed/.54,0,1)+.5*(1-clamp(p.shieldT/.46,0,1)));
      mood=elapsed<.17?"vow":"guard";
    }else if(gunPoseWeight()>0){
      play(p.swordCut.key,(time-p.swordCut.at)/p.swordCut.duration);
      mood=p.swordCut.key==="bash"?"focused":"smirk";
    }else if(!moving&&idle>=0&&idle%6<1.8){
      const u=idle%6/1.8;
      play(idle<6?"salute":"blush",u);
      mood=idle<6?(u<.65?"vow":"brave"):(u<.68?"blush":"wink");
    }
    if(time-p.hurtAt<.24)mood="hurt";
    if(mode==="win")mood="happy";
  }else if(mode==="dialog"&&h&&dialog?.speaker===h){
    mood=portraitCtrl.talking&&Math.sin(performance.now()*.025)>.38?"talk":portraitCtrl.mood;
  }else if(!moving&&h){
    const u=t%5/1.7;
    if(h.state==="Practice"){
      const beat=t%3.4;
      if(beat<1.6)play(beat<.8?"bash":"sweep",beat%.8/.8);
      mood=beat<1.6?"focused":"happy";
    }else if(h.state==="Rest")mood="sleep";
    else if(h.state==="React"||h.state==="Work"&&u<1){
      play("salute",h.state==="React"?clamp(1-(h.emoteUntil-hubClock)/2.2,0,1):u);
      mood=h.state==="React"?"excited":"vow";
    }else if(h.state==="Socialize"&&u<1){play("blush",u);mood="blush"}
  }
  b.head.rotation.x-=.31;
  rig.face.geometry=templates[mood]||templates.calm;
}
function poseKeeper(m,t,moving,lift=0,pose=0){
  const rig=m.keeper;
  if(!rig)return;
  if(rig.id==="hon")return poseDragon(m,t,moving,pose);
  if(rig.id==="cung")return poseElf(m,t,moving,pose);
  if(rig.id==="lua")return poseKnight(m,t,moving,pose);
  if(rig.id==="kysu")return poseEngineer(m,t,moving,pose);
  if(rig.id==="nguyet")return poseQueen(m,t,moving,pose);
  if(rig.id==="kim")return poseAlchemist(m,t,moving,pose);
  const {joints:b,face,templates,axis}=rig;
  if(rig.id==="ninja")catActivity(m,t,moving,pose);
  const mood=keeperMood(m,t);
  face.geometry=templates[mood]||templates.calm;
  // Xoay quanh trục ngang camera để thấy khuôn mặt ở góc nhìn từ trên xuống.
  const yaw=m.rotation.y;
  const tilt=rig.blade?(room?-.12:-.16):(room?-.2:-.34);
  b.root.setRotationFromAxisAngle(axis.set(Math.cos(yaw),0,Math.sin(yaw)),tilt);
  b.spine.rotation.x*=.5;
  b.head.rotation.x*=.55;
  const arm=b["upper_arm.R"];
  arm.rotation.x-=lift*.38;
  arm.rotation.z-=.15+lift*.1;
  b["forearm.R"].rotation.x=-.84*lift;
  b["hand.R"].rotation.x=.12*lift;
  b["forearm.L"].rotation.x=-.2*lift;
  b["upper_arm.L"].rotation.z+=.16;
  const sway=Math.sin(t*(moving?10:2.5))*(moving?.21:.065);
  // Quai xoay ngay trong lòng bàn tay, thân đèn luôn rủ xuống.
  b.lantern.quaternion.copy(b.spine.quaternion).multiply(arm.quaternion)
    .multiply(b["forearm.R"].quaternion).multiply(b["hand.R"].quaternion).invert();
  b.lantern.rotateX(sway);
  b.lantern.rotateZ(-.08+sway*.42);
  b.cape.rotation.x=.065+sway*.4;
  b.cape.rotation.z=sway*.27;
  b.cape_mid.rotation.x=.055+.04*Math.sin(t*2.5-.6);
  b.cape_tip.rotation.x=.045+.065*Math.sin(t*2.5-1.2);
  const player=m===hero;
  const amount=player?(p.sitting||pose===9?0:heroWalk):Number(moving);
  if(rig.id==="ninja"){
    const turn=t*2.75,ears=mood==="startled"||mood==="peek";
    b["hem.back"].rotation.x=.055+.038*Math.sin(turn-.9);
    for(const s of [-1,1]){
      const side=s<0?".R":".L",wave=turn+s*.38;
      b["hem.front"+side].rotation.set(-.05-.04*Math.sin(wave),0,.03*s);
      b["hem.side"+side].rotation.set(.1+.078*Math.sin(wave-1.1),.037*s*Math.sin(wave),s*(.062+.045*Math.sin(wave-.8)));
      b["hem.bell"+side].rotation.set(-.085,0,-.14*Math.sin(wave-1.6));
    }
    for(const [i,name] of ["cape","cape_mid","cape_tip","cape_3","cape_4","cape_5","cape_6"].entries()){
      const phase=turn-i*.95;
      b[name].rotation.set((i?0:-b.spine.rotation.x)+.021*Math.sin(phase),.03*Math.cos(phase),-.021*Math.sin(phase));
    }
    for(let i=0;i<6;i++){
      const phase=turn*.83-i*.56;
      b["fur"+i].rotation.set(.063*Math.cos(phase),.072*Math.cos(phase+.68),-.078*Math.sin(phase));
    }
    for(const s of [-1,1]){
      const flick=Math.max(0,Math.sin(turn*(ears?3:1)+s*.81))**10;
      b[s<0?"ear.R":"ear.L"].rotation.set(.07+.18*flick,.04*s,-s*(.06+.22*flick+(mood==="shy"?.44:0)));
    }
    if(!moving){
      arm.rotation.set(-.34+.06*Math.sin(turn),.14,-.19);
      b["forearm.R"].rotation.x=-.61;
      b.lantern.rotation.set(.81,.23,-.06);
      if(mood==="peek")b.head.rotation.y+=.3*Math.sin(turn);
      if(mood==="cat"||mood==="shy")b.head.rotation.z+=.18;
    }
  }
  if(rig.id==="gio"){
    b.pony.rotation.set(.12+sway*.7,.05*Math.sin(t*3),.12*Math.sin(t*3));
    b["hem.R"].rotation.set(.06+sway*.48,0,-.08);
    b["hem.L"].rotation.set(.06-sway*.42,0,.08);
    b.lantern.rotateZ(.2);
    b.lantern.rotateX(.14+lift*.33);
    b.lantern.rotateY(-.14);
    if(!moving&&pose===0){
      b["upper_arm.L"].rotation.z+=.44;
      b["forearm.L"].rotation.set(-.43,0,-.94);
      if(mood==="puff")b.head.rotation.y+=.25;
      if(mood==="challenge"||mood==="smirk")b.head.rotation.z+=.17;
    }
  }
  b.pelvis.position.y=rig.hipHeight;
  const pace=rig.id==="ninja"?(player?walkClock*2.16:t*1.67):(player?walkClock*1.75:t*1.14);
  if(amount>.001)keeperClip(rig,"walk",pace,amount,[5,8].includes(pose));
  if(!player&&rig.id==="ninja"){
    if(m===cloneFig)keeperClip(rig,"decoy",m.userData.decoyPhase,1);
    else if(m.userData.life?.state==="Practice"){
      const beat=t%2.8/.58;
      if(beat<2)keeperClip(rig,beat<1?"throw":"backhand",beat%1,Math.min(1,beat*8,(2-beat)*6));
    }
  }
  if(!player&&rig.id==="gio"&&m.userData.life?.state==="Practice"){
    const beat=t%2.4/.54,phase=beat%1;
    if(beat<2)keeperClip(rig,beat<1?"cut":"rise",phase,Math.min(1,beat*8,(2-beat)*6));
  }
  if(player&&pose!==9&&!p.sitting){
    // Khớp thời gian ra đòn với gameplay. Đoạn thu chân chỉ ảnh hưởng hình ảnh.
    const elapsed=time-p.dashAt;
    if(rig.id==="gio"&&elapsed>=0&&elapsed<.58&&skillFx.some(f=>f.kind==="wind"&&f.at===p.dashAt)){
      const phase=elapsed<skill.duration?.09+.31*elapsed/skill.duration:.4+.6*(elapsed-skill.duration)/(.58-skill.duration);
      keeperClip(rig,"flash",phase,Math.min(1,(1-phase)*6));
    }else if(elapsed>=0&&elapsed<C.dash.duration+.12){
      const phase=elapsed<C.dash.duration?.18+.43*elapsed/C.dash.duration:.61+.39*(elapsed-C.dash.duration)/.12;
      keeperClip(rig,"dash",phase,Math.min(1,(1-phase)*5));
    }else if(rig.id==="ninja"&&p.stealthT>skill.duration-.75){
      const phase=(skill.duration-p.stealthT)/.75;
      keeperClip(rig,"flash",phase,Math.min(1,phase*10,(1-phase)*7),false,moving);
    }else if(rig.blade&&p.swordCut&&p.swordCut.at>=p.dashAt){
      const {key,at,duration,sweep,join}=p.swordCut,age=time-at;
      if(age>=0&&age<duration){
        if(rig.id==="ninja"){
          // Cổ tay đi qua điểm nối với cùng vận tốc. Cả người thu thế
          // dần nếu người chơi dừng bắn trước đợt hất ngược.
          const w=Math.min(1,join+age/.064,(duration-age)/(duration-sweep));
          keeperClip(rig,key,age/sweep,w*w*(3-2*w),false,moving);
        }else{
          const phase=age/duration;
          keeperClip(rig,key,phase,Math.min(1,phase*12,(1-phase)*6),false,moving);
        }
      }
    }else{
      const duration=rig.skill==="ice"?1.42:.6;
      const cast=rig.id!=="gio"&&skillFx.find(f=>f.kind===rig.skill&&time-f.at<duration);
      if(cast){
        const phase=(time-cast.at)/duration;
        keeperClip(rig,"flash",phase,Math.min(1,(1-phase)*6));
        if(phase<.2)face.geometry=templates.blink;
      }
    }
  }
  if(rig.trick){
    const phase=(t-rig.trick.at)/rig.trick.duration;
    keeperClip(rig,rig.trick.key,phase,Math.min(1,phase*8,(1-phase)*8));
  }
  b.head.rotation.x-=.26;
  if(rig.blade)b.head.rotation.x-=.1;
  if(rig.id==="suong"){
    const state=m.userData.life?.state;
    b.head.rotation.x-=.1;
    if(state==="Rest")b.head.rotation.x+=.23+.1*Math.sin(t*2);
    if(state==="Work")b.head.rotation.y+=.12*Math.sin(t*3);
    if(state==="Interact"||state==="Socialize")b.head.rotation.z+=.16;
  }
}
function copyPose(source,target){
  source.parts.forEach((limb,i)=>target.parts[i].rotation.copy(limb.rotation));
  if(source.keeper){
    target.keeper.face.geometry=source.keeper.face.geometry;
    if(source.keeper.shell){
      target.keeper.shell.geometry=source.keeper.shell.geometry;
      target.keeper.links.forEach(({light},i)=>light.position.z=source.keeper.links[i].light.position.z);
    }
    if(source.keeper.joints.cell)target.keeper.joints.cell.position.copy(source.keeper.joints.cell.position);
    if(source.keeper.joints.throne)target.keeper.joints.throne.scale.copy(source.keeper.joints.throne.scale);
    target.keeper.joints.pelvis.position.y=source.keeper.joints.pelvis.position.y;
  }
}
function heroBody(id){
  if(id==="den"&&DEN_V2_MODE==="compact")return denV2PrevBody(true);
  if(id==="den"&&(DEN_V2_MODE==="v2"||DEN_V2_MODE==="v2_prev")&&denV2Assets.ready)return denV2Body();
  if(id==="den"&&DEN_V2_MODE==="blender"&&window.keeperMesh)return keeperModel(id);
  if(id==="ninja"&&window.ninjaMesh)return keeperModel(id);
  if(id==="nguyet"&&window.nguyetMesh)return keeperModel(id);
  if(id==="kim"&&window.kimMesh)return keeperModel(id);
  if(id==="hon"&&window.honMesh)return keeperModel(id);
  if(id==="cung"&&window.cungMesh)return keeperModel(id);
  if(id==="lua"&&window.luaMesh)return keeperModel(id);
  if(id==="kysu"&&window.kysuMesh)return keeperModel(id);
  if(id==="gio"&&window.gioMesh)return keeperModel(id);
  if(id==="suong"&&window.suongMesh)return keeperModel(id);
  if(!bodyTemplates.has(id))bodyTemplates.set(id,sculptHero(id));
  const model=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true});
  selfLit(mat,.55);
  Object.assign(model,{parts:[],mat,base:"hero7_"+id,volumetric:true,sprH:id==="mech"?92:76});
  for(const {joint,geom,pivot} of bodyTemplates.get(id)){
    const limb=new T.Mesh(geom,mat);limb.position.copy(pivot);
    limb.userData.anim=joint;limb.castShadow=true;model.parts.push(limb);model.add(limb);
  }
  return model;
}
function actionPose(parts,row,clock,moving,actionPhase){
  const name=({5:"attack",6:"run",7:"skill",10:"life"})[row]||(moving?"walk":"idle");
  const clip=window.heroClips[name];
  const t=actionPhase===undefined?(clock/clip.seconds%1)*4:Math.min(3.99,actionPhase*4);
  const i=Math.floor(t),mix=t-i,rad=Math.PI/180;
  for(const limb of parts){
    const keys=clip.joints[limb.userData.anim];
    if(!keys){limb.rotation.set(row===8&&limb.userData.anim==="body"?.2:0,0,0);continue}
    const a=keys[i],b=keys[i+1];
    limb.rotation.set((a[0]+(b[0]-a[0])*mix)*rad,(a[1]+(b[1]-a[1])*mix)*rad,(a[2]+(b[2]-a[2])*mix)*rad);
  }
}
function setHero(id){
  if(hero?.keeper)for(const old of [hero,ghostIn,...trail])old.keeper.skeleton.dispose();
  if(hero){scene.remove(hero,ghost);for(const t of trail)scene.remove(t);trail.length=0}
  heroId=id;
  hero=heroBody(id);
  if(hero.keeper?.id==="nguyet")hero.keeper.summonedAt=time;
  // Mỗi bóng phải có bộ xương riêng để giữ lại tư thế tại thời điểm lướt.
  const duplicate=()=>hero.keeper?keeperModel(id,hero.mat):hero.clone(true);
  // Bóng mờ dịu nhẹ chỉ hiện nếu có vật chưa kịp mờ đi che mất nhân vật.
  // Draw against scenery depth before the hero writes its own depth.
  const ghostMat=new T.MeshBasicMaterial(hero.isDenV2
    ?{color:"#fff2b8",map:hero.spr.material.map,alphaTest:.5,side:T.DoubleSide,opacity:.28,depthFunc:T.GreaterDepth,depthWrite:false,
      blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor}
    :{color:"#fff2b8",opacity:.28,depthFunc:T.GreaterDepth,depthWrite:false,
      blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor});
  ghostIn=duplicate();ghostIn.traverse(o=>{if(o.userData.aux){o.visible=false;return}if(o.isMesh){o.material=ghostMat;o.castShadow=false;o.renderOrder=10}});
  if(!hero.keeper)ghostIn.parts=ghostIn.children.filter(o=>o.userData.anim);
  ghost=new T.Group();ghost.add(ghostIn);
  hero.traverse(o=>{if(o.isMesh&&!o.userData.aux)o.renderOrder=11});
  for(let i=0;i<5;i++){const t=duplicate(),mt=new T.MeshBasicMaterial(hero.isDenV2
    ?{color:hfx().trail,map:hero.spr.material.map,alphaTest:.5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}
    :{color:hfx().trail,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});t.traverse(o=>{if(o.userData.aux){o.visible=false;return}if(o.isMesh){o.material=mt;o.castShadow=false}});t.userData.mt=mt;t.userData.born=-9;scene.add(t);trail.push(t)}
  scene.add(hero,ghost);
}
const passages=new Map();
let builtFloor;
// Tấm sprite pixel nhận ánh sáng chuẩn HD-2D.
function pixSprite(name,scale=2){return voxelProp(name,scale,true)}
function flatSprite(name,scale=2,frames){
  const i=img[name];if(!i)return new T.Group();
  const w=i.width*scale,h=i.height*scale,geo=new T.PlaneGeometry(w,h);geo.translate(0,h/2,0);
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tx(name),alphaTest:.5,side:T.DoubleSide}));m.rotation.x=SPR_TILT;
  const g=new T.Group();g.add(m);g.spr=m;g.frames=frames;return g;
}
function makeNpcFigure(n){
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  selfLit(mat,.51);
  // The steep hub camera otherwise projects the hat across the coat.
  // Pitch in camera space, then turn the rig, leaving its shadow flat.
  const m=new T.Group(),figure=townFigure(T,n,mat);
  figure.rotation.x=-.49;
  m.add(figure,makeContactShadow(20,13,.72));
  m.animate=(clock,phase,talking)=>{
    figure.rotation.y=n.dir;
    figure.animate(clock,phase,talking);
  };
  return m;
}
// Hoạt động của anh hùng sống: hướng nhìn, nhịp bước, động tác làm việc/luyện tập/nghỉ và bong bóng cảm xúc.
const emoteTex={};
function emoteSprite(text){
  const font="bold 26px 'Segoe UI',sans-serif",[,mx]=sheet(8,8);mx.font=font;const tw=Math.max(44,Math.ceil(mx.measureText(text).width)+28);
  if(!emoteTex[text]){const [c,g]=sheet(tw,64);
    g.fillStyle="#fff8e6";g.strokeStyle="#20161a";g.lineWidth=4;g.beginPath();g.roundRect(2,4,tw-4,44,20);g.fill();g.stroke();
    g.beginPath();g.moveTo(tw/2-7,46);g.lineTo(tw/2,60);g.lineTo(tw/2+7,46);g.fill();
    g.fillStyle="#20161a";g.font=font;g.textAlign="center";g.textBaseline="middle";g.fillText(text,tw/2,27);
    emoteTex[text]=new T.CanvasTexture(c)}
  const s=new T.Sprite(new T.SpriteMaterial({map:emoteTex[text],depthTest:false}));s.scale.set(tw*.36,23,1);s.renderOrder=20;return s;
}
// Đồ vật mà đom đóm của từng anh hùng thích bay quanh trong sảnh: [x, y, độ cao].
const FF_ANCHORS={den:[[705,399,56],[705,910,56],[1215,399,56],[1215,910,56],[795,560,40],[1125,560,40]],suong:[[150,640,70],[330,640,70],[510,640,70],[320,800,40]],
  gio:[[250,1950,40],[385,1950,40],[520,1950,40]],lua:[[960,160,60],[1110,130,30]],kysu:[[190,480,40],[330,260,30],[110,390,30],[161,170,40]],
  ninja:[[1235,1190,90],[1820,1190,90],[1235,1440,90],[1820,1440,90]],cung:[[1265,1790,40],[1265,1905,40],[1265,2020,40],[1140,1830,20]],
  hon:[[1570,345,30],[1570,295,60]],kim:[[230,1250,30],[470,1250,30],[350,1330,30],[600,1160,30]],nguyet:[[1390,600,80],[1760,600,80],[1860,820,80],[1460,1040,40]]};
// Đạo cụ pixel của NPC. Mỗi nhân vật dùng lại một sprite, không tạo thêm đèn hay hạt.
const lifeProps={
  den:["#ffab29","#fff7a0","...xxx.../..x...x../.xxxxxxx./..xooox../..xooox../..xooox../.xxxxxxx./....x..../...xxx..."],
  suong:["#70caff","#edffff","....o..../.x.xox.x./..x.o.x../.x.xox.x./oooopoooo/.x.xox.x./..x.o.x../.x.xox.x./....o...."],
  lua:["#ff6526","#ffe873","....x..../....xx.../...xxx.../.x.xxox../.xxxoo.x./.xxoooox./.xooooox./..xooox../...xxx..."],
  kysu:["#ffab44","#79ffff","....o..../....x..../.xxxxxxx./.xpppppx./.xpopopx./.xxxxxxx./x.xxxxx.x/o..xxx..o/...o.o..."],
  hon:["#b288ff","#faefff","...xxx.../..xooox../.xooooox./.xopopox./.xooooox./.xooooox./.xoooxx../..xox..../...xx...."],
  nguyet:["#fb3868","#ffa2a2","...xxxx../..xoo..../.xoo...../.xo....../.xo....../.xoo....x/..xoo..ox/...xooox./....xxx.."],
  gio:["#42bfa3","#cdffbd",".......oo/....oooxo/..oooxxxo/.ooxxoxo./.xxxoxxo./.xxoxxo../..oxxo.../.o......./o........"],
  ninja:["#fa77c2","#ffe7fd","....x..../...xox.../..x.o.x../.o.xox.o./xoooxooox/.o.xox.o./..x.o.x../...xox.../....x...."],
  cung:["#5fcba7","#fff3aa",".....ooo./....oxpxo/....oxxxx/..o.oxxo./.oxoxxx../oxxxxxo../.oooox.../....x.x../...o..o.."],
  kim:["#57e69a","#ecfff9","...ooo.../...o.o.../...o.o.../..o...o../.o..xxxo./.oxxxoxo./.oxoxxxo./.oxxxxxo./..ooooo.."]
};
function makeLifeProp(m,id){
  const [base,light,pattern]=lifeProps[id],cv=document.createElement("canvas");
  cv.width=cv.height=11;
  const ctx=cv.getContext("2d"),rows=pattern.split("/");
  const colors={x:base,o:light,p:"#231a36"};
  for(const outline of [true,false])rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      if(row[x]===".")continue;
      ctx.fillStyle=outline?"#13122c":colors[row[x]];
      if(outline)ctx.fillRect(x,y,3,3);
      else ctx.fillRect(x+1,y+1,1,1);
    }
  });
  const sp=new T.Sprite(new T.SpriteMaterial({map:texOf(cv),transparent:true,depthWrite:false}));
  sp.renderOrder=10;
  m.parent.add(sp);
  return sp;
}

// Nhịp động tác dựa trên đồng hồ hoạt động để tạm dừng và tiếp tục cùng NPC.
function lifeGesture(m,h){
  if(m.userData.prop)m.userData.prop.visible=false;
  if(m.keeper&&["hon","kim","lua","cung"].includes(h.id))return;
  if(h.id==="suong"&&h.state==="Work"||h.id==="ninja"&&h.state==="Practice")return;
  if(h.hidden||!(h.state==="Work"||h.state==="Practice")||!lifeProps[h.id])return;
  const elapsed=h.duration-h.timer;
  const t=elapsed%5.6/3.2;
  if(!(t>0&&t<1))return;
  const sp=m.userData.prop??=makeLifeProp(m,h.id);
  const a=t*tau,rise=Math.sin(t*Math.PI),blend=Math.min(1,rise*3);
  let x=23,y=28,z=32,rot=0,size=28,left=0,right=0,tilt=0,turn=0;
  switch(h.id){
    case "den": // Nâng đèn, dẫn đàn đóm vẽ vòng cung.
      x=26*Math.cos(a);y+=37*rise;z+=10*Math.sin(a);
      left=1.1+rise;right=left;turn=.45*Math.sin(a);break;
    case "suong": // Kết tinh một bông tuyết giữa hai tay.
      x=-23;y+=30*rise;rot=a;size=12+18*rise;
      left=1.9*rise;right=1.5*rise;tilt=-.18*rise;break;
    case "lua": // Tung và đón đốm lửa bằng hai tay.
      x=33*Math.cos(Math.PI*t);y+=85*4*t*(1-t);z-=60*rise;rot=.18*Math.sin(3*a);
      right=1.6*(1-t);left=1.6*t;tilt=-.4*rise;break;
    case "kysu": // Thả robot bay thử rồi đón về.
      x=24+18*rise;y+=32*rise+3*Math.sin(4*a);rot=.2*Math.sin(2*a);
      right=1.4;left=.9+.5*Math.sin(4*a);turn=.55;break;
    case "hon": // Gọi hồn nhỏ bay một vòng quanh vai.
      x=34*Math.cos(a);z=30*Math.sin(a);y=44+9*Math.sin(2*a);
      left=1+Math.sin(a)*.7;right=2-left;turn=.7*Math.cos(a);break;
    case "nguyet": // Vẽ trăng đỏ bằng một vòng tay.
      x=35*Math.cos(a);y=51+28*Math.sin(a);z-=46*Math.sin(a);rot=a+.6;size=27;
      right=1.3+Math.sin(a);left=1.3-Math.sin(a);break;
    case "gio": // Xoay người cuốn lá thành lốc.
      x=36*Math.cos(2*a);z=30*Math.sin(2*a);y=12+56*t;rot=2*a;
      right=1.6;left=.6;turn=.8*Math.sin(2*a);break;
    case "ninja": // Đảo người trong làn cánh hoa.
      m.position.y+=18*rise*rise;
      m.rotation.y+=tau*t*t*(3-2*t);
      x=38*Math.cos(a);y=23+48*rise;rot=-2*a;
      right=left=1.8*rise;turn=-.6*Math.cos(a);break;
    case "cung": // Đưa tay đón chim rừng.
      x=28+28*(1-rise);y=37+36*(1-rise)+2*Math.sin(5*a);rot=.15*Math.sin(5*a);
      right=1.55;turn=.6;tilt=.18*rise;break;
    case "kim": // Lắc bình thuốc rồi nghiêng đầu quan sát.
      {const shake=Math.sin(6*a)*Math.max(0,1-t*1.5);
      x=31+5*shake;y=37+9*shake;rot=.7*shake-.25*t;
      right=1.5+.6*shake;turn=.45;tilt=.3*t;break}
  }
  sp.visible=true;sp.position.set(m.position.x+x,m.position.y+y,m.position.z+z);
  sp.scale.setScalar(size*blend);sp.material.rotation=rot;
  if(!m.isDenV2)for(const part of m.parts){
    const r=part.rotation,key=part.userData.anim;
    if(key==="armL"||key==="armR")r.x+=(-(key==="armL"?left:right)-r.x)*blend;
    if(key==="head"){r.y+=turn*blend;r.x+=tilt*blend}
  }
  return sp;
}

// Đạo cụ đặt theo hướng làm việc. Mũi tên và phi tiêu tập luyện không tham gia va chạm.
function workProps(m,h,active){
  const id=h.id,info=m.userData;
  if(info.taskProp)info.taskProp.visible=false;
  if(!active)return;
  const shot=h.state==="Practice"&&(id==="ninja"||id==="cung");
  const book=id==="suong"&&h.state==="Work";
  const seal=id==="hon"&&h.state==="Work";
  const tea=id==="nguyet"&&h.state==="Rest";
  const spark=(id==="kim"||id==="lua")&&h.state==="Work";
  if(!(shot||book||seal||tea||spark))return;
  if(!info.taskProp){
    const prop=info.taskProp=new T.Group();
    const box=(x,y,z,w,d,l,col,a=0)=>{
      const obj=new T.Mesh(new T.BoxGeometry(w,d,l),new T.MeshLambertMaterial({color:col}));
      obj.position.set(x,y,z);obj.rotation.z=a;prop.add(obj);return obj;
    };
    if(book){
      for(const s of [-1,1]){
        box(s*7,0,0,14,2,18,"#415797",s*.25);
        box(s*6.8,1.8,0,13,2,16,"#fff2cb",s*.25);
      }
      box(0,1,4,1.8,1,17,"#9b2138");
    }else if(seal){
      const ring=new T.Mesh(new T.RingGeometry(30,31,24),new T.MeshBasicMaterial({color:"#46f8de",side:T.DoubleSide}));
      ring.rotation.x=-Math.PI/2;prop.add(ring);
      for(let i=0;i<6;i++)box(30*Math.cos(i*tau/6),2,30*Math.sin(i*tau/6),4,4,4,"#b1ffef",.78);
    }else if(tea){
      box(0,0,0,18,1,18,"#ffd698");box(0,4,0,11,7,11,"#ffeddc");box(0,7.6,0,9,1,9,"#a43b4d");
    }else if(spark){
      for(let i=0;i<3;i++)box(i*5,3*i,0,2,5,2,i?"#ffda7d":"#d2ffff",i*.73);
    }else if(id==="cung"){
      box(0,0,0,1.8,1.8,24,"#e6a652");
      box(0,0,13,4,4,5,"#dafed5",.78);box(0,0,-9,6,1,5,"#80e988");
    }else{
      box(0,0,0,16,2,4,"#d6bcff");box(0,0,0,4,2,16,"#ff8ead");
    }
    m.parent.add(prop);
  }
  const prop=info.taskProp,beat=time+m.id;
  prop.visible=true;
  const reach=book?30:tea?34:spark?24:0;
  prop.position.set(h.x+h.face.x*reach,heightAt(h.x,h.y)+(seal?3:32+Math.sin(beat*3)*2),h.y+h.face.y*reach);
  prop.rotation.y=seal?beat*.7:m.rotation.y;
  if(shot){
    const u=(beat%(id==="cung"?2.6:2.8)-(id==="cung"?.58:.23))/.52;
    prop.visible=u>0&&u<1;
    if(!prop.visible)return;
    const [x,y]=workFocus[id][HERO_LIFE[id].acts.indexOf(h.act)];
    prop.position.lerp(v3.set(x,33,y),u);
    prop.position.y+=12*Math.sin(Math.PI*u);
    if(id==="ninja")prop.rotation.y+=u*tau*3;
  }
  if(spark)prop.scale.setScalar(Math.max(.001,Math.sin(beat*5)));
}

function lifeFigure(m){
  const h=m.userData.life;
  m.visible=!h.hidden;
  if(h.hidden){
    if(m.userData.prop)m.userData.prop.visible=false;
    if(m.userData.taskProp)m.userData.taskProp.visible=false;
    for(const sp of m.userData.ffs??[])sp.visible=sp.userData.hl.visible=false;
    return;
  }
  const moving=h.state==="Walk"||h.state==="ReturnToActivity",k=time*7+m.id;
  const active=!moving&&["Work","Practice","Rest"].includes(h.state);
  let lift=0,sy=1,dx=0,dz=0,yawAdd=0,fadeOp=1;
  if(h.state==="Socialize"){lift=Math.max(0,Math.sin(time*5+m.id))*2.5}
  else if(active){
    const ph=time+m.id*1.17;
    switch(h.id){
      case "den":lift=Math.abs(Math.sin(ph*2.2))*2.5;sy=1+Math.sin(ph*2.2)*.03;break;
      case "lua":if(m.keeper)break;lift=h.state==="Practice"?Math.max(0,Math.sin(ph*4.5))*4:Math.abs(Math.sin(ph*2.8))*1.5;yawAdd=Math.sin(ph*2.2)*.28;break;
      case "suong":lift=5+Math.sin(ph*2.1)*3.2;yawAdd=Math.sin(ph*1.2)*.35;break;
      case "kysu":lift=Math.abs(Math.sin(ph*7.5))*2.2;sy=1-Math.abs(Math.sin(ph*7.5))*.04;break;
      case "hon":if(m.keeper)break;lift=7.5+Math.sin(ph*1.8)*3.8;yawAdd=Math.sin(ph*.9)*.45;break;
      case "nguyet":lift=m.keeper?0:3.5+Math.sin(ph*2.0)*2.5;yawAdd=Math.sin(ph*1.1)*.3;break;
      case "gio":{
        const strike=h.state==="Practice"?Math.sin(Math.min(2,(time+m.id)%2.4/.54)*Math.PI)**2:0;
        dx=6*strike;lift=3*strike;yawAdd=.46*strike+.1*Math.sin(ph*2);break
      }
      case "ninja":{const t2=(ph*1.3)%1;dx=t2>.78?Math.sin(t2*20)*5:0;sy=h.state==="Rest"?.84:.9+Math.sin(ph*3)*.03;fadeOp=t2>.78&&t2<.9?.38:1;break}
      case "cung":{if(m.keeper)break;const t2=(ph*1.1)%1;yawAdd=.55;dx=t2>.72?-3*(1-(t2-.72)/.28):0;sy=1-Math.min(1,t2*1.4)*.03;break}
      case "kim":lift=m.keeper?0:Math.abs(Math.sin(ph*5.2))*2.8;yawAdd=Math.sin(ph*3.4)*.24;break;
      default:lift=Math.abs(Math.sin(ph*4))*2;
    }
  }else if(!moving)sy=1+Math.sin(time*3+m.id)*.02;
  if(m.isDenV2){
    m.rotation.y=0;
    m.updateV2(Math.atan2(h.face.x,h.face.y)+yawAdd,moving,k*.15,time);
  }else{
    m.rotation.y=Math.atan2(h.face.x,h.face.y)+yawAdd;
    animModel(m,k,moving?1:0);
    actionPose(m.parts,h.state==="Practice"?5:h.state==="Work"?10:0,time+m.id,moving);
    if(active&&m.parts){
      const ph=time+m.id*1.17;
      for(const g of m.parts){
        const a=g.userData.anim,r=g.rotation;
        if(h.id==="lua"&&(a==="armL"||a==="armR"))r.x=a==="armL"?-.85-Math.sin(ph*3)*.25:-1.25+Math.sin(ph*4.5)*.7;
        else if(h.id==="suong"&&(a==="armL"||a==="armR")){r.x=-.95+Math.sin(ph*2.6)*.22;r.z=(a==="armL"?1:-1)*(.35+Math.sin(ph*2.1)*.15)}
        else if(h.id==="kysu"&&a==="armR")r.x=-1.15+Math.sin(ph*11)*.65;
        else if(h.id==="hon"&&(a==="armL"||a==="armR")){r.x=-.7+Math.sin(ph*2)*.18;r.z=(a==="armL"?1:-1)*(.55+Math.sin(ph*1.8)*.15)}
        else if(h.id==="nguyet"&&a==="armR")r.x=-1.1+Math.sin(ph*3.2)*.45;
        else if(h.id==="gio"&&a==="armR")r.x=h.state==="Work"?-.85+.14*Math.sin(ph*5):-.34;
        else if(h.id==="ninja"&&(a==="armL"||a==="armR"))r.x=a==="armL"?-.5:.85+Math.sin(ph*6)*.35;
        else if(h.id==="cung"){if(a==="armL")r.x=-1.45;if(a==="armR")r.x=-1.25+Math.sin(ph*2.2)*.45}
        else if(h.id==="kim"&&(a==="armL"||a==="armR"))r.x=-1.05+Math.sin(ph*8+(a==="armL"?0:Math.PI))*.42;
      }
    }
    if(m.mat){m.mat.transparent=fadeOp<.99;m.mat.opacity=fadeOp}
  }
  m.scale.y=m.isDenV2&&!m.isDenV2Prev?1:sy;
  m.position.set(h.x+dx,heightAt(h.x,h.y)+lift,h.y+dz);
  workProps(m,h,active);
  const prop=lifeGesture(m,h);
  poseKeeper(m,time+m.id,moving,active?.38+.28*Math.sin(time*2.2):0);
  // Đom đóm riêng sinh hoạt cùng chủ: luyện tập thì xoáy theo đường đánh, nghỉ thì đậu thấp, làm việc thì lượn quanh chỗ làm.
  const anchors=FF_ANCHORS[h.id]||[],near=["Work","Practice","Rest"].includes(h.state)?anchors.reduce((b,a)=>Math.hypot(a[0]-h.x,a[1]-h.y)<Math.hypot(b[0]-h.x,b[1]-h.y)?a:b,anchors[0]):null;
  const ax=near&&Math.hypot(near[0]-h.x,near[1]-h.y)<240?near:null;
  const ffs=m.userData.ffs??=[0,1,2].map(()=>{const sp=ffSprite();scene.remove(sp);m.parent.add(sp);const hl=glowSprite(hfx(h.id).c[0],22);hl.material.opacity=.34;hl.renderOrder=11;m.parent.add(hl);sp.userData.hl=hl;return sp});
  const useLivingFf=m.isDenV2&&!m.isDenV2Prev&&h.id==="den"&&denV2Assets.ffFrames.length===4;
  ffs.forEach((sp,i)=>{
    if(useLivingFf){
      const ft=denV2Assets.ffFrames[Math.floor(time*13+i*1.3)%4];
      sp.visible=true;sp.material.map=ft;sp.material.needsUpdate=sp.material.userData.map!==ft;sp.material.userData.map=ft;sp.material.rotation=0;
    }else if(!ffFrame(sp,h.id,time,i,0))return;
    const st=h.state,r=st==="Practice"?28:st==="Rest"?15:st==="React"?19:24,sp2=st==="Practice"?4.2:st==="Rest"?.65:1.45,a=time*sp2+i*tau/3+m.id;
    const [mx,my,mz,op]=ffMotion(hfx(h.id).move,time,i);
    const cx=ax&&i<2?ax[0]:h.x,cz=ax&&i<2?ax[1]:h.y,cy=ax&&i<2?ax[2]:st==="Rest"?16:40;
    sp.position.set(cx+Math.cos(a)*r+mx,cy+my+Math.sin(a*1.3)*4,cz+Math.sin(a)*r*.7+mz);sp.material.opacity=op;
    if(prop){
      const orbit=time*3+i*tau/3;
      const mix=Math.min(1,prop.scale.x/20);
      sp.position.lerp(prop.position,mix);
      sp.position.x+=mix*23*Math.cos(orbit);
      sp.position.z+=mix*23*Math.sin(orbit);
    }
    const fs=m.keeper?(prop?9:13):prop?8:useLivingFf?9.4:13;sp.scale.set(fs,fs,1);
    const hl=sp.userData.hl;if(hl){hl.visible=!h.hidden;hl.position.copy(sp.position);const hs=useLivingFf?13:22;hl.scale.set(hs,hs,1);hl.material.opacity=(useLivingFf?.20:.32)*op*(.85+.15*Math.sin(time*5+i))}});
  // Bong bóng cảm xúc (emote) vẽ trên lớp HUD 2D độ phân giải cao (tách khỏi 3D để chữ luôn sắc nét).
  m.userData.emote=h.emote;
}
// Hiệu ứng kéo dài của chiêu Q: mây độc, mưa tên, linh hồn, phân thân, huyết nguyệt, quá tải, khiên.
let cloneFig=null;
function heroSkillVfx(ox,oz){
  if(clone){
    if(!cloneFig||cloneFig.base!=="hero7_"+heroId){if(cloneFig)scene.remove(cloneFig);cloneFig=heroBody(heroId);if(cloneFig){cloneFig.mat.transparent=true;cloneFig.mat.opacity=.6;cloneFig.mat.color.set("#b48cff");scene.add(cloneFig)}}
    if(cloneFig){cloneFig.visible=true;animModel(cloneFig,time*6,.3);
      const age=clamp(skill.cloneTime-(clone.until-time),0,skill.cloneTime);
      const state=cloneFig.userData;
      if(state.decoy!==clone){
        state.decoy=clone;state.lookAtTime=time;
        cloneFig.rotation.y=heroYaw;
      }
      state.decoyPhase=age/skill.cloneTime;
      // Chỉ đổi hướng nhìn của bóng. Tâm nổ và AI quái vẫn dùng tọa độ mô phỏng.
      const target=nearestTarget(clone.x,clone.y,clone.r*2.5);
      if(target&&state.decoyPhase<.82){
        const d=Math.atan2(target.x-clone.x,target.y-clone.y)-cloneFig.rotation.y;
        cloneFig.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*clamp((time-state.lookAtTime)*6,0,1);
      }
      state.lookAtTime=time;
      if(cloneFig.keeper){
        actionPose(cloneFig.parts,0,time,false);
        poseKeeper(cloneFig,time,false);
        const gap=Math.hypot(clone.x-p.x,clone.y-p.y);
        const overlap=gap<=9;
        cloneFig.visible=!overlap||age>.66&&p.stealthT>0;
        if(overlap&&cloneFig.visible)hero.visible=false;
        cloneFig.scale.setScalar(.84+.16*Math.min(1,age*5));
      }
      cloneFig.position.set(ox+clone.x,heightAt(clone.x,clone.y)+2+1.6*Math.sin(age*4),oz+clone.y+V.feet);
      cloneFig.mat.opacity=.69+.08*Math.sin(age*7)+.13*clamp((age-2.4)*2,0,1)}
  }else if(cloneFig)cloneFig.visible=false;
  const hidden=p.stealthT>0;hero.mat.transparent=hidden;hero.mat.opacity=hidden?.35:1;
}

const companions=new Map();
let petFig=null,exitGate=null;
function syncPet(ox,oz,sliding){
  const pet=hubState.pet;
  if(petFig)petFig.visible=false;
  if(!pet||sliding)return;
  if(!companions.has(pet.kind)){
    const model=buildCompanion(T,pet.kind);
    model.scale.setScalar(1.19);model.add(makeContactShadow(16,10,.62));scene.add(model);
    companions.set(pet.kind,model);
  }
  petFig=companions.get(pet.kind);petFig.visible=true;
  const run=Math.min(1,(pet.speed||0)/135);
  petFig.position.set(ox+pet.x,heightAt(pet.x,pet.y)+.6,oz+pet.y);
  petFig.rotation.y=pet.dir||0;
  petFig.animate(time,run,pet.stride||0,pet.lean||0);
}
const updateRelics=createRelicStage(T,scene,glowSprite);
function updateGate(ox,oz,sliding){
  const show=!sliding&&room&&cellOf(room).cleared&&cellOf(room).id===floor.exit&&!cellOf(room).special;
  if(!show){if(exitGate)exitGate.visible=false;return}
  if(!exitGate){exitGate=buildStageGate(T,glowSprite);scene.add(exitGate)}
  exitGate.visible=true;
  exitGate.position.set(ox+W/2,heightAt(W/2,midY),oz+midY-11);
  exitGate.animate(arena.reduced?0:time,nearStation());
}
// ---------- Hiệu ứng chiêu riêng: vòng rune dưới chân + hình đặc trưng theo loại chiêu ----------
const runeMeshes=[],spikes=[],sigSeen=new WeakSet();
let customSkillVfx=null;
function runeAt(x,z,r,color,life=.9){let m=runeMeshes.find(m=>!m.visible);
  if(!m){m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tx("p_runecircle"),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;scene.add(m);runeMeshes.push(m)}
  m.visible=true;m.material.color.set(color);m.position.set(x,2.2,z);m.userData={at:time,life,r};return m}
function spikeAt(x,z,color,h){let m=spikes.find(m=>!m.visible);
  if(!m){m=new T.Mesh(new T.ConeGeometry(1,1,5),new T.MeshBasicMaterial({transparent:true}));scene.add(m);spikes.push(m)}
  m.visible=true;m.material.color.set(color);m.position.set(x,0,z);m.userData={at:time,h,life:1.1};return m}
function sampleBlade(ox,oz){
  const rig=hero.keeper;
  if(rig?.signal){
    const age=time-p.swordCut?.signal;
    if(!(age>=0&&age<.22))return;
    const at=rig.joints.link3.getWorldPosition(rig.signal);
    return {radio:[at.x-ox,at.z-oz,at.y-(heightAt(p.x,p.y)>0?10:1)],age};
  }
  const blade=hero.keeper?.blade;
  if(!blade)return;
  const {history,tip,world}=blade;
  tip.getWorldPosition(world);
  if(rig.id==="hon"){
    const cast=skillFx.find(f=>f.kind==="summon"&&time-f.at<1.16);
    const age=time-p.swordCut?.signal;
    return {pearl:[world.x-ox,world.z-oz,world.y-(heightAt(p.x,p.y)>0?10:1)],
      shot:age>=0&&age<.14?1-age/.14:0,cast:cast?time-cast.at:-1};
  }
  if(rig.id==="cung"){
    if(!rig.draw)return;
    // Hai điểm trên cùng trục, từ giữa dây đến giá đỡ trên tay cung.
    const nock=rig.joints.cell.localToWorld(rig.nock.set(0,0,1.65*keeperScale));
    const h=heightAt(p.x,p.y)>0?10:1;
    const coord=v=>[v.x-ox,v.z-oz,v.y-h];
    const {u,volley,shot}=rig.draw;
    if(u<=.445||rig.release?.shot!==shot)
      rig.release={from:coord(nock),at:coord(world),shot};
    return {bow:rig.release,u,volley};
  }
  if(rig.id==="lua"){
    const age=time-p.swordCut?.signal;
    if(p.shieldT>0&&p.shieldDuration-p.shieldT<.54)
      return {guard:[world.x-ox,world.z-oz,world.y-(heightAt(p.x,p.y)>0?10:1)]};
    if(age>=0&&age<.155&&!p.shieldT)return {ember:[world.x-ox,world.z-oz,world.y-(heightAt(p.x,p.y)>0?10:1)],age};
    return;
  }
  const q=hero.keeper.id==="gio"&&skillFx.some(f=>f.kind==="wind"&&time-f.at<.45);
  const age=time-p.swordCut?.at;
  const gun=hero.keeper.id==="kim";
  const active=gun?gunPoseWeight()>0&&age<.063:q||age>=0&&age<(p.swordCut.sweep??p.swordCut.duration*.76)&&p.swordCut.at>=p.dashAt;
  const last=history.at(-1);
  if(last&&(last.at>time||last.room!==room))history.length=0;
  const ninja=hero.keeper.id==="ninja";
  while(history.length&&time-history[0].at>(ninja?.095:.15))history.shift();
  if(active&&last?.at!==time){
    const floorY=heightAt(p.x,p.y)>0?10:1;
    history.push({at:time,room,ninja,queen:hero.keeper.id==="nguyet",kim:gun,
      shot:gun?p.swordCut:null,pos:[world.x-ox,world.z-oz,world.y-floorY]});
  }
  return history;
}
// Các vòng đỉnh lấy từ cùng mẫu Blender. Ghép từng bộ phận để chỉ hoạt ảnh ở khớp.
const hatchlings=[];
let elderSpirit;
function makeHatchling(index,elder=false){
  const model=window.honMesh.drake;
  const group=new T.Group(),accent=["#33d6bb","#788eff","#cd8afe"][index%3];
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  selfLit(mat,.56);
  function mesh(key){
    const pos=[],rgb=[];
    for(const [hex,rings] of model[key]){
      const col=new T.Color(hex==="accent"?accent:hex);
      function tri(a,b,c){
        for(const point of [a,b,c]){pos.push(...point);rgb.push(col.r,col.g,col.b)}
      }
      const top=rings.at(-1),bottom=rings[0],n=top.length;
      for(let i=1;i<n-1;i++){
        tri(bottom[0],bottom[i],bottom[i+1]);
        tri(top[0],top[i+1],top[i]);
      }
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        for(let i=0;i<n;i++){
          const k=(i+1)%n;
          tri(a[i],b[i],b[k]);tri(a[i],b[k],a[k]);
        }
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geom.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    geom.computeVertexNormals();
    return new T.Mesh(geom,mat);
  }
  if(elder){
    const head=mesh("crown"),part=mesh("scale");
    const body=new T.InstancedMesh(part.geometry,mat,26);
    body.instanceMatrix.setUsage(T.DynamicDrawUsage);
    body.frustumCulled=false;
    group.name="Q • Long hồn";
    group.add(head,body);scene.add(group);
    return {group,head,body,link:new T.Object3D(),aim:new T.Vector3()};
  }
  const head=mesh("head"),tail=mesh("tail"),wing=mesh("wing"),left=wing.clone();
  tail.position.set(0,-1.8,-1.64);wing.position.set(2.33,.38,-1.22);
  left.position.set(-2.33,.38,-1.22);left.scale.x=-1;
  group.add(head,tail,wing,left,mesh("body"));
  group.name="Long linh "+(index+1);
  scene.add(group);
  return {group,head,wing,left,tail};
}
// Quỹ đạo và độ thuôn khớp với chuỗi vảy trong spirit_dragon.py.
function spiritPoint(v,t){
  const a=2.84+6.71*t,r=29-17*(1-clamp(t/.25,0,1))**2;
  return v.set(r*Math.cos(a),17-10*Math.sin(a)+3*Math.sin(2*a),r*Math.sin(a));
}
function coilSpirit(fx,ox,oz){
  const {group,head,body,link,aim}=elderSpirit??=makeHatchling(0,true);
  const u=(time-fx.at-.1)/1.32,fade=clamp((1-u)*5,0,1);
  group.visible=u>0&&u<1;
  if(!group.visible)return;
  group.position.set(ox+fx.x,heightAt(fx.x,fx.y),oz+fx.y);
  group.scale.setScalar(keeperScale);
  for(let i=0;i<=body.count;i++){
    const taper=Math.max(0,i-16);
    const t=Math.max(0,u-.019*(i-.044*taper*taper)*fade);
    const k=Math.max(.0001,Math.min(1,t*8,fade)*Math.min(1,(27-i)/10));
    spiritPoint(link.position,t);
    link.lookAt(spiritPoint(aim,t+.002));
    if(i===0){
      head.position.copy(link.position);head.quaternion.copy(link.quaternion);head.scale.setScalar(k);
    }else{
      link.scale.set(k,k,Math.min(1,k*1.52));link.updateMatrix();
      body.setMatrixAt(i-1,link.matrix);
    }
  }
  body.instanceMatrix.needsUpdate=true;
}
function syncHatchlings(ox,oz){
  if(!window.honMesh?.drake)return;
  const fx=selectedHero==="hon"&&minions.length&&skillFx.find(f=>f.kind==="summon");
  if(fx)coilSpirit(fx,ox,oz);
  else if(elderSpirit)elderSpirit.group.visible=false;
  while(hatchlings.length<minions.length)hatchlings.push(makeHatchling(hatchlings.length));
  hatchlings.forEach(({group,head,wing,left,tail},i)=>{
    const m=minions[i];
    group.visible=!!m;
    if(!m)return;
    const age=time-m.born,t=time*5+i*2.1;
    // Hiện ngay khi áp sát mục tiêu để người chơi luôn thấy nguồn sát thương.
    const grow=m.swingAt!=null?1:clamp((age-1.04-.07*i)/.29,0,1);
    const k=(1-(1-grow)**3)*clamp((m.until-time)/.35,0,1);
    let yaw=m.yaw??(.36*Math.sin(t*.45));
    const hit=Math.sin(Math.PI*clamp((time-(m.swingAt??-1))/.27,0,1));
    const a=tau*i/3;
    // Khi đợi lệnh bên chủ, dàn rộng đội hình để sừng và đuôi không che các bé.
    const rest=m.yaw==null?clamp(1-Math.max(0,Math.hypot(p.x-m.x,p.y-m.y)-30)/32,0,1):0;
    // Dàn ra hai cánh khi ba linh thú cùng áp sát. Giữ nguyên tọa độ va chạm.
    const gap=Math.min(...minions.map(other=>other===m?Infinity:dist(m,other)));
    const spread=clamp(1-gap/36,0,1);
    const side=[1,-1,0][i%3]*spread*21;
    const dx=Math.cos(yaw)*side+Math.cos(a)*(7+25*rest);
    const dz=-Math.sin(yaw)*side+Math.sin(a)*(7+21*rest);
    yaw-=Math.atan2(side,29);
    const x=m.x+dx+Math.sin(yaw)*hit*7;
    const z=m.y+dz+Math.cos(yaw)*hit*7;
    group.position.set(ox+x,heightAt(m.x,m.y)+22+3*Math.sin(t)+7*hit+rest*Math.max(0,-Math.sin(a))*28,oz+z);
    if(grow<1&&elderSpirit?.group.visible){
      const {group:coil,head}=elderSpirit;
      group.position.lerp(elderSpirit.aim.copy(head.position).multiplyScalar(keeperScale).add(coil.position),1-k);
    }
    group.scale.setScalar(Math.max(.001,2.14*k));
    group.rotation.set(-.28+.52*hit,yaw,.09*Math.cos(t),"YXZ");
    head.rotation.x=.13*Math.cos(t)-.25*hit;
    tail.rotation.y=.53*Math.sin(t);
    wing.rotation.z=.67*Math.sin(time*15+i);
    left.rotation.z=-wing.rotation.z;
  });
}
// Book echoes use independent skeletons and materials. Reuse them between volleys.
const bookMirrors=[];
function syncBookMirrors(ox,oz){
  let used=0;
  if(room&&mode!=="slide")for(const d of relicCombat.effects){
    if(d.kind!=="mirror")continue;
    let m=bookMirrors[used];
    if(m&&m.userData.owner!==hero){
      scene.remove(m);m.keeper?.skeleton.dispose();m.mat.dispose();
      m=null;
    }
    if(!m){
      m=heroBody(heroId);
      m.userData.owner=hero;
      m.mat.transparent=true;
      m.mat.color.set("#c3b2ff");
      m.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=8}});
      bookMirrors[used]=m;scene.add(m);
    }
    used++;
    const age=time-d.start,life=clamp((d.life-age)/.29,0,1);
    const born=ease(clamp(age/.16,0,1)),pulse=clamp((time-(d.shot??-9))/.4,0,1);
    const recoil=arena.reduced?0:Math.sin(Math.PI*pulse)*(1-pulse)**2;
    m.visible=true;
    m.rotation.set(-recoil*.32,d.yaw??heroYaw,0,"YXZ");
    m.position.set(ox+d.source.x,heightAt(d.source.x,d.source.y)+4+2*Math.sin(8*age+d.side),oz+d.source.y+V.feet);
    m.translateZ(-9*recoil);
    m.scale.setScalar(.84*(.76+.24*born)*(.76+.24*life));
    m.mat.opacity=(.56+.16*born)*life;
    if(m.mat.emissive)m.mat.emissive.set("#7640db").multiplyScalar(.7+recoil);
    if(m.keeper){
      copyPose(hero,m);
      const rig=m.keeper;
      const key=({gio:"cut",ninja:"throw",cung:"shoot",hon:"pulse",lua:"bash",nguyet:"reap",kysu:"lead",kim:"flick"})[rig.id]||"flash";
      keeperClip(rig,key,.32+.68*pulse,.85*(1-pulse*pulse));
    }else if(m.isDenV2)m.updateV2(m.rotation.y,false,age,time);
    else actionPose(m.parts,5,age,false,pulse);
  }
  for(let j=used;j<bookMirrors.length;j++)bookMirrors[j].visible=false;
}
function signatureVfx(ox,oz){
  syncBookMirrors(ox,oz);
  syncHatchlings(ox,oz);
  const hx=hero.position.x,hz=hero.position.z-V.feet;
  if(!customSkillVfx&&window.createSkillVfx)customSkillVfx=window.createSkillVfx({T,scene,glowSprite,heightAt});
  if(customSkillVfx)customSkillVfx.update(ox,oz,hx,hz,time,p,zones,skillFx,minions,clone,sampleBlade(ox,oz));
  // Tia cáo: vệt sáng ngắn tới quái bị làm chậm.
  for(const fx of skillFx)if(fx.kind==="petbolt"&&time-fx.at<.3&&!sigSeen.has(fx)){sigSeen.add(fx);const dx=fx.x2-fx.x,dy=fx.y2-fx.y,L=Math.hypot(dx,dy)||1,f=flat(plateGeo,"#ffd999",ox+(fx.x+fx.x2)/2,oz+(fx.y+fx.y2)/2,-Math.atan2(dy,dx),.3,false);f.m.geometry=new T.PlaneGeometry(L,6);f.m.position.y=14}
}

function buildHub(){
  if(window.buildHD2DHub){
    return window.buildHD2DHub({T,HUB,hubState,img,tx,texOf,sheet,glowSprite,floorAura,contactTex,registerOccluder,makeNpcFigure,actionPose,flat,scene,maxAniso,hubLight:V.hubLight});
  }
  const g=new T.Group();return {g,update(){}};
}

function ensureRoom(n){
  if(rooms[n])return rooms[n];
  terrainRoom=n;paths=roomTrails(n);
  const r=!n?buildHub():hasRelief(n)?buildGrotto(n):buildCave(n);
  if(n){
    if(!floor.tet&&!floor.street){
      const update=decorateOldCavern(n,{T,g:r.g,heightAt,glowSprite,floorAura});
      if(update){
        const original=r.update;
        r.update=t=>{original?.(t);update(t)};
      }
    }
    cavern.enclose(n,r,{T,glowSprite,floorAura,selfLit});
  }
  const [x,z]=roomPos(n);r.g.position.set(x,0,z);scene.add(r.g);
  r.paths=paths;
  return rooms[n]=r;
}
const syncLoot=createLootView(T,scene,glowSprite,heightAt);
function syncChests(n){
  const r=rooms[n];
  if(r.hasChests||!chests.length)return;
  r.hasChests=true;
  for(const [i,item] of chests.entries()){
    const {x,y}=item,m=buildModel("chest",2),halo=glowSprite("#ffc860",70);
    m.position.set(x,hasRelief(n)?heightAt(x,y):0,y);m.lid=m.parts.find(g=>g.userData.anim==="jaw");
    halo.position.set(x,22,y);r.g.add(m,halo);chestMeshes.push({m,halo,n,x,y,i,open:false});
  }
}
function disposeGroup(g){
  const resources=new Set(),shared=new Set([rockVoxMat,glowTex,...Object.values(rockVox),...Object.values(spriteTex),...Object.values(voxCache)]);
  g.traverse(o=>{
    billboards.delete(o);
    if(o.isInstancedMesh)o.dispose();
    if(o.geometry&&!o.isSprite)resources.add(o.geometry);
    for(const mat of [].concat(o.material||[])){
      resources.add(mat);
      for(const t of [mat.map,mat.emissiveMap])if(t)resources.add(t);
    }
  });
  for(const r of resources)if(!shared.has(r))r.dispose();
  scene.remove(g);
}
function syncFloor(){
  if(builtFloor===floor)return;
  builtFloor=floor;
  rooms.slice(1).forEach(r=>disposeGroup(r.g));
  rooms.length=1;floorPaint.length=1;chestMeshes.length=0;
  for(let i=trees.length-1;i>=0;i--)if(trees[i].userData.tree.n)trees.splice(i,1);
  for(const link of passages.values())disposeGroup(link.g);
  for(const t of trail)t.userData.born=-9;
  for(const f of flats)f.m.visible=false;
  trailAt=-9;idleSince=time;
  passages.clear();trampleRoom=wRoom=-1;dotKind="";
  const [lx,lz]=roomPos(0);rooms[0].g.position.set(lx,0,lz);
}
function ensurePassages(n){
  for(const [dir,[dx,dz]] of Object.entries(directions)){
    const other=doorTarget(n,dir);
    if(other===null||other===0)continue;
    const key=bridgeKey(n,other);
    if(passages.has(key))continue;
    const [ox,oz]=roomPos(n),length=dx?GAP:GAPZ,width=C.door.width,g=new T.Group();
    g.position.set(ox+W*(1+dx)/2,0,oz+H*(1+dz)/2);g.rotation.y=-Math.atan2(dz,dx);
    const iron=new T.MeshLambertMaterial({color:"#60505c"});
    function beam(parent,x,y,z,w,h,d,mat){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
      m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
    }
    cavern.tunnel(g,length,width,roomBiome(n),{T,glowSprite,selfLit});
    const gates=[];
    for(const x of [0,length]){
      const posts=new T.Group();posts.position.x=x;g.add(posts);
      for(let i=0;i<7;i++)beam(posts,0,V.wallHeight/2,(i/6-.5)*(width-8),7,V.wallHeight,7,iron);
      const lampX=x+(x===0?-1:1)*(C.wall+14),z=width/2+9;
      const frame=new T.MeshBasicMaterial({color:"#b177dd"}),lamp=new T.MeshBasicMaterial({color:"#201a29"});
      beam(g,lampX,15,z,5,30,5,iron);beam(g,lampX,29,z,17,4,17,frame);beam(g,lampX,37,z,12,12,12,lamp);
      beam(g,lampX,45,z,17,4,17,frame);beam(g,lampX,49,z,8,4,8,frame);
      const halo=glowSprite("#ffd479",62);halo.position.set(lampX,36,z);g.add(halo);
      gates.push({posts,frame,lamp,halo});
    }
    scene.add(g);passages.set(key,{g,n,other,gates});
  }
}
function showPassages(from,to){
  for(const {g,n,other,gates} of passages.values()){
    g.visible=[n,other].some(i=>i===from||i===to);
    if(!g.visible)continue;
    for(const [i,gate] of gates.entries()){
      const end=i?other:n,crossing=to!==null&&(n===from&&other===to||other===from&&n===to);
      const open=crossing||(end===room?doorOpen:!end||cellOf(end).cleared);
      gate.posts.position.y=open?-V.wallHeight*(end===room&&!crossing?doorLift:1):0;
      gate.halo.visible=open;gate.frame.color.set(open?"#c88a4b":"#65516e");gate.lamp.color.set(open?"#ffe699":"#e36652");
    }
  }
}

function build(){
  seasonTrees();
  rooms[0]=ensureRoom(0);
  // Nhân vật là mô hình 3D xếp hộp (Gemini), tay chân cử động riêng.
  // Không nhận ánh sáng: màu áo luôn đúng, không bị đèn đóm làm trắng xóa hay bóng đêm làm chìm.
  // Ba anh hùng trên thảm đỏ.
  // Anh hùng sống trong lâu đài: vị trí và hoạt động lấy từ hubState.heroes (hero-life.js).
  for(const h of hubState.heroes){const m=heroBody(h.id);if(!m)continue;m.userData.life=h;m.userData.id=h.id;
    m.add(makeContactShadow(16,10,.68));
    rooms[0].g.add(m);lobbyFigs.push(m)}
  heroRing=new T.Mesh(new T.RingGeometry(15,18,32),new T.MeshBasicMaterial({color:"#ffe9a0",transparent:true,opacity:.16,depthWrite:false}));heroRing.rotation.x=-Math.PI/2;scene.add(heroRing);
  heroShadow=makeContactShadow(17,11,.76);scene.add(heroShadow);
  setHero(selectedHero);
  resize();ready=true;window.view3dDungeon=true;
}

// ---------- Vẽ mỗi khung ----------
const v3=new T.Vector3();
let lastNow=performance.now();
function screen(ox,oz,x,y,h){v3.set(ox+x,h,oz+y).project(camera);return [(v3.x+1)/2*hudW,(1-v3.y)/2*hudH,v3.z]}
const bossLight=new T.PointLight("#c9a8ff",0,220,0);scene.add(bossLight);
let festivalLines;
function syncFestivalArts(ox,oz,active){
  if(festivalLines)festivalLines.visible=false;
  if(!active)return;
  if(!festivalLines){
    festivalLines=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),2048);
    festivalLines.frustumCulled=false;scene.add(festivalLines);
  }
  const mesh=festivalLines,axis=new T.Vector3(0,1,0),dir=new T.Vector3(),obj=new T.Object3D(),color=new T.Color();
  mesh.count=0;
  function segment(x,y,z,X,Y,Z,w,c){
    if(mesh.count>=mesh.instanceMatrix.count)return;
    const cx=(x+X)/2,cy=(y+Y)/2;
    obj.position.set(ox+cx,Math.max(0,heightAt(cx,cy))+(z+Z)/2,oz+cy);
    dir.set(X-x,Z-z,Y-y);
    obj.scale.set(w,dir.length()+.5,w);
    obj.quaternion.setFromUnitVectors(axis,dir.normalize());
    obj.updateMatrix();
    mesh.setMatrixAt(mesh.count,obj.matrix);
    mesh.setColorAt(mesh.count++,color.set(c));
  }
  for(const e of enemies)if(!e.spawnWarning)tetArts.draw(e,segment);
  mesh.visible=mesh.count>0;
  if(mesh.visible){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
}
function syncFoe(e,ox,oz){
  let m=foes.get(e);
  if(m){m.userData.owl=e.owlWarn?"!":""}
  const boss=e.type==="boss",charging=e.type==="shooter"&&e.phase==="warn";
  // Quái là mô hình 3D xếp hộp (Gemini): sên, quái phun, trùm Bướm Đêm.
  if(!m){
    const kind=boss?(e.variant||e.bossKind):e.type;
    const fallback=boss?"moth":e.type==="shooter"||e.type==="golem"?"spitter":"slug";
    const unit=e.variant?2.7:boss||e.type==="bat"?2:e.type==="golem"?2.6:e.type==="shooter"?3:2.3;
    const festival=floor.tet&&tetFoes.model(e.type);
    m=e.street?streetModels.build(T,e):festival?buildModel(kind,tetFoes.units[e.type],false,festival):buildModel(kind,unit)||buildModel(fallback,unit);
    if(boss||e.elite)selfLit(m.mat,boss?.56:.32);
    scene.add(m);foes.set(e,m);
  }
  // Nhịp chuyển động cộng dồn theo thời gian: đổi tốc độ (trùm báo đòn) không làm cánh nhảy cóc.
  const u=m.userData,dt=Math.min(.05,Math.max(0,time-(u.t??time)));u.t=time;
  const vx=dt?(e.x-(u.x??e.x))/dt:0,vz=dt?(e.y-(u.y??e.y))/dt:0;u.x=e.x;u.y=e.y;
  u.spd=(u.spd||0)+(Math.hypot(vx,vz)-(u.spd||0))*Math.min(1,dt*8);
  u.ph=(u.ph||e.x*.05)+dt*(boss?(e.phase==="warn"?16:e.phase==="dash"?22:7):e.type==="bat"?(e.phase==="dive"?10:24):6+u.spd*.08);
  if(!e.street)animModel(m,u.ph,e.type==="golem"?Math.min(1,u.spd/20):0,charging?1-e.timer/C.shooter.warning:0);
  // Ngẩng mặt về camera. Chân, càng và lá xoay nhẹ hơn cánh dơi, cánh cú.
  if(e.variant&&!floor.tet){
    m.rotation.x=-.4;
    if(e.variant!=="snowOwl"&&e.variant!=="eclipseBat"){
      for(const joint of m.parts){
        const anim=joint.userData.anim;
        if(anim!=="wingL"&&anim!=="wingR")continue;
        const side=anim==="wingL"?-1:1;
        joint.rotation.y=side*.14*Math.sin(u.ph);
        joint.rotation.z=side*.16*Math.cos(u.ph);
      }
    }
  }
  m.visible=!(warning||e.spawnWarning);
  // Giữ sắc độ quái trong vùng tối, nổi bật khi đến gần hoặc chuẩn bị đánh.
  const near=boss||e.elite||e.lit||charging||dist(p,e)<=C.dangerRadius||hasRelief(room);
  const mat=m.mat;mat.color.setScalar(near?(boss?1.2:1.5):V.farTint);
  const hit=time-(e.hitAt??-9)<.09;
  // Trúng đòn: tóe tia theo màu anh hùng; Kiếm Khách Gió để lại vệt chém hình cung.
  if(e.hitAt!==undefined&&e.hitAt!==m.lastHit){m.lastHit=e.hitAt;const hx=m.position.x,hz=m.position.z;burst(hx,hz,selectedHero==="suong"?14:8);emitFx(selectedHero,hx,16,hz,6,6,45);if(selectedHero==="gio")flat(arcGeo,"#fff0b0",hx,hz,Math.random()*6.283,.25,false)}
  mat.emissive.set(time-(e.critAt??-9)<.12?"#ffc23a":e.hitFrame||hit?"#ffffff":e.lit||charging?"#5a4a20":boss?(bossEnraged(e)?"#702909":"#3b2220"):near?"#161616":"#000000");
  const frost=e.frostUntil>time&&e.slow>0;
  const flashing=hit||e.hitFrame||time-(e.critAt??-9)<.12;
  e.hitFrame=false;
  // Bị choáng: nháy vàng; bị làm chậm: phủ xanh băng.
  if(!flashing){
    if(e.stun>0)mat.emissive.set(Math.floor(time*8)%2?"#6a5a10":"#000000");
    else if(frost){
      const k=Math.min(1,(e.frostUntil-time)/.4,e.slow/.4);
      mat.color.r*=1-.28*k;
      mat.color.b*=1+.12*k;
      mat.emissive.g+=.073*k;
      mat.emissive.b+=.17*k;
    }else if(e.slow>0)mat.emissive.set("#1d4a6a");
  }
  const shake=boss&&e.phase==="warn"?Math.sin(time*90)*2:0;
  // Bay lượn êm: trùm nhấp nhô chậm, nghiêng người theo hướng bay.
  // Trùm: hình bám theo vị trí mô phỏng thật nhanh nhưng êm, cú bật lùi khi đâm cột thành cú nảy thay vì dịch chuyển tức thời.
  if(u.rx===undefined||!boss||floor.tet){u.rx=e.x;u.rz=e.y}else{const f=1-Math.exp(-dt*22);u.rx+=(e.x-u.rx)*f;u.rz+=(e.y-u.rz)*f}
  const bat=e.type==="bat";
  m.position.set(ox+u.rx+shake,Math.max(0,heightAt(u.rx,u.rz))+(boss&&!floor.tet?V.bossHeight+Math.sin(time*2.2)*5:bat?(e.phase==="dive"?10:22)+Math.sin(u.ph*.5)*4:0),oz+u.rz+V.feet);
  // Trúng đòn: bẹp rồi nảy về dần thay vì bật tắt.
  const sq=Math.max(0,1-(time-(e.hitAt??-9))/.22),bump=Math.sin(sq*Math.PI)*.25*sq;
  // Sên bò kiểu co duỗi theo nhịp; quái phun phập phồng; trùm giữ dáng.
  const crawl=boss?0:e.type==="shooter"?Math.sin(u.ph*.8)*.05:Math.sin(u.ph)*.09*Math.min(1,u.spd/30+.3);
  m.scale.set((1+bump)*(1+crawl),(1-bump)*(1-crawl*.6),(1+bump)/(1+crawl*.5)).multiplyScalar(foeScale(e));
  // Hướng quay xoay mượt theo đường ngắn nhất: sên theo hướng bò, quái phun nhìn người chơi, trùm quay mặt ra.
  const faceZ=e.type==="bat"||e.type==="golem";
  const want=e.street?(e.run?Math.PI/2-e.run.a:e.guardUntil>time?Math.PI/2-e.guardAngle:Math.atan2(p.x-e.x,p.y-e.y)):boss?Math.max(-.35,Math.min(.35,-vx*.002)):e.type==="shooter"||(faceZ&&u.spd<5)?Math.atan2(p.x-e.x,p.y-e.y):faceZ?Math.atan2(vx,vz):u.spd>5?Math.atan2(-vz,vx):(u.yaw??-.5);
  if(u.yaw===undefined)u.yaw=want;
  // Giới hạn tốc độ quay ~5 rad/s để không quay ngoắt khi khung hình chậm.
  {let d=want-u.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));u.yaw+=Math.max(-5*dt,Math.min(5*dt,d*Math.min(1,dt*(boss?4:7))))}
  m.rotation.y=boss?0:u.yaw;m.rotation.z=boss?u.yaw:0;
  if(e.street){
    m.position.y=Math.max(0,heightAt(e.x,e.y));
    m.rotation.set(0,u.yaw,0);
    streetModels.pose(m,e,dt);
  }
  if(floor.tet)tetFoes.animate(m,e,dt);
  m.userData.at=[ox+u.rx,oz+u.rz+V.feet,boss];
  // Đèn tím mờ bám theo trùm: thấy màu cánh và khối 3D trong hang tối.
  if(boss){bossLight.position.set(ox+u.rx,V.bossHeight+50,oz+u.rz+60);bossLight.intensity=.33*environment(room).localLight}
}
function label(text,x,y,font,fill="#f4ffd0"){
  g.font=font;g.lineJoin="round";g.lineWidth=4;g.strokeStyle="rgba(14,20,24,.9)";g.fillStyle=fill;g.strokeText(text,x,y);g.fillText(text,x,y);
}
const hubHeader=document.querySelector("main header");
function workBubble(person,x,y,ox,oz){
  const limit=hubHeader.offsetTop+hubHeader.offsetHeight+6;
  if(y-35>=limit){drawBubble(person.emote,x,y);return}
  const [fx,fy]=screen(ox,oz,person.x,person.y,0);
  if(fy>0)drawBubble(person.emote,fx,Math.max(limit,fy+6),true);
}
function drawBubble(text,sx,sy,below=false){
  g.save();
  g.font='700 13px "Segoe UI",system-ui,sans-serif';
  const tw=Math.ceil(g.measureText(text).width),bw=Math.max(36,tw+20),bh=26,bx=clamp(Math.round(sx-bw/2),5,hudW-bw-5),by=Math.round(below?sy+8:sy-bh-8);
  // Subtle drop shadow
  g.fillStyle="rgba(6,10,16,.38)";
  g.beginPath();g.roundRect(bx+1,by+3,bw,bh,11);g.fill();
  // Parchment pill + warm dark border
  g.fillStyle="#fff9eb";g.strokeStyle="#2d201c";g.lineWidth=2;
  g.beginPath();g.roundRect(bx,by,bw,bh,11);g.fill();g.stroke();
  // Speech tail
  const edge=below?by:by+bh,sign=below?-1:1,tip=clamp(sx,bx+12,bx+bw-12);
  g.beginPath();g.moveTo(tip-5,edge-sign);g.lineTo(tip,edge+6*sign);g.lineTo(tip+5,edge-sign);g.closePath();g.fill();
  g.beginPath();g.moveTo(tip-5,edge);g.lineTo(tip,edge+6*sign);g.lineTo(tip+5,edge);g.stroke();
  g.fillStyle="#241816";g.textAlign="center";g.textBaseline="middle";
  g.fillText(text,sx,by+bh/2+.5);
  g.restore();
}
// Party rigs are independent of the player and the NPCs in the castle.
const helpers=new Map();
let rescueCage,allyDecoy;
const helperClips={
  gio:["cut","rise"],lua:["bash","guard"],kysu:["lead","flash"],ninja:["throw","flash"],
  cung:["shoot","volley"],hon:["pulse","summon"],kim:["pump","flash"],nguyet:["reap","flash"]
};
function makeRescueCage(){
  const cage=new T.Group(),box=new T.BoxGeometry(),iron=new T.MeshLambertMaterial({color:"#374661"}),
    brass=new T.MeshLambertMaterial({color:"#ffc468"});
  function bar(x,y,z,w,h,d,mat=iron){
    const mesh=new T.Mesh(box,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
    mesh.castShadow=true;cage.add(mesh);
  }
  for(const y of [3,62]){
    for(const s of [-1,1]){
      bar(0,y,s*27,57,4,3);bar(s*27,y,0,3,4,53);
      bar(s*27,y,27,6,6,6,brass);bar(s*27,y,-27,6,6,6,brass);
    }
  }
  for(const s of [-1,1])for(const d of [-27,-12,12,27]){
    bar(d,32,s*27,2,60,2);
    if(Math.abs(d)<27)bar(s*27,32,d,2,60,2);
  }
  bar(0,21,27,28,3,3);bar(0,21,29,11,10,3,brass);bar(0,21,31,3,5,1);
  scene.add(cage);return cage;
}
function updateHelpers(ox,oz,sliding){
  for(const model of helpers.values())model.visible=false;
  if(rescueCage)rescueCage.visible=false;
  if(allyDecoy)allyDecoy.visible=false;
  if(!room||sliding)return;
  const guest=rescueParty.guest();
  function show(a,visitor){
    if(a.hp<=0)return;
    let m=helpers.get(a.id);
    if(!m){
      const npc=a.tool?{...a}:null;
      m=npc?makeNpcFigure(npc):heroBody(a.id);
      m.userData.npc=npc;
      if(!npc)m.add(makeContactShadow(15,10,.66));
      scene.add(m);helpers.set(a.id,m);
    }
    const walking=!!a.walking,skillT=time-a.cast,hitT=time-a.attack;
    const action=skillT<.6?7:hitT<.34?5:0;
    const beat=action?Math.sin(Math.PI*(action===7?skillT/.6:hitT/.34)):0;
    const hop=walking&&!arena.reduced?Math.abs(Math.sin(time*12))*2:0;
    m.visible=true;
    m.position.set(ox+a.x,heightAt(a.x,a.y)+hop+beat*3,oz+a.y);
    m.scale.setScalar(visitor?.76:.83);
    if(a.id==="ninja"&&!visitor&&time-a.cast<1.35)m.visible=false;
    if(time<a.dash)m.scale.y*=.78;
    if(time-a.hit<.23)m.scale.y*=.83;
    if(a.tool){
      m.userData.npc.dir=a.dir;
      m.animate(action?1.5+beat:time,action?0:1,false);
    }else if(m.isDenV2)m.updateV2(a.dir,walking,time,time);
    else{
      m.rotation.y=a.dir;
      animModel(m,time*12,walking?1:0);
      actionPose(m.parts,action,time,walking,action===7?skillT/.6:action===5?hitT/.34:undefined);
      poseKeeper(m,time,walking,beat*.7);
      if(m.keeper&&!visitor){
        const key=time<a.dash?"dash":helperClips[a.id]?.[action===7?1:0]||"flash";
        const u=time<a.dash?clamp(1-(a.dash-time)/.2,0,1):action===7?skillT/.6:hitT/.34;
        if((action||time<a.dash)&&m.keeper.clips[key])keeperClip(m.keeper,key,u,Math.sin(u*Math.PI),false,walking&&time>=a.dash);
      }
    }
    m.rotation.z=.12*beat;
    if(visitor&&rescueParty.encounter.locked){
      rescueCage??=makeRescueCage();rescueCage.visible=true;
      rescueCage.position.set(ox+a.x,heightAt(a.x,a.y),oz+a.y);
    }
  }
  const decoy=rescueParty.effects.find(f=>f.kind==="stealth"&&f.a.hp>0);
  if(decoy){
    if(!allyDecoy){
      allyDecoy=heroBody("ninja");allyDecoy.scale.setScalar(.82);
      allyDecoy.mat.transparent=true;allyDecoy.mat.opacity=.52;allyDecoy.mat.color.set("#b89bff");
      scene.add(allyDecoy);
    }
    allyDecoy.visible=true;
    allyDecoy.position.set(ox+decoy.x,heightAt(decoy.x,decoy.y),oz+decoy.y);
    poseKeeper(allyDecoy,time,false);
    if(allyDecoy.keeper)keeperClip(allyDecoy.keeper,"decoy",(time-decoy.start)/1.35,1);
  }
  if(guest)show(guest,true);
  for(const a of rescueParty.team)show(a,false);
}
function drawHelpers(ox,oz){
  const guest=rescueParty.guest();
  if(!guest&&!rescueParty.team.length)return;
  g.save();g.textAlign="center";
  const project=(a,h)=>screen(ox,oz,a.x,a.y,heightAt(a.x,a.y)+h);
  for(const f of rescueParty.effects){
    const k=f.kind,u=(time-f.start)/(f.end-f.start);
    const color=f.a.id==="east"?"#87eaff":f.a.id==="west"?"#ff9945":hfx(f.a.id).c[0];
    const [x,y]=project(f,15),[x0,y0]=project({x:f.x0,y:f.y0},22);
    g.strokeStyle=g.fillStyle=g.shadowColor=color;g.shadowBlur=6;g.lineWidth=2;
    g.globalAlpha=Math.min(.9,Math.max(0,4*(1-u)));
    if(["attack","spear","wind"].includes(k)){
      const t=k==="attack"?u:Math.min(1,u*3),dx=x-x0,dy=y-y0;
      g.beginPath();g.moveTo(x0+dx*Math.max(0,t-.42),y0+dy*Math.max(0,t-.42));
      g.lineTo(x0+dx*t,y0+dy*t);g.stroke();
      g.beginPath();g.arc(x0+dx*t,y0+dy*t,k==="attack"?3:6,0,tau);g.fill();
    }else{
      const radius=Math.abs(project({x:f.x+f.r,y:f.y},15)[0]-x);
      const r=radius*(k==="flash"||k==="ice"?Math.min(1,3*u):1);
      g.beginPath();g.ellipse(x,y,r,r*.78,0,0,tau);g.stroke();
      g.globalAlpha*=.15;g.fill();g.globalAlpha*=5;
      for(let n=0;n<6;n++){
        const angle=tau*n/6+u*3,dx=r*Math.cos(angle),dy=.78*r*Math.sin(angle);
        const fall=(u*3+n*.37)%1;
        g.beginPath();
        if(k==="rain"){g.moveTo(x+dx*.7,y+dy*.7-52*(1-fall));g.lineTo(x+dx*.7-4,y+dy*.7-52*(1-fall)+12);g.stroke()}
        else if(k==="ice"){g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke()}
        else{g.arc(x+dx,y+dy-(k==="torch"||k==="poison"?fall*24:0),k==="summon"?4:2.5,0,tau);g.fill()}
      }
    }
  }
  g.shadowBlur=0;g.globalAlpha=1;
  if(guest){
    const [x,y]=project(guest,76);
    const msg=!rescueParty.ready()?"Dọn quái để cứu ":rescueParty.encounter.locked?"Giải cứu ":"Gặp ";
    label(msg+guest.name,x,y,'800 14px "Segoe UI",sans-serif',"#ffe7a0");
  }
  for(const a of rescueParty.team){
    if(a.hp<=0)continue;
    const [x,y]=project(a,72);
    g.fillStyle="#081624";g.fillRect(x-24,y,48,7);
    g.fillStyle=time-a.hit<.26?"#ff9984":"#6ff4cd";g.fillRect(x-22,y+2,44*a.hp/a.max,3);
    const text=time<a.dash?"Né!":time-a.cast<1?a.skill.name:a.name;
    label(text,x,y-4,'700 12px "Segoe UI",sans-serif',time-a.cast<1?"#ffe497":"#abffe7");
  }
  g.restore();
}
function renderHud(ox,oz){
  g.save();
  g.setTransform(hudDpr,0,0,hudDpr,0,0);
  g.clearRect(0,0,hudW,hudH);g.textAlign="center";
  const age=reward?time-reward.at:Infinity;
  if(room)drawEliteMarkers(g,(x,y)=>screen(ox,oz,x,y,8));
  if(room)drawRelics(g,(x,y,h)=>screen(ox,oz,x,y,h),true);
  if(room)blessings.draw(g,(x,y,h)=>screen(ox,oz,x,y,h));
  if(room&&mode!=="slide")drawHelpers(ox,oz);
  if(room)coop.draw(g,(x,y,h)=>screen(ox,oz,x,y,h));
  if(dungeonStation()){const [x,y,z]=screen(ox,oz,W/2,midY,6);if(z<1)drawDungeonStation(x,y,true)}
  if(age<C.pickup.labelTime){const [x,y,z]=screen(ox,oz,p.x,p.y,80+40*age);if(z<1){g.globalAlpha=1-age/C.pickup.labelTime;label(reward.name,x,y,'700 15px "Segoe UI",sans-serif',"#f1ffc0");g.globalAlpha=1}}
  if(comboTime>0){const [x,y,z]=screen(ox,oz,p.x,p.y,86);if(z<1)label("x"+combo+"!",x,y,'800 28px "Segoe UI",sans-serif',"#f1ffc0")}
  const boss=enemies.find(e=>e.type==="boss"||e.type==="mini");
  if(boss&&mode!=="slide"){
    drawBossGauge(g,boss,hudW);
    if(boss.phase==="stun"){const [sx,sy,sz]=screen(ox,oz,boss.x,boss.y,0);if(sz<1)label(boss.fall?"Té xe!":"Choáng",sx,boss.fall?sy-48:sy+26,'700 15px "Segoe UI",sans-serif',"#fff6ca")}
  }
  if(!room){
    if(typeof induction!=="undefined")induction.draw(g,(x,y,h)=>screen(ox,oz,x,y,h));
    for(const d of hubState.dummies){
      const age2=time-d.hitAt;if(age2>=0&&age2<.9){const [x,y,z]=screen(ox,oz,d.x,d.y,65+age2*42);if(z<1)label(String(d.lastDmg),x,y,'800 19px "Segoe UI",sans-serif',"#ffdfa2")}
    }
    for(const n of hubState.npcs){
      if(mode==="dialog")break;
      const [x,y,z]=screen(ox,oz,n.x,n.y,guardColors[n.id]||n.id==="quest"?145:137);
      if(z>=1||x<0||x>hudW||y<0||y>hudH)continue;
      if(n.emote){workBubble(n,x,y,ox,oz);continue}
      const status=castleJobs.status(n.id);
      if(status==="paid"||dist(n,p)>430)continue;
      const c=status==="ready"?"#78ffc1":status==="offer"?"#ffd165":"#abe1ff";
      g.save();g.translate(x,y-10+Math.sin(time*3+n.x)*1.6);
      g.fillStyle="#181831";g.strokeStyle=c;g.lineWidth=1.7;
      g.beginPath();g.moveTo(0,-13);g.lineTo(11,-4);g.lineTo(9,6);g.lineTo(0,13);g.lineTo(-9,6);g.lineTo(-11,-4);g.closePath();g.fill();g.stroke();
      g.fillStyle=c;g.textAlign="center";g.textBaseline="middle";g.font='900 16px "Segoe UI",sans-serif';
      g.fillText(status==="ready"?"✓":status==="offer"?"!":"…",0,-1);g.restore();
    }
    // Crisp high-DPI speech bubbles for hub heroes (separate from 3D rendering).
    for(const m of lobbyFigs){
      const h=m.userData.life;
      if(mode==="dialog"||!h||h.hidden||!h.emote)continue;
      const [sx,sy,sz]=screen(ox,oz,h.x,h.y,(m.sprH||88)+21);
      if(sz<1&&sx>-80&&sx<hudW+80&&sy>-40&&sy<hudH+40)workBubble(h,sx,sy,ox,oz);
    }
  }else{
    for(const [e,m] of foes){
      if(!m.visible||!m.userData.owl)continue;
      const [sx,sy,sz]=screen(ox,oz,e.x,e.y,68);
      if(sz<1)drawBubble(m.userData.owl,sx,sy);
    }
  }
  // Số sát thương & CRITICAL kiểu Soul Knight nổi lên trên quái
  if(typeof dmgPopups!=="undefined"&&dmgPopups.length){
    for(let i=dmgPopups.length-1;i>=0;i--){
      const d=dmgPopups[i],age=time-d.at;
      if(age>.72||window.hddPrefs?.numbers===false){dmgPopups.splice(i,1);continue}
      const [sx,sy,sz]=screen(ox,oz,d.x,d.y,44+age*46);
      if(sz>=1)continue;
      g.globalAlpha=Math.max(0,1-age/.72);
      if(d.crit){
        label(String(d.val),sx,sy-8,'900 18px ui-monospace,Consolas,monospace',"#ff5247");
        label("CRIT!",sx,sy+8,'900 11px ui-monospace,Consolas,monospace',"#ffe478");
      }else{
        label(String(d.val),sx,sy,'800 14px ui-monospace,Consolas,monospace',"#fff6cc");
      }
      g.globalAlpha=1;
    }
  }
  if(room){
    drawPlayerHit(g,hudW,hudH);
    if(time<p.stunnedUntil||time<p.barkUntil){
      const [x,y]=screen(ox,oz,p.x,p.y,selectedHero==="suong"?95:80);
      const scale=clamp(Math.abs(screen(ox,oz,p.x+24,p.y,0)[0]-x)/24,.8,1.65);
      drawStunStars(g,x,Math.max(22*scale,y-52*scale),scale);
    }
  }
  bossIntro.draw(g,hudW,hudH);
  g.restore();
}
const lightTarget={sky:new T.Color(),ground:new T.Color(),sun:new T.Color(),bg:new T.Color()};
const hubExterior=new T.Color(),hubInterior=new T.Color(),lightColor=new T.Color();
const directionTarget=new T.Vector3();
let lightReady=false,localLight=1,hubNight=0;
scene.background=new T.Color();
function updateLighting(a,b,k,hubWeight,hubY,dt){
  const lerp=T.MathUtils.lerp;
  for(const key of ["sky","ground","sun","bg"]){
    lightTarget[key].set(a[key]).lerp(lightColor.set(b[key]),k);
  }
  let fill=lerp(a.hemi,b.hemi,k),keyLight=lerp(a.sunI,b.sunI,k);
  let fog=.00021,punctual=lerp(a.localLight,b.localLight,k),shadowStrength=.78;
  directionTarget.set(-475,650,-310).normalize();

  const phase=(hubState.time01-.5)*tau,solar=Math.cos(phase);
  const day=ease(clamp((solar+.30)/1.15,0,1)),night=1-day;
  const dusk=4*day*night;
  if(hubWeight>0){
    const inside=ease(clamp((1190-hubY)/200,0,1));
    hubExterior.set("#dceeff").lerp(lightColor.set("#ffc09a"),dusk*.38).lerp(lightColor.set("#a2c4ff"),night);
    hubInterior.set("#f1ecff").lerp(lightColor.set("#ffdbba"),dusk*.32).lerp(lightColor.set("#d1d4ff"),night);
    lightTarget.sky.lerp(hubExterior.lerp(hubInterior,inside),hubWeight);
    hubExterior.set("#91a68a").lerp(lightColor.set("#7184a8"),night);
    hubInterior.set("#967c66").lerp(lightColor.set("#8a6b65"),night);
    lightTarget.ground.lerp(hubExterior.lerp(hubInterior,inside),hubWeight);
    hubExterior.set("#fff4dc").lerp(lightColor.set("#ffad70"),dusk*.58).lerp(lightColor.set("#b9d2ff"),night);
    hubInterior.set("#fff0db").lerp(lightColor.set("#ffc480"),dusk*.5+night*.38);
    lightTarget.sun.lerp(hubExterior.lerp(hubInterior,inside),hubWeight);
    hubExterior.set("#284366").lerp(lightColor.set("#4a2938"),dusk*.6).lerp(lightColor.set("#111b30"),night);
    lightTarget.bg.lerp(hubExterior,hubWeight);
    fill=lerp(fill,lerp(1.24+.32*day,1.57+.13*day,inside),hubWeight);
    keyLight=lerp(keyLight,lerp(.49+.94*day+.22*dusk,.62+.62*day+.12*dusk,inside),hubWeight);
    fog=lerp(fog,.00014+dusk*.00006+night*.00010,hubWeight);
    punctual=lerp(punctual,lerp(.37+.41*night,.78,inside),hubWeight);
    // East is +X. Arc height controls footprint length. Near nightfall,
    // fade to soft overhead moonlight instead of a second long solar shadow.
    const horizon=ease(clamp((solar+.54)/.58,0,1));
    const east=-Math.sin(phase)*(.18+.79*horizon);
    const height=1.25-.45*horizon+.55*Math.max(0,solar);
    const north=.19+.15*(1-solar);
    directionTarget.lerp(shadowCorner.set(east,height,-north).normalize(),hubWeight);
    shadowStrength=lerp(.78,lerp(.39+.44*day+.13*dusk,.46+.22*day,inside),hubWeight);
  }else if(runNight){
    // Nhiệt độ và cường độ riêng theo lượt đêm, áp dụng chung cho mọi phòng.
    lightTarget.sky.lerp(lightColor.set("#9dbfff"),.39);
    lightTarget.sun.lerp(lightColor.set("#b7ceff"),.6);
    keyLight*=.76;
    punctual*=1.16;
  }

  if(!hubWeight){
    lightTarget.bg.set("#030309");
    fill*=.94;keyLight*=.8;punctual*=1.22;
    // Cavern light comes from a fixed opening per region, independent of the camera.
    const biome=roomBiome(room);
    directionTarget.set((biome===2 || biome===4) ? .48 : -.48, 1, (biome===3 || biome===4) ? .32 : -.32).normalize();
  }
  // Carry light and fog across instant portal transfers as well as animated door slides.
  const blend=lightReady?1-Math.exp(-dt*9):1;
  lightReady=true;
  hemi.color.lerp(lightTarget.sky,blend);hemi.groundColor.lerp(lightTarget.ground,blend);
  hemi.intensity=lerp(hemi.intensity,fill,blend);
  sun.color.lerp(lightTarget.sun,blend);sun.intensity=lerp(sun.intensity,keyLight,blend);
  sunDirection.lerp(directionTarget,blend).normalize();
  sun.shadow.intensity=lerp(sun.shadow.intensity,shadowStrength,blend);
  scene.background.lerp(lightTarget.bg,blend);scene.fog.color.copy(scene.background);
  scene.fog.density=lerp(scene.fog.density,fog,blend);
  localLight=lerp(localLight,punctual,blend);hubNight=lerp(hubNight,night,blend);
}
render=function(){
  const hint=el("hint");hint.hidden=mode!=="play"||time>=C.realism.hintSeconds+C.realism.hintFade;
  hint.style.opacity=clamp((C.realism.hintSeconds+C.realism.hintFade-time)/C.realism.hintFade,0,1);
  const stock=flies.filter(f=>f.state==="orbit").length;
  el("stock").textContent=stock+" / "+flies.length;
  if(typeof syncSkBars==="function")syncSkBars();
  el("coins").textContent=room?coins:save.coins;
  el("wave").textContent=dungeonHud();
  const now=performance.now(),dt=Math.min(.05,(now-lastNow)/1000);lastNow=now;
  if(!ready){g.clearRect(0,0,W,H);return}
  syncFloor();
  const sliding=mode==="slide",from=sliding?slideFrom:room,to=sliding?slideTo:from,k=sliding?ease(slide):0;
  ensureRoom(from);ensurePassages(from);
  if(sliding){ensureRoom(to);ensurePassages(to)}
  const [ox,oz]=roomPos(from),[targetX,targetZ]=roomPos(to),[dx,dz]=sliding?directions[slideDir]:[0,0];
  const shiftX=dx*GAP*k,shiftZ=dz*GAPZ*k;
  const length=Math.hypot(CAM_H,CAM_B),slope=Math.tan(camera.fov*Math.PI/360);
  // Keep character scale as the hall camera tilts down toward the tile map.
  const hallWeight=sliding?(from===0?1-k:to===0?k:0):Number(from===0);
  const pitch=T.MathUtils.lerp(Math.atan2(CAM_H,CAM_B),Math.PI*0.37,hallWeight);
  const camHeight=length*Math.sin(pitch),camBack=length*Math.cos(pitch);
  const hubZoom=Math.min(zoom,HUB.w*(camHeight-camBack*slope)/(2*length*camHeight*slope*camera.aspect),HUB.h*(camHeight-camBack*slope)/(2*length*length*slope));
  const camZoom=from?Math.min(maxZoom(),dungeonZoom):hubZoom;
  const farX=length*camHeight*slope*camera.aspect*camZoom/(camHeight-camBack*slope);
  const farZ=length*length*slope*camZoom/(camHeight-camBack*slope);
  const nearZ=length*length*slope*camZoom/(camHeight+camBack*slope);
  // Camera bám nhân vật (sảnh: giữ trong bản đồ), đuổi theo mượt; nhảy thẳng khi đổi vùng.
  // The north terrace extends behind the hall so the camera can frame the raised dais.
  // Hạn chế khoảng trống ngoài tường. Khi qua hành lang, nội suy hai vị trí đã giới hạn
  // để máy quay không giật lúc đổi hệ tọa độ phòng.
  const padX=Math.min(W*.43,farX*.57),padN=Math.min(H*.42,farZ*.63),padS=Math.min(H*.415,nearZ*.74);
  const follow=(value,delta,span,low,high,origin,target)=>{
    const a=origin+clamp(value,low,span-high);
    return sliding?T.MathUtils.lerp(a,target+clamp(value-delta*span,low,span-high),k):a;
  };
  const wantX=from?follow(p.x,dx,W,padX,padX,ox,targetX):ox+clamp(p.x,farX,HUB.w-farX);
  const wantZ=from?follow(p.y,dz,H,padN,padS,oz,targetZ):oz+clamp(p.y,farZ-170,HUB.h-nearZ);
  if(Math.hypot(wantX-camX,wantZ-camZ)>500||sliding){camX=wantX;camZ=wantZ}
  else{const e=Math.min(1,dt*7);camX+=(wantX-camX)*e;camZ+=(wantZ-camZ)*e}
  const fx=camX-ox,fz=camZ;
  const shake=window.hddPrefs?.shake!==false&&!arena.reduced&&flash>0?Math.sin(performance.now()*.11)*flash*40:0;
  camera.position.set(ox+fx+shake,camHeight*camZoom,fz+camBack*camZoom);camera.lookAt(ox+fx+shake,0,fz);
  const a=environment(from),b=environment(to);
  updateLighting(a,b,k,hallWeight,p.y+shiftZ+(from?oz-targetZ:0),dt);
  fitShadow(pitch,slope,Math.min(oz,targetZ)-GAPZ-200);
  rooms.forEach((r,n)=>{
    r.g.visible=n===from||n===to;
    if(n&&r.g.visible)r.update?.(time);
  });
  showPassages(from,sliding?to:null);
  for(const m of billboards)m.quaternion.copy(camera.quaternion);
  terrainRoom=room;paths=rooms[room].paths;
  if(!from||!to)rooms[0].update(time,hubNight,camX-rooms[0].g.position.x,camZ-rooms[0].g.position.z);
  if(room)syncChamberProps(T,rooms[room],cellOf(room),heightAt,glowSprite);
  syncChests(room);
  syncLoot(ox,oz,sliding);
  windU.uTime.value=time;windU.uOrigin.value.set(ox,oz);windU.uPlayer.value.set(hasRelief(room)?ox+p.x+shiftX:-999,0,oz+p.y+shiftZ);
  {let k=0;for(const f of flies)if(f.state!=="orbit"&&k<6)windU.uFlies.value[k++].set(ox+f.x,f.state==="back"?1.4:1,oz+f.y);for(;k<6;k++)windU.uFlies.value[k].set(-999,0,-999)}
  stepWake(dt,ox,oz);
  // Cây bị đàn đóm lao qua thì rung và rụng lá.
  for(const t of trees){
    const u=t.userData.tree,sh=t.material.userData.shake;if(u.n!==room){sh.value=0;continue}
    const hit=flies.some(f=>f.state!=="orbit"&&Math.abs(f.x-u.x)<26&&f.y<u.z+8&&f.y>u.z-40);
    if(hit&&u.snowAt!==undefined&&now>=u.snowAt){
      u.snowAt=now+2000;
      for(let k=0;k<26;k++){
        const side=(Math.random()-.5)*30;
        wakeGrain(ox+u.x+side,t.position.y+u.h*(.62+Math.random()*.22),oz+u.z-12+(Math.random()-.5)*14,
          side*2,-8-Math.random()*18,(Math.random()-.5)*48,2.6);
      }
    }
    if(hit&&sh.value<.3&&u.leaf)for(let k=0;k<5;k++)leafDrop(ox+u.x+(Math.random()-.5)*40,u.h*(.5+Math.random()*.5),oz+u.z-10);
    sh.value=hit?1:Math.max(0,sh.value-dt*2.2);
  }
  stepLeaves(dt,ox,oz);
  if(trampleRoom!==room){res.clearRect(0,0,W,H);trampleG.clearRect(0,0,260,180);trampleRoom=room}
  if(hasRelief(room)){
    // Mờ theo bậc 0,1s để tránh kẹt giá trị nhỏ của canvas 8-bit (phần sót bị shader lọc bằng smoothstep).
    if((trampleFade+=dt)>.1){trampleG.globalCompositeOperation="destination-out";trampleG.fillStyle=`rgba(0,0,0,${Math.min(1,trampleFade*.55)})`;trampleG.fillRect(0,0,260,180);trampleG.globalCompositeOperation="source-over";trampleFade=0}
    stamp(p.x,p.y,30,Math.min(1,dt*8));
    for(const f of flies)if(f.state!=="orbit")stamp(f.x,f.y,16,Math.min(1,dt*(f.state==="back"?6:4)));
    trampleTex.needsUpdate=true;
  }
  // Người chơi
  const mvx=p.x-lastX,mvy=p.y-lastY,moved=Math.hypot(mvx,mvy)>.2;lastX=p.x;lastY=p.y;
  if(moved){walkClock+=dt;idleSince=time}
  // Hướng nhìn: đi dọc dùng khung mặt trước/lưng, đi ngang dùng khung nghiêng; đứng yên giữ hướng cuối.
  // Quay mặt theo hướng đi (mô hình nhìn về +z), xoay theo đường ngắn nhất.
  if((selectedHero==="hon"||selectedHero==="cung"||selectedHero==="kim"||selectedHero==="kysu"||selectedHero==="lua"&&!p.shieldT)&&gunPoseWeight()>0){
    heroYaw=Math.atan2(p.swordCut.dx,p.swordCut.dy);
  }else if(moved||hero.keeper?.blade&&(p.dashT>0||time-p.swordCut?.at<.32)){
    const want=Math.atan2(p.dx||0,p.dy||0);
    const d=want-heroYaw;
    heroYaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*(hero.keeper?.blade?23:12));
  }
  if(mode==="dialog"&&dialog?.speaker)heroYaw=Math.atan2(dialog.speaker.x-p.x,dialog.speaker.y-p.y);
  heroWalk+=((moved?1:0)-heroWalk)*Math.min(1,dt*10);
  const wantHero=selectedHero==="kysu"&&!window.kysuMesh&&room&&img.hero7_mech_down_a?"mech":selectedHero;
  if(wantHero!==heroId){setHero(wantHero);emitFx(selectedHero,hero.position.x,24,hero.position.z,22,20,70,.9)}
  for(const m of lobbyFigs)lifeFigure(m);
  animModel(hero,walkClock*13+time*.6,heroWalk);animModel(ghostIn,walkClock*13+time*.6,heroWalk);
  // Đứng yên lâu (4 giây, không bắn, không lướt): tự làm động tác, mỗi động tác 3,5 giây — nhìn quanh, giơ cao lồng đèn, vươn vai.
  if(triggers.size||p.dashT>0||mode!=="play")idleSince=time;
  const idle=time-idleSince-4;heroIdle+=((idle>0?1:0)-heroIdle)*Math.min(1,dt*4);heroLift=0;
  if(heroIdle>.01&&hero.keeper?.id!=="hon"&&hero.keeper?.id!=="cung"&&hero.keeper?.id!=="lua"&&!hero.keeper?.shell&&hero.keeper?.id!=="ninja"&&hero.keeper?.id!=="nguyet"&&hero.keeper?.id!=="kim"){
    const act=Math.floor(Math.max(0,idle)/3.5)%3,ph=(Math.max(0,idle)%3.5)/3.5,w=heroIdle*Math.sin(Math.PI*Math.min(1,ph*1.25));
    if(idle>0){let d=-heroYaw;d=Math.atan2(Math.sin(d),Math.cos(d));heroYaw+=d*Math.min(1,dt*2)}
    if(act===1)heroLift=w;
    for(const P of [hero,ghostIn])for(const g of P.parts){const a=g.userData.anim,r=g.rotation;
      if(act===0&&a==="head")r.y+=Math.sin(ph*Math.PI*4)*.7*w;
      if(act===1&&a==="armR")r.x-=1.3*w;
      if(act===1&&a==="head")r.x-=.25*w;
      if(act===2&&(a==="armL"||a==="armR"))r.x-=2.4*w;
      if(act===2&&a==="head")r.x-=.3*w;
      if(a==="tail")r.y+=Math.sin(time*2)*.3*heroIdle}
  }
  hero.rotation.x=ghostIn.rotation.x=0;
  const [pose,frame]=heroAtlasPose(1,moved,walkClock,!room&&heroIdle>.5);
  if(hero.isDenV2){
    hero.rotation.y=0;ghostIn.rotation.y=0;
    const st=hero.updateV2(heroYaw,moved||heroWalk>.25,walkClock,time);
    const gm=ghostIn.children[0]?.material;
    if(gm&&gm.map!==st.tex){gm.map=st.tex;gm.alphaTest=.5;gm.needsUpdate=true}
    hero.rotation.z=pose===9?-1.15:0;
    ghostIn.rotation.copy(hero.rotation);
  }else{
    hero.rotation.y=heroYaw;ghostIn.rotation.y=heroYaw;
    actionPose(hero.parts,pose,moved?walkClock:time,moved,pose===7?(frame+.5)/4:undefined);
    poseKeeper(hero,time,moved,heroLift,pose);
    hero.rotation.z=pose===9?-1.15:0;
    ghostIn.rotation.copy(hero.rotation);
    copyPose(hero,ghostIn);
  }
  const lean=leanAngle();
  if(lean){
    // Xoay từ bàn chân theo hướng văng, độc lập với hướng ngắm.
    hero.rotateOnWorldAxis(v3.set(p.lean.y,0,-p.lean.x),lean);
    ghostIn.quaternion.copy(hero.quaternion);
  }
  const sitY=p.sitting?11:0;
  if(p.sitting){heroYaw=0;hero.rotation.y=0;ghostIn.rotation.y=0}
  hero.position.set(ox+p.x+shiftX,sliding?2:heightAt(p.x,p.y+(p.sitting?0:V.feet))+sitY,oz+shiftZ+p.y+(p.sitting?1:V.feet));
  if(hero.keeper?.id==="nguyet"&&!p.sitting&&hero.visible&&!arena.reduced){
    const rig=hero.keeper;
    if((moved||rig.summonedAt!=null||p.moonT>0)&&!(time<rig.nextSpark&&rig.nextSpark-time<.1)){
      const offset=(rig.spark??=new T.Vector3());
      const spark=rig.joints.throne.localToWorld(offset.set((Math.random()-.5)*68,0,0));
      emitFx("nguyet",spark.x,spark.y,spark.z,p.dashT>0?3:1,6,18,.43);
      if(rig.summonedAt!=null||skill.duration-p.moonT<.84){
        rig.joints["hand.L"].getWorldPosition(offset);
        emitFx("nguyet",offset.x,offset.y,offset.z,2,4,19,.32);
      }
      rig.nextSpark=time+.043;
    }
  }
  if(p.sitting){
    for(const P of [hero,ghostIn])for(const g of P.parts){
      if(g.userData.anim==="legL"||g.userData.anim==="legR")g.rotation.x=-1.35;
    }
  }
  const den3q=!!(hero.isDenV2&&!hero.isDenV2Prev);
  heroShadow.position.set(hero.position.x,hero.position.y+.6,hero.position.z-2);heroShadow.visible=hero.visible&&!den3q&&!p.sitting;ghost.position.copy(hero.position);
  // Nhún khi bước, thở khi đứng: cho nhân vật có sức sống (sprite pixel 3/4 tự hoạt họa khung hình nên giữ scale 1:1 sắc nét).
  if(den3q||hero.keeper&&moved||hero.keeper?.id==="kim"&&gunPoseWeight()>0){hero.scale.set(1,1,1)}
  else{const bob=moved?1+Math.abs(Math.sin(walkClock*28))*.08:1+Math.sin(time*3)*.025;hero.scale.set(1/bob**.5,bob,1/bob**.5)}
  ghost.scale.copy(hero.scale);
  // Bóng mờ là lát phẳng đặt trước mặt khối 3D: chỉ hiện khi bị vật khác che, không bị chính thân mình che.

  stepKicks(dt,ox,oz,moved);
  hero.visible=ghost.visible=mode==="lose"||p.stealthT>0||!!(hero.keeper&&p.dashT>0)||!!lean||time<p.barkUntil||time-p.hurtAt<.26||!(p.safe&&Math.floor(time*15)%2);
  if(p.dashT>0&&time-trailAt>.035){
    if(time-trailAt>.2)emitFx(selectedHero,hero.position.x,22,hero.position.z-V.feet,6,10,48,.5);
    trailAt=time;const t=trail[trailNext++%trail.length];
    if(hero.keeper)copyPose(hero,t);
    else hero.parts.forEach((limb,i)=>t.children[i].rotation.copy(limb.rotation));
    if(hero.isDenV2&&t.userData.mt.map!==hero.spr.material.map){t.userData.mt.map=hero.spr.material.map;t.userData.mt.needsUpdate=true}t.position.copy(hero.position);t.rotation.copy(hero.rotation);t.scale.copy(hero.scale);t.userData.born=time;
  }
  for(const t of trail){
    const a=time-t.userData.born;
    t.visible=a>=0&&a<.3;
    // Các khối chồng nhau trong bộ giáp không được cộng thành một mảng vàng đặc.
    t.userData.mt.depthWrite=!!t.keeper;
    t.userData.mt.opacity=Math.max(0,(t.keeper?.19:.55)*(1-a/.3));
  }
  const dye=legacy.tint();
  hero.mat.color.setScalar(p.hitFrame?4:1);
  if(dye&&!p.hitFrame)hero.mat.color.set(dye).multiplyScalar(1.28);
  heroRing.position.set(hero.position.x,hero.position.y+.8,hero.position.z);heroRing.visible=hero.visible&&!p.sitting;
  heroRing.material.opacity=((den3q?.11:.20)+.035*Math.sin(time*2.5))*(.6+.4*localLight);
  heroRing.material.color.set(dye||hfx().c[0]);p.hitFrame=false;
  const away=flies.length-stock,r=Math.max(C.minLight,C.light-away*C.lightCost);
  lantern.position.set(hero.position.x,hero.position.y+V.lantern.height+heroLift*10,hero.position.z-V.feet);
  lantern.color.set(hfx().c[0]);
  lantern.intensity=V.lantern.intensity*localLight*(den3q?.84:1)*(.7+.3*stock/Math.max(1,flies.length));
  lantern.distance=r*1.38;
  heroAura.visible=!sliding;
  heroAura.position.set(lantern.position.x,hasRelief(room)?10:hero.position.y+.32,lantern.position.z);
  heroAura.scale.set(r*1.2,r*1.2,1);
  heroAura.material.color.copy(lantern.color);
  heroAura.material.opacity=lantern.intensity*(.088+.008*Math.sin(time*3));
  keeperHalo.visible=hero.keeper?.id==="den"&&hero.visible&&!sliding;
  if(keeperHalo.visible){
    // Dùng lại đèn của người chơi, không thêm nguồn sáng theo từng hạt.
    const fx=skillFx.find(item=>item.kind==="flash");
    const age=fx?time-fx.at:Infinity;
    const power=age>=0&&age<2.05?Math.min(1,age/.18)*(1-age/2.05)*(.85+.15*Math.cos(age*9)):0;
    const pulse=power*(arena.reduced?.32:1);
    const grip=hero.keeper.joints.lantern;
    grip.localToWorld(keeperHalo.position.set(0,-5.3*keeperScale,0));
    keeperHalo.scale.setScalar(24+28*pulse);
    keeperHalo.material.opacity=.24+.035*Math.sin(time*4)+.34*pulse;
    lantern.position.lerp(keeperHalo.position,.44+.32*pulse);
    lantern.color.lerp(flashTint,.35+.55*pulse);
    lantern.intensity+=.52*pulse;
    heroAura.material.color.copy(lantern.color);
    heroAura.material.opacity+=.11*pulse;
    heroAura.scale.multiplyScalar(1+.34*pulse);
  }
  // Quái
  const alive=new Set(enemies);
  for(const [e,m] of foes)if(!alive.has(e)||sliding){if(!sliding&&e.hp<=0&&m.userData.at){const [bx,bz,big]=m.userData.at;burst(bx,bz,big?60:22)}disposeGroup(m);foes.delete(e)}
  for(const c of chestMeshes){
    const st=(c.n===room?chests:roomChests?.[c.n])?.[c.i],open=!!st?.opened;
    c.halo.material.opacity=open?0:.25+.12*Math.sin(time*3+c.x);
    if(open!==c.open){c.open=open;if(open&&c.n===room)burst(ox+c.x,oz+c.y+4,40)}
    // Nắp xoay quanh mép sau, bật mở có nảy nhẹ.
    if(c.m.lid){const r=c.m.lid.rotation;r.x+=((open?-1.9:0)-r.x)*Math.min(1,dt*10)}
  }
  stepBurst(dt);tMat.color.set(hfx().trail);stepTrail(dt);stepFx(dt);stepFlats();heroSkillVfx(ox,oz);signatureVfx(ox,oz);syncPet(ox,oz,sliding);
  // Hồi mana: hạt riêng bay quanh người; đổi anh hùng: bùng đàn đóm mới.
  if(mana>lastMana+4){emitFx(selectedHero,hero.position.x,20,hero.position.z-V.feet,8,14,35);flat(new T.RingGeometry(14,18,32),hfx().c[0],hero.position.x,hero.position.z-V.feet,0,.5,true)}lastMana=mana;
  bossLight.intensity=0;
  syncFestivalArts(ox,oz,!sliding&&room&&floor.tet&&!warning);
  if(!sliding)for(const e of enemies)syncFoe(e,ox,oz);
  // Đom đóm: đốm sáng cộng màu kèm đèn điểm thật (soi sáng mặt trụ hướng về đàn, phản chiếu trên vũng nước).
  const flyIntensity=Math.min(V.flyLight.intensity,V.flyLight.budget/Math.max(1,Math.min(away,quality.lights)))*localLight;
  let lit=0;
  while(flySprites.length<flies.length){const s=glowSprite("#e3f68c",16);scene.add(s);flySprites.push(s)}
  while(ffBodies.length<flySprites.length)ffBodies.push(ffSprite());
  const useLivingFirefly=den3q&&selectedHero==="den"&&denV2Assets.ffFrames.length===4;
  const frostSwarm=selectedHero==="suong";
  const wingSwarm=hero.keeper&&wingTextures[selectedHero];
  flySprites.forEach((s,i)=>{
    const f=flies[i],body=ffBodies[i];s.visible=!!f;body.visible=false;
    if(body.userData.keeperTail)body.userData.keeperTail.visible=false;
    if(!f)return;
    if(wingSwarm&&f.state==="spent"){s.visible=false;return}
    const back=f.state==="back",P=hfx(),[mx,my,mz,op]=ffMotion(P.move,time,i);
    const fc=P.c;s.material.color.set(back?fc[2]:f.state==="orbit"?fc[0]:fc[1]);
    // Quầng sáng giữ tín hiệu 3 trạng thái (cạnh mình / chờ xa nhấp nháy / lao về to hơn); thân pixel là con đom đóm riêng.
    const size=(f.state==="wait"?17+Math.sin(time*4)*3:back?22:15)*(back?returnScale:1);
    if(wingSwarm){
      const pulse=.5+.5*Math.sin(time*5.8+i*1.65);
      s.material.color.set(selectedHero==="hon"?(back?"#cab6ff":"#4bf6ff"):selectedHero==="cung"?(back?"#ffe473":"#67ff99"):selectedHero==="lua"?(back?"#ffdd66":"#ff7022"):selectedHero==="kysu"?(back?"#fff38e":p.mechT>0?"#9affff":"#33caff"):selectedHero==="kim"?(back?"#ffce72":"#6bffcd"):selectedHero==="nguyet"?(back?"#ffedbf":"#ff5274"):selectedHero==="ninja"?(back?"#ffb8ce":"#ec8eff"):selectedHero==="gio"?(back?"#ffed9f":"#62ffb7"):frostSwarm?(back?"#d9fdff":f.state==="out"?"#8399ff":"#56dfff"):back?"#fff3a5":f.state==="out"?"#ffb128":"#ffca49");
      s.material.opacity=(back?.49:f.state==="wait"?.31+.27*pulse:.3+.15*pulse)*op;
      s.scale.setScalar(size*(1.23+.19*pulse));
    }else if(useLivingFirefly){
      // Reduced glow & ~35% smaller living magical firefly visuals (hitboxes/orbit/damage/count untouched)
      const hScale=f.state==="orbit"?.72:back?1.04:.88;
      const hOp=f.state==="orbit"?.22:back?.38:.30;
      s.scale.set(size*hScale,size*hScale,1);s.material.opacity=hOp*op;
    }else{
      const denClean=hero.isDenV2&&f.state==="orbit";
      s.scale.set(size*(denClean?1.25:1.65),size*(denClean?1.25:1.65),1);s.material.opacity=(denClean?.34:.52)*op;
    }
    s.position.set(ox+f.x+shiftX+mx,V.flyHeight+my,oz+f.y+shiftZ+mz);
    if(hero.keeper?.shell&&f.drive&&f.state==="out"&&time-f.launchedAt<.105){
      // Chỉ nối điểm xuất phát hình ảnh vào nòng. Va chạm vẫn theo mô phỏng.
      const rig=hero.keeper,armored=rig.shell.geometry===rig.templates.armor;
      const bone=rig.joints[f.drive];
      const flight=body.userData;
      if(flight.firedAt!==f.launchedAt||flight.mount!==bone.id){
        flight.mount=bone.id;flight.firedAt=f.launchedAt;
        const origin=flight.origin??=new T.Vector3();
        if(armored)bone.localToWorld(origin.set(0,0,9.8*keeperScale));
        else if(flight.lastState==="orbit")origin.copy(body.position);
        else origin.copy(s.position);
      }
      const k=1-clamp((time-f.launchedAt)/.105,0,1);
      s.position.lerp(flight.origin,k*k);
    }else if(hero.keeper?.id==="kim"&&f.state==="out"){
      const flight=body.userData;
      if(flight.shot!==f||flight.born!==f.launchedAt){
        flight.shot=f;flight.born=f.launchedAt;
        const tip=hero.keeper.blade.world;
        // Only the lead along the barrel is visual. The shot still checks nearby obstacles.
        flight.lead=Math.max(0,(tip.x-hero.position.x)*f.dx+(tip.z-hero.position.z)*f.dy);
        flight.height=tip.y;
      }
      const lead=flight.lead*clamp(1-(C.range-f.left)/115,0,1);
      s.position.set(ox+shiftX+f.x+f.dx*lead,flight.height,oz+shiftZ+f.y+f.dy*lead+V.feet);
      flight.exitAt=time;
      flight.exitLead=lead;
    }else if(hero.keeper?.id==="kim"&&body.userData.shot===f&&time-body.userData.exitAt<.1){
      const flight=body.userData,settle=clamp((time-flight.exitAt)*10,0,1);
      s.position.y+=(flight.height-s.position.y)*(1-settle);
      s.position.z+=V.feet*(1-settle);
      if(f.state==="wait"){
        s.position.x+=f.dx*flight.exitLead*(1-settle);
        s.position.z+=f.dy*flight.exitLead*(1-settle);
      }
    }else if(hero.keeper?.blade&&f.state==="out"&&time-f.launchedAt<.145){
      // Chỉ nội suy hình ảnh. Va chạm, tầm bay và thu hồi dùng tọa độ mô phỏng.
      const flight=body.userData;
      if(flight.shot!==f||flight.born!==f.launchedAt){
        flight.shot=f;flight.born=f.launchedAt;
        (flight.from??=new T.Vector3()).copy(hero.keeper.blade.world);
      }
      const gather=selectedHero==="cung"&&p.swordCut?clamp(.103-(f.launchedAt-p.swordCut.at),0,.103):
        selectedHero==="hon"&&p.swordCut?clamp(.083-(f.launchedAt-p.swordCut.at),0,.083):
        selectedHero==="ninja"&&p.swordCut?clamp(.076-(f.launchedAt-p.swordCut.at),0,.076):0;
      if(time-f.launchedAt<gather)flight.from.copy(hero.keeper.blade.world);
      const t=clamp((time-f.launchedAt-gather)/(.145-gather),0,1);
      s.position.lerp(flight.from,1-t*t*(3-2*t));
      s.position.y+=Math.sin(t*Math.PI)*9;
      s.scale.multiplyScalar(1.5-.5*t);
    }
    if(hero.keeper?.id==="hon"&&f.state==="orbit"){
      const a=time*2.7+i*tau/flies.length;
      const d=1+Math.sin(time*2+i)*.13;
      s.position.x+=(f.x-p.x)*1.08*d;
      s.position.z+=(f.y-p.y)*.72*d;
      s.position.y+=10+Math.max(0,(p.y-f.y)/C.orbit)*48+6*Math.sin(a);
      const born=minions[0]?.born;
      if(born!=null&&time-born<1.46){
        const t=time-born;
        const w=clamp(Math.min(t/.22,(1.46-t)/.26),0,1);
        s.position.lerp(hero.keeper.blade.world,w*.93);
        s.position.x+=w*8*Math.cos(a+t*6);
        s.position.y+=w*8*Math.sin(a+t*6);
        s.material.opacity*=1-w*.85;
      }
    }else if(hero.keeper?.id==="cung"&&f.state==="orbit"){
      s.position.x+=(f.x-p.x)*.82;
      s.position.z+=(f.y-p.y)*.55;
      s.position.y+=7+Math.max(0,(p.y-f.y)/C.orbit)*43+2.4*Math.sin(time*4+i);
      if(hero.keeper.draw?.volley)s.position.y+=23*Math.sin(Math.PI*hero.keeper.draw.u);
    }else if(hero.keeper?.id==="lua"&&f.state==="orbit"){
      const blend=p.shieldT>0?clamp(Math.min(p.shieldDuration-p.shieldT,p.shieldT)/.23,0,1):0;
      const a=time*2+tau*f.i/flies.length;
      const rest=1-blend*blend*(3-2*blend);
      s.position.x=ox+shiftX+p.x+Math.cos(a)*(40+(C.orbit*1.64-40)*rest)+mx*rest;
      s.position.z=oz+shiftZ+p.y+Math.sin(a)*(40+(C.orbit*1.44-40)*rest)+mz*rest;
      const h=(heightAt(p.x,p.y)>0?10:1)+keeperFireflies.guardHeight(time,a);
      s.position.y=h+(V.flyHeight+my+8+Math.max(0,-Math.sin(a))*40-h)*rest;
    }else if(hero.keeper?.shell&&f.state==="orbit"){
      // Bay cao hơn sau lưng để hai vai và búi tóc không che mất đóm.
      const x=(f.x-p.x)/C.orbit,z=(f.y-p.y)/C.orbit;
      const armored=room||p.mechT>0;
      s.position.x+=x*((armored?57:47)-C.orbit);
      s.position.z+=z*((armored?47:39)-C.orbit);
      s.position.y+=8+Math.max(0,-z)*51+2*Math.sin(time*5+i);
    }else if(selectedHero==="ninja"&&f.state==="orbit"&&hero.keeper?.blade&&triggers.size&&p.swordCut){
      // Đom đóm sắp phóng tụ về bàn tay. Các con còn lại giữ quỹ đạo.
      const phase=(time-p.swordCut.at)/p.swordCut.sweep;
      const next=flies.indexOf(flies.find(v=>v.state==="orbit"));
      if(i-next<2&&phase>=0&&phase<.64){
        const w=Math.min(1,phase*7,(.64-phase)*7);
        const a=time*17+i*Math.PI;
        s.position.lerp(hero.keeper.blade.world,w*.91);
        s.position.x+=w*7*Math.cos(a);s.position.y+=w*7*Math.sin(a);
      }
    }else if(wingSwarm&&f.state==="orbit"&&!room){
      s.position.x+=(f.x-p.x)*.32;
      s.position.z+=(f.y-p.y)*.19;
    }
    const vx=f.x-(body.userData.lx??f.x);body.userData.lx=f.x;
    if(!wingSwarm&&f.state==="back"&&body.userData.lastState!=="back")emitFx(selectedHero,s.position.x,s.position.y,s.position.z,3,5,32,.42);
    body.userData.lastState=f.state;
    if(useLivingFirefly){
      const ft=denV2Assets.ffFrames[Math.floor(time*14+i*1.3)%4];
      body.visible=true;body.material.map=ft;body.material.needsUpdate=body.material.userData.map!==ft;body.material.userData.map=ft;
      body.material.rotation=0;body.position.copy(s.position);body.material.opacity=op;
      const bs=(back?13.6:10.8)*(back?returnScale:1);
      if(vx)body.scale.x=Math.abs(bs)*(vx<0?-1:1);
      body.scale.set(bs*Math.sign(body.scale.x||1),bs,1);
    }else if(ffFrame(body,selectedHero,time,i,vx,f.state)){
      body.position.copy(s.position);body.material.opacity=op;
      const bs=wingSwarm?keeperFireflies.size(f.state)*wingSwarm.scale:(back?19:15)*(back?returnScale:1);
      body.scale.set(bs*(wingSwarm?1:Math.sign(body.scale.x||1)),bs,1);
      if(selectedHero==="hon"){
        const age=time-minions[0]?.born;
        body.material.opacity=age>=0&&age<1.46?1-.94*clamp(Math.min(age/.22,(1.46-age)/.26),0,1):1;
        if(f.state==="out"||back){
          const a=keeperFireflies.direction(f);
          body.material.rotation=Math.PI/2+Math.atan2(-Math.sin(a)*Math.abs(Math.sin(camera.rotation.x)),Math.cos(a));
        }
      }
      if(wingSwarm)keeperTail(body,f,wingSwarm);
    }
    if(room&&p.shade&&f.state!=="spent"){s.material.color.set(p.shade);s.scale.multiplyScalar(1.15)}
    if(!wingSwarm&&f.state!=="orbit"&&f.state!=="wait"){if(Math.random()<quality.trail)emitTrail(s.position.x,s.position.y,s.position.z);if(Math.random()<quality.trail*.43)emitFx(selectedHero,s.position.x,s.position.y,s.position.z,1,2,8,.4)}
    if(f.state!=="orbit"&&lit<quality.lights){const l=flyLights[lit++];l.position.copy(s.position);l.color.set(fc[1]);l.intensity=flyIntensity}
  });
  for(let i=lit;i<flyLights.length;i++)flyLights[i].intensity=0;
  // Đạn và bệ nâng cấp
  while(shotSprites.length<shots.length){const s=glowSprite("#ff9a5a",22);scene.add(s);shotSprites.push(s)}
  shotSprites.forEach((s,i)=>{
    const b=shots[i];s.visible=!!b&&!sliding;
    if(!b)return;
    s.position.set(ox+b.x,14,oz+b.y);
    // Lõi pháo sáng màu vàng có viền đỏ, bán kính bằng vùng va chạm.
    if(floor.tet&&!s.userData.core){
      const core=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:"#fff299"}));
      core.scale.setScalar(C.shooter.shotRadius/22);
      s.add(core);s.userData.core=core;
    }
    if(s.userData.core){
      s.userData.core.visible=floor.tet;
      s.userData.core.rotation.set(time*5,time*7,0);
    }
    s.material.color.set(floor.tet?"#ff3510":"#ff9a5a");
  });
  updateRelics(ox,oz,sliding);updateGate(ox,oz,sliding);
  stepDots(dt,k>.5?targetX:ox,k>.5?targetZ:oz,k>.5?b:a,from?undefined:camX-W/2,from?undefined:camZ-H/2);
  overlay.visible=!!room&&!sliding;overlay.position.set(ox+W/2,hasRelief(room)?11:.8,oz+H/2);
  if(overlay.visible)drawOverlay();
  if(!room&&!sliding)updateOcclusion(dt,hero.position.x,hero.position.y,hero.position.z);
  updateHelpers(ox,oz,sliding);
  renderer.render(scene,camera);
  if(quality.bloom){
    if(bloomPass?.width!==gl.width||bloomPass.height!==gl.height){
      bloomPass?.dispose();bloomPass=createBloom();
    }
    bloomPass.render();
  }
  renderHud(ox,oz);
  coop.capture(gl);
};
})();
