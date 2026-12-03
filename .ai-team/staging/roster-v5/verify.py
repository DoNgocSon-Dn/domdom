from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="msedge",args=["--enable-unsafe-swiftshader"])
 page=b.new_page(viewport={"width":960,"height":640})
 page.goto("http://127.0.0.1:8000/");page.locator("#play").click();page.locator("#offline").click()
 page.wait_for_function("debug3d.hero?.volumetric && mode==='play'")
 errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
 import base64
 shots=page.evaluate("""() => {
 const v=debug3d,r=v.renderer, group=v.hero.clone(),scene=new THREE.Scene();
 scene.background=new THREE.Color('#354754');scene.add(group);group.position.set(0,0,0);group.scale.setScalar(1);
 scene.add(new THREE.HemisphereLight(0xfff2dc,0x8799b8,1.4));const light=new THREE.DirectionalLight(0xffe7ca,1);light.position.set(-60,110,80);scene.add(light);
 const cam=new THREE.OrthographicCamera(-72,72,72,-72,.1,500);cam.position.set(0,103,174);cam.lookAt(0,38,0);
 const old=r.getSize(new THREE.Vector2()),ratio=r.getPixelRatio();
 r.setPixelRatio(1);r.setSize(180,180,false);
 const results=[0,.8,1.57,3.14].map(a=>{group.rotation.set(0,a,0);r.render(scene,cam);return r.domElement.toDataURL()});
 r.setPixelRatio(ratio);r.setSize(old.x,old.y,false);return results;
 }""")
 canvas=Image.new('RGB',(720,180))
 for i,data in enumerate(shots):canvas.paste(Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))),(180*i,0))
 canvas.save('.ai-team/staging/volume-turn.png')
 page.keyboard.down("KeyD");page.wait_for_function("Math.sin(debug3d.hero.rotation.y)>.75");page.keyboard.up("KeyD")
 page.keyboard.down("KeyS");page.wait_for_function("Math.cos(debug3d.hero.rotation.y)>.75");page.keyboard.up("KeyS")
 for hero in page.evaluate("C.heroes.map(h=>h.id)"):
  page.evaluate("id=>{selectHero(id);render()}",hero)
  geom=page.evaluate("""()=>{const h=debug3d.hero;return h.parts.map(m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox.getSize(new THREE.Vector3()).toArray()})}""")
  page.evaluate("setMana(C.mana.max);useSkill();render()")
  assert len(geom)==6 and all(min(size)>0 for size in geom),(hero,geom)
 page.evaluate("selectHero('kysu');start(1);render()")
 assert page.evaluate("debug3d.hero.volumetric && debug3d.hero.base==='hero7_mech'")
 print('11 volumetric rigs with six nonempty meshes; page errors',errors);assert not errors

