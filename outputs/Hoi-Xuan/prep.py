from pathlib import Path
base=Path('../Jet-Fall')
s=(base/'sample.cjs').read_text(encoding='utf8')
s=s[:s.index('    if(type==="boss")')]+"""
    const dt=1/24,hit={beetle:37,slug:46,bat:40,shooter:39,golem:47}[type],n=i-hit;
    const action={beetle:"roll",slug:"lunge",bat:"dive",shooter:"burst",golem:"slam"}[type];
    const key=type==="beetle"||type==="slug"?"state":"phase";
    const duration={beetle:14,slug:9,bat:12,shooter:8,golem:11}[type];
    if(key==='phase')delete e.state;
    e[key]=n<0&&n>=-C[type].warning*24?"warn":n>=0&&n<duration?action:"walk";
    e.timer=Math.abs(n)/24;
    const progress=ramp(n,0,duration);
    e.left=(type==="beetle"?260:138)*(1-progress);
    e.slamR=128*progress;
    e.lock={x:102,y:48,a:.44};
    const distance=["golem","shooter"].includes(type)?0:124*(progress-ease(ramp(n,duration+14,57)));
    e.x=distance;e.y=distance*.39;
    e.fuses=last.fuses||[];e.recover=last.recover;e.pathLength=last.pathLength;
    tetArts.tick(e,dt);tetArts.after(e,last[key],last.x,last.y);
    last=e;
    const lines=[];
    tetArts.draw(e,(x,y,z,X,Y,Z,w,c)=>lines.push([x,y,z,X,Y,Z,w,c]));
    v.spd=progress>0&&progress<1?80:0;
    v.yaw=.72;
    tetFoes.animate(m,e,dt,1);
    const travel=0,lift=(type==="bat"?12-7*Math.sin(progress*Math.PI):0)+m.position.y/tetFoes.units.boss;
"""+s[s.index('    const pose='):]
s=s.replace('process.cwd()', 'require("path").resolve(__dirname,"../../work/domdom")').replace('fs.readFileSync("js/', 'fs.readFileSync(__dirname+"/../../work/domdom/js/').replace('tetFoes,C','tetFoes,C,tetArts').replace('frames=192','frames=108').replace('const p={x:300,y:0};','const p={x:900,y:900},enemies=[],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),flightLength=()=>150;').replace('const samples=[];','const samples=[];let last={x:0,y:0};for(const g of m.parts)g.userData.home=g.position.clone();').replace('pos:[travel,-ground+lift,travel*.17]','lines,pos:[e.x*.19,-ground+lift,e.y*.19]').replace('["boss"].map','C.tetFoes.map')
Path('sample.cjs').write_text(s,encoding='utf8')
s=(base/'make.py').read_text(encoding='utf8')
s=s[:s.index('fx=collection')]+"""
# Reuse segments across frames. Each segment follows the game's endpoints.
for k,actor in enumerate(actors):
    c=collection('Chiêu • '+labels[k])
    x,y,z=locations[k]
    pool={}
    for frame,sample in enumerate(actor['samples'],1):
        used={}
        for a,b,h,A,B,H,w,col in sample['lines']:
            idx=used.get(col,0);used[col]=idx+1
            key=(col,idx)
            if key not in pool:
                vs=[(i*.5,j*.5,l*.5) for i in (-1,1) for j in (-1,1) for l in (-1,1)]
                faces=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
                ob=mesh('Tia • '+labels[k],c,vs,faces,[col]*6,True);pool[key]=ob
                ob.rotation_mode='QUATERNION'
                ob.scale=(0,0,0);ob.keyframe_insert(data_path='scale',frame=frame-1)
            ob=pool[key]
            start=Vector((x+a*.19,y-b*.19,z+h*.34))
            end=Vector((x+A*.19,y-B*.19,z+H*.34))
            ob.location=(start+end)*.5
            ob.rotation_quaternion=(end-start).to_track_quat('Z','Y')
            ob.scale=(w*.28,w*.28,(end-start).length+.12)
            for prop in ['location','rotation_quaternion','scale']:ob.keyframe_insert(data_path=prop,frame=frame)
        for (col,idx),ob in pool.items():
            if idx>=used.get(col,0) and ob.scale.z:
                ob.scale=(0,0,0);ob.keyframe_insert(data_path='scale',frame=frame)
"""+s[s.index('studio=collection'):s.index('center=(0,0,16)')]+"""
center=(0,0,9)
wide=camera('Toàn cảnh',(0,-183,125),center,208)
sc.camera=wide
contacts={}
for f in [1,31,43,48,53,62,89]:
    sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get()
    contacts[f]=[]
    for rig in rigs:
        bottom=min((ob.matrix_world@v.co).z for child in rig.children for ob in [child.evaluated_get(dg)] for v in ob.data.vertices)
        contacts[f].append(round(bottom,2))
(out/'contacts.json').write_text(json.dumps(contacts))
sc.frame_set(56)
"""+s[s.index('for screen in'):s.index('sc.camera=near')]
s=s[:s.index('for frame,name')]+"""for frame,name in [(1,'Vào hội'),(28,'Lấy đà'),(37,'Lăn bánh'),(39,'Pháo dây'),(40,'Én lượn'),(46,'Húc'),(47,'Sóng trống'),(51,'Bung lạt'),(75,'Hồi sức')]:
"""+s[s.index('    sc.timeline_markers'):]
s=s[:s.index('locations=')]+"""labels=labels[1:]
locations=[(-75,36,1),(-11,36,1),(53,36,1),(-44,-30,1),(34,-30,1)]
"""+s[s.index('rigs=[]'):]
s=s.replace('Jét Jét • Tông cột • Lồm cồm bò dậy','Hội Xuân • Ngũ chiêu').replace('192','108').replace('locations[:1]','locations').replace('    if k==3:continue','').replace('r=[45,10,11,0,10,13][k]','r=30 if k!=4 else 32').replace('if k==0:', 'if k==4:').replace('x,y,z=locations[k]','x,y,z=locations[k]').replace('disc(labels[k],x,y','disc(labels[k],x+(11 if k!=4 else 0),y').replace('view_distance=74','view_distance=146').replace('Bo-day.png','Hoi-Xuan.png').replace('Jet-Fall.blend','Hoi-Xuan.blend')
Path('make.py').write_text(s,encoding='utf8')