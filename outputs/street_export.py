import bpy,json,pathlib
base=pathlib.Path(__file__).parent
geo=[]
data={}
def pose(o):
    v=[*o.location,*o.rotation_euler,*o.scale]
    if o.name.startswith('Di chuyển'):v[:2]=[0,0]
    return [round(x,3) for x in v]
for key,file in [('hanoi','HaNoi'),('hoian','MienTrung'),('saigon','SaiGon')]:
    bpy.ops.wm.open_mainfile(filepath=str(base/(file+'.blend')))
    scene=bpy.context.scene
    data[key]=[]
    scene.frame_set(1)
    for c in sorted(bpy.data.collections,key=lambda c:c.name):
        if not c.name[:2].isdigit():continue
        nodes=[]
        obs=[]
        def visit(o,parent):
            g=-1
            color=0
            if o.type=='MESH':
                m=o.data
                shape=[[round(x,4) for v in m.vertices for x in v.co],[i for t in m.loop_triangles for i in t.vertices]]
                if shape not in geo:geo.append(shape)
                g=geo.index(shape)
                color=int(m.materials[0].name[:7].strip('#'),16)
            i=len(nodes)
            nodes.append([parent,g,color,pose(o),{}])
            obs.append(o)
            for child in o.children:visit(child,i)
        for o in c.objects:
            if o.name.startswith(('Di chuyển','Đài xoay')):visit(o,-1)
        assert nodes,c.name
        print(c.name,len(nodes),nodes[0][3])
        data[key].append((nodes,obs))
    assert len(data[key])==7
    for f in range(1,362,5):
        scene.frame_set(f)
        for k,(nodes,obs) in enumerate(data[key]):
            if k<6 and f>121:continue
            for node,o in zip(nodes,obs):
                if not o.animation_data:continue
                for j,v in enumerate(pose(o)):
                    if v!=node[3][j] or j in node[4]:node[4].setdefault(j,[node[3][j]]*((f-1)//5)).append(v)
    data[key]=[n for n,_ in data[key]]
data['geometry']=geo
(base.parent/'work/domdom/js/street-meshes.js').write_text('// Blender voxel meshes and local animation channels, sampled every five frames.\nconst streetMeshes='+json.dumps(data,separators=(',',':'))+';\n')
