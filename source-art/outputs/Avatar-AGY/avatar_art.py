PALETTES=[["#2A1408","#D97706","#FDE047"],["#082438","#06B6D4","#A5F3FC"],["#062920","#10B981","#6EE7B7"],["#330B08","#EA3815","#FB923C"],["#1A0B2E","#7C3AED","#E879F9"],["#29050F","#BE123C","#FDA4AF"],["#26140C","#B45309","#2DD4BF"],["#0D240B","#2F8529","#BEF264"],["#07252B","#0D9488","#F97316"],["#08102B","#1D4ED8","#60A5FA"]]
import bpy,math
from math import sin,cos,pi
def backdrop(scene,cam,id):
    pal=PALETTES[list("den suong gio lua ninja nguyet kysu cung kim hon".split()).index(id)]
    def rgb(h):
        return [((int(h.lstrip('#')[i:i+2],16)/255)**2.2) for i in [0,2,4]]
    dark,bright,accent=map(rgb,pal)
    verts=[];faces=[];colors=[]
    def face(pts,c):
        ids=[]
        for x,y in pts:
            ids.append(len(verts));verts.append((x,y,0));colors.append(c+[1])
        faces.append(tuple(ids))
    def mix(a,b,t):return [i*(1-t)+j*t for i,j in zip(a,b)]
    for i in range(64):
        for j in range(64):
            x=i-32;y=j-32
            r=math.hypot(x+.5,y+4)
            c=mix(dark,bright,max(0,1-(r/43)**1.6))
            if 25<r<26 or 27.5<r<28.3:c=mix(c,accent,.18)
            if (i-j)%17==0:c=mix(c,accent,.027)
            for u,v,w in [(-25,18,2),(24,12,1),(26,-17,2),(-27,-11,1),(18,25,1),(-20,-24,1),(-17,26,1)]:
                d=abs(x-u)+abs(y-v)
                if d<=w and (x==u or y==v or d<2):c=mix(c,accent,1.3 if d==0 else .72)
            face([(x,y),(x+1,y),(x+1,y+1),(x,y+1)],c)
    mesh=bpy.data.meshes.new('Halo')
    mesh.from_pydata(verts,[],faces);mesh.update()
    attr=mesh.color_attributes.new(name='art',type='FLOAT_COLOR',domain='POINT')
    for p,c in zip(attr.data,colors):p.color=c
    m=bpy.data.materials.new("Firefly")
    m.use_nodes=True
    nodes=m.node_tree.nodes
    col=nodes.new("ShaderNodeAttribute");col.attribute_name="art"
    em=nodes.new('ShaderNodeEmission')
    m.node_tree.links.new(col.outputs[0],em.inputs[0])
    m.node_tree.links.new(em.outputs[0],nodes.get("Material Output").inputs[0])
    mesh.materials.append(m)
    ob=bpy.data.objects.new("Backdrop",mesh);scene.collection.objects.link(ob)
    ob.parent=cam;ob.location.z=-185;ob.scale=(cam.data.ortho_scale/64,)*3
    ob.visible_diffuse=False;ob.visible_glossy=False;ob.visible_shadow=False
