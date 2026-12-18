"use strict";

// Ảnh gốc luôn được vẽ lại trước lớp nét mặt này. Mốc đo trong mỗi ô 512 × 512.
// Mỗi mắt có đường viền riêng để giữ ngọn tóc, gọng kính và khăn che mặt.
const drawSpeakingFace=(()=>{
  const faces={
    den:["#feeada",[292,315,49,38,-.065],[236,261,336,255],
      "187 260 201 239 220 227 265 231 268 276 254 291 211 290",
      "314 229 348 219 367 229 379 248 358 280 326 285 315 274"],
    suong:["#ffecdd",[240,342,30,18,.04],[196,291,293,291],
      "153 286 175 260 213 260 218 297 210 318 177 318",
      "265 267 295 259 326 264 339 288 313 318 275 318 266 301"],
    gio:["#fce9d9",[247,311,47,32,-.08],[195,259,297,250],
      "151 255 178 229 206 230 217 254 212 285 177 287",
      "262 232 305 216 328 223 343 240 313 276 278 278 266 262"],
    lua:["#fde3c8",[252,339,49,34,-.025],[206,286,299,283],
      "171 283 188 261 220 260 227 275 222 308 194 312",
      "273 273 289 257 315 258 335 281 313 309 281 307"],
    kysu:["#ffe4cf",[256,320,52,35,0],[205,264,306,264],
      "159 260 188 232 220 234 233 253 225 286 198 294 176 287",
      "279 252 300 232 324 231 354 260 334 286 304 294 282 285"],
    ninja:["#ffe9d9",null,[184,253,284,253],
      "140 246 166 223 191 224 204 248 198 277 174 282 157 268",
      "252 246 261 228 299 220 329 244 303 280 266 278 256 269"],
    cung:["#ffe5ce",[246,315,39,27,0],[204,269,293,269],
      "172 268 185 246 207 242 225 249 224 279 212 295 186 293",
      "269 250 290 241 313 246 329 268 312 294 280 296 271 281"],
    hon:["#feeddd",[256,309,38,24,-.025],[197,253,312,250],
      "149 249 169 229 203 222 227 238 219 274 199 281 175 279",
      "282 237 305 221 335 223 360 242 333 275 303 277 283 269"],
    kim:["#fdecda",[256,313,42,30,0],[205,262,306,262],
      "158 261 191 231 215 232 231 254 223 287 197 292 175 285",
      "280 252 293 234 321 229 354 260 329 290 300 292 283 286"],
    nguyet:["#fee8da",[230,321,51,28,-.06],[180,269,292,269],
      "128 257 161 238 191 243 206 259 201 296 180 301 154 298",
      "255 266 268 245 311 238 347 261 318 299 282 302 261 295"],
    smith:["#ffd5b8",[268,274,53,26,-.08],[221,216,313,209],
      "180 220 188 198 211 186 235 190 244 227 232 245 205 244",
      "285 199 298 182 328 181 351 211 331 239 295 239"],
    librarian:["#fee7d6",[241,287,39,29,-.1],[192,237,283,232],
      "153 228 179 207 199 210 211 225 211 254 196 267 174 265",
      "251 221 267 201 288 202 317 224 305 253 287 260 263 257"],
    quest:["#fee2cf",[242,286,46,34,-.04],[195,238,286,233],
      "157 231 174 210 190 207 212 219 217 254 200 266 177 262",
      "257 219 276 201 296 204 323 225 308 256 286 263 264 259"],
    gardener:["#fee4d2",[263,262,42,33,-.09],[213,216,305,210],
      "171 213 198 190 221 190 235 209 233 237 207 247 187 241",
      "276 193 295 178 316 183 346 202 332 236 295 239 280 230"],
    walker:["#fee7d6",[245,259,41,33,-.13],[193,215,284,207],
      "150 210 164 190 192 186 211 202 215 232 201 243 176 244",
      "251 192 269 173 293 174 323 198 302 231 270 234 256 224"]
  };
  const tau=Math.PI*2;
  function sparkle(g,x,y,r){
    g.fillStyle="#ffffea";
    g.beginPath();
    for(let i=0;i<8;i++){
      const a=i*tau/8,k=i%2?r*.29:r;
      g.lineTo(x+Math.cos(a)*k*.76,y+Math.sin(a)*k);
    }
    g.fill();
  }
  function blink(g,mask,x,y,side,skin,smile){
    g.save();
    // Sắc hồng ở bờ mi tiệp với hai má.
    const lid=g.createLinearGradient(0,y-26,0,y+30);
    lid.addColorStop(0,"#f8c5ae");lid.addColorStop(.42,skin);
    lid.addColorStop(.8,skin);lid.addColorStop(1,"#fbcdbd");
    const points=mask.split(" ").map(Number);
    g.fillStyle=lid;g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.fill();
    g.translate(x,y+4);g.scale(side,1);g.lineCap="round";
    const bend=smile?-18:14;
    g.strokeStyle="#b36559";g.lineWidth=1.6;
    g.beginPath();g.moveTo(-17,-7);g.quadraticCurveTo(0,bend-8,17,-7);g.stroke();
    g.fillStyle="#472435";g.beginPath();
    g.moveTo(-24,3);g.quadraticCurveTo(-1,bend-7,19,-1);
    g.lineTo(30,-5);g.lineTo(24,1);g.lineTo(31,2);
    g.quadraticCurveTo(21,6,15,5);g.quadraticCurveTo(-1,bend+3,-24,3);g.fill();
    g.restore();
  }
  function mouth(g,id,info,skin,mood,talking,t){
    const [x,y,w,h,a]=info;
    g.save();g.translate(x,y);g.rotate(a);
    g.fillStyle=skin;g.beginPath();
    if(id==="smith"){
      // Chỉ vẽ trong khoảng trống giữa hai chòm râu.
      g.moveTo(-28,-12);g.quadraticCurveTo(3,-20,28,-12);
      g.bezierCurveTo(29,8,16,14,1,14);g.bezierCurveTo(-14,14,-25,9,-28,-12);
    }else{
      g.roundRect(-w/2-3,-h/2-3,w+6,h+6,8);
    }
    g.fill();g.lineCap="round";g.lineJoin="round";
    const pace=id==="suong"?(mood==="excited"?5.1:2.85):mood==="excited"?4.8:mood==="shy"?3.1:4;
    const syllable=.46+.39*Math.sin(t*tau*pace)+.2*Math.sin(t*tau*1.7+1);
    const open=talking?Math.max(0,Math.min(1,syllable)):0;
    const small=mood==="shy"||mood==="sad"||mood==="focused";
    const r=w*(small?.29:.43)*(.96-.17*Math.sin(talking?t*11:0));
    const smirk=mood==="smirk"?-6:0;
    g.strokeStyle="#753533";
    if(open<.16){
      const bend=mood==="sad"?-7:mood==="focused"?2:10;
      g.lineWidth=2.8;g.beginPath();g.moveTo(-r,-2);
      if(id==="kim"&&!small){g.quadraticCurveTo(-r*.68,6,0,-2);g.quadraticCurveTo(r*.68,6,r,-2)}
      else g.quadraticCurveTo(0,bend,r,-2+smirk);
      g.stroke();
    }else{
      const d=h*open*(small?.63:.92),top=-d*.45;
      g.lineWidth=2;g.fillStyle="#9f4848";
      g.beginPath();g.moveTo(-r,top);g.quadraticCurveTo(0,top-4,r,top+smirk*.4);
      g.bezierCurveTo(r,d*.82,-r,d*.82,-r,top);
      g.fill();g.save();g.clip();
      g.fillStyle="#ff9e95";g.beginPath();g.ellipse(2,d*.56,r*.95,d*.55,0,0,tau);g.fill();
      g.fillStyle="#fff7e7";g.beginPath();g.ellipse(0,top-2,r*.81,d*.17,0,0,tau);g.fill();
      g.restore();
      g.beginPath();g.moveTo(-r,top);g.quadraticCurveTo(0,top-4,r,top+smirk*.4);
      g.bezierCurveTo(r,d*.82,-r,d*.82,-r,top);g.stroke();
    }
    g.restore();
  }

  return function drawSpeakingFace(ctx,id,mood,talking,t){
    const face=faces[id];if(!face)return;
    const [skin,lips,eyes,left,right]=face;
    const cheerful=mood==="happy"||mood==="excited";
    const phase=(t+.001)%(3.1+eyes[0]%7*.11);
    const shut=phase>1.12&&phase<(id==="suong"&&!cheerful?1.52:cheerful?1.31:1.24);
    const wink=mood==="smirk"&&t>.44&&t<.77;
    ctx.save();
    for(let i=0;i<2;i++){
      const x=eyes[2*i],y=eyes[2*i+1],side=i?1:-1;
      if(shut||wink&&i)blink(ctx,i?right:left,x,y,side,skin,cheerful||wink);
      else if(cheerful||mood==="smirk"||id==="ninja"){
        const wave=(1+Math.sin(t*(talking?11:4)+i*.4))*.5;
        sparkle(ctx,x+9,y+7,2+wave*(talking?7:4));
      }
      if(mood==="shy"||cheerful){
        const cx=x+7*side,cy=y+34;
        const blush=ctx.createRadialGradient(cx,cy,0,cx,cy,23);
        blush.addColorStop(0,mood==="shy"?"#ff567a88":"#ff5e772e");
        blush.addColorStop(1,"#ff657700");ctx.fillStyle=blush;ctx.fillRect(cx-23,cy-23,46,46);
      }
    }
    if(id==="suong"){
      ctx.strokeStyle="#864c36";ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(237,289);ctx.quadraticCurveTo(244,283,252,289);ctx.stroke();
      for(const x of [195,294]){
        ctx.fillStyle="#74cfff20";ctx.beginPath();ctx.arc(x,291,42,0,tau);ctx.fill();ctx.stroke();
        ctx.strokeStyle="#fffc";ctx.lineWidth=4;
        ctx.beginPath();ctx.arc(x,291,34,3.65,4.32);ctx.stroke();
        ctx.strokeStyle="#864c36";ctx.lineWidth=5;
      }
    }
    if(lips)mouth(ctx,id,lips,skin,mood,talking,t);
    // Ninja che miệng nên hoa cài tóc lấp lánh theo nhịp nói.
    else if(talking)sparkle(ctx,343,164,7+5*Math.sin(22*t));
    ctx.restore();
  };
})();
