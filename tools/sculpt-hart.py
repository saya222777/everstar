"""Sculpt the guardian of Mistwood. Run from the repo root with:
blender --background --factory-startup --python-exit-code 1 --python tools/sculpt-hart.py
Only needed when changing the model. The packed game asset is checked in.
"""
import base64
import json
import struct
from pathlib import Path
from math import sin, cos, pi, sqrt, exp
import bpy
import bmesh
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[1]
TAU = 2*pi
sides = [-1, 1]
X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
def clip(t):
    return min(1,max(0,t))

def ease(a,b,x):
    f = clip((x-a)/(b-a))
    return f*f*(3-2*f)

def mix(a,b,t):
    return tuple(i+(j-i)*t for i,j in zip(a,b))

def gauss(*ds):
    return exp(-sum(d*d for d in ds))

def path(keys,steps):
    # Piecewise cubic profiles through measured anatomical landmarks.
    for k in range(len(keys)-1):
        a,b,c,d = keys[max(k-1,0)],keys[k],keys[k+1],keys[min(k+2,len(keys)-1)]
        for m in range(steps):
            t = m/steps
            yield tuple(q+.5*t*((r-p)+t*((2*p-5*q+4*r-s)+t*(3*(q-r)+s-p))) for p,q,r,s in zip(a,b,c,d))
    yield keys[-1]

class Surface:
    def __init__(self):
        self.v,self.f = [],[]

    def rings(self, rows, close=True, flip=False):
        start=len(self.v)
        for j,row in enumerate(rows):
            n=len(row)
            base=len(self.v)
            self.v.extend(map(V,row))
            if j:
                for i in range(n):
                    a=base+i
                    b=base+(i+1)%n
                    q=(a-n,b-n,b,a)
                    self.f.append(q[::-1] if flip else q)
        if close:
            self.f.append(tuple(range(start,start+n))[::-1])
            self.f.append(tuple(range(base,base+n)))

    def loft(self,keys,along=Y,n=32,steps=4):
        # Horizontal or transverse sections for legs, shoulders and skull.
        v = along.cross(X)
        self.rings([[V((x,y,z))+X*(w*cos(i*TAU/n))+v*(h*sin(i*TAU/n)) for i in range(n)]
                    for x,y,z,w,h in path(keys,steps)])

    def sweep(self,keys,n=10,steps=3,axis=X):
        keys=list(path([(*p[:4],p[-1]) for p in keys],steps))
        spine=[V(p[:3]) for p in keys]
        rows=[]
        for j,p in enumerate(spine):
            tangent=(spine[min(j+1,len(spine)-1)]-spine[max(j-1,0)]).normalized()
            v=tangent.cross(axis).normalized()
            if not v.length: v=tangent.cross(Y).normalized()
            axis=v.cross(tangent).normalized()
            w,h=keys[j][3:]
            rows.append([p+axis*(w*cos(i*TAU/n))+v*(h*sin(i*TAU/n)) for i in range(n)])
        self.rings(rows)

    def ellipsoid(self,c,rx,ry,rz,n=14,steps=8,u=X,v=Y,w=Z):
        self.rings([[V(c)+v*(ry*sin(t))+u*(rx*cos(t)*cos(i*TAU/n))-w*(rz*cos(t)*sin(i*TAU/n))
                     for i in range(n)] for t in [pi*(.983*j/steps-.4915) for j in range(steps+1)]])

# Measurements in the same Y-up space as the game, facing +Z.
# The deep breastbone rises into a tucked flank, broad hips and short croup.
skin=Surface()
skin.loft([(0,2.29,-1.748,.014,.025),(0,2.31,-1.66,.267,.281),
           (0,2.30,-1.48,.444,.443),(0,2.31,-1.17,.535,.546),
           (0,2.32,-.805,.516,.505),(0,2.303,-.481,.465,.446),
           (0,2.255,-.17,.492,.486),(0,2.226,.34,.545,.575),
           (0,2.227,.73,.539,.647),(0,2.26,1.024,.498,.644),
           (0,2.332,1.274,.433,.566),(0,2.469,1.446,.331,.409),
           (0,2.54,1.543,.121,.199),(0,2.55,1.571,.012,.018)],Z)
# Neck and poll: allow a long, curved transition below the jaw.
skin.loft([(0,2.13,1,.235,.301),(0,2.36,1.064,.469,.504),
           (0,2.61,1.075,.502,.591),(0,2.826,1.094,.438,.537),
           (0,3.108,1.212,.334,.437),(0,3.433,1.346,.258,.332),
           (0,3.739,1.456,.229,.264),(0,3.997,1.543,.217,.251),
           (0,4.184,1.582,.163,.203),(0,4.265,1.588,.053,.066)])
# Occiput, eye sockets, tapered nasal bridge and lips.
skin.loft([(0,4.112,1.285,.029,.083),(0,4.127,1.363,.199,.256),
           (0,4.141,1.548,.322,.351),(0,4.123,1.702,.362,.369),
           (0,4.092,1.867,.337,.342),(0,4.036,2.02,.275,.274),
           (0,3.941,2.19,.204,.202),(0,3.864,2.336,.182,.161),
           (0,3.842,2.442,.162,.136),(0,3.831,2.507,.118,.084),
           (0,3.844,2.542,.013,.015)],Z)
skin.loft([(0,3.861,1.57,.045,.027),(0,3.868,1.762,.214,.179),
           (0,3.803,1.925,.244,.155),(0,3.733,2.106,.168,.096),
           (0,3.683,2.304,.148,.09),(0,3.693,2.409,.141,.083),
           (0,3.727,2.486,.061,.038)],Z)
# Independent stride offsets expose all hooves from across the pond.
feet=[]
for s in sides:
    x=s*.339
    f=-.128 if s<0 else .224
    h=-.379 if s<0 else .271
    skin.loft([(x,2.725,.829,.072,.141),(x*1.035,2.469,.93,.185,.324),
               (x,2.144,.97,.219,.389),(x,1.891,.914,.204,.337),
               (x,1.657,.865,.159,.252),(x,1.436,.903,.106,.167),
               (x,1.171,.996+f*.32,.078,.107),(x,1.023,1.01+f*.49,.097,.116),
               (x,.917,1.009+f*.58,.091,.118),(x,.833,1+f*.633,.073,.085),
               (x,.485,1+f*.906,.061,.073),(x,.352,.995+f,.079,.10),
               (x,.277,1.014+f,.076,.083),(x,.154,1.095+f,.064,.079),
               (x,.058,1.134+f,.039,.051)])
    skin.loft([(x*.86,2.786,-1.11,.04,.065),(x*.89,2.572,-1.156,.193,.336),
               (x*.93,2.327,-1.207,.254,.438),(x,2.111,-1.202,.259,.462),
               (x,1.882,-1.12,.238,.427),(x,1.674,-1.031+h*.1,.202,.323),
               (x,1.49,-1.043+h*.211,.154,.221),(x,1.292,-1.202+h*.354,.117,.19),
               (x,1.039,-1.405+h*.568,.081,.132),(x,.937,-1.477+h*.61,.086,.131),
               (x,.819,-1.451+h*.679,.074,.093),(x,.425,-1.359+h*.926,.057,.073),
               (x,.325,-1.315+h,.081,.088),(x,.236,-1.274+h,.063,.082),
               (x,.103,-1.195+h,.073,.078),(x,.05,-1.163+h,.031,.037)])
    feet.extend([(x,1.105+f),(x,-1.205+h)])

def remesh(surface,name,voxel,polish,target):
    data=bpy.data.meshes.new(name)
    data.from_pydata(surface.v,[],surface.f)
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    data.remesh_voxel_size=voxel
    data.use_remesh_preserve_volume=False
    bpy.ops.object.voxel_remesh()
    # Smooth out the seam between the scapula and barrel before simplification.
    def smooth(strength,n):
        mod=ob.modifiers.new('Polish','SMOOTH')
        mod.factor=strength
        mod.iterations=n
        bpy.ops.object.modifier_apply(modifier=mod.name)
    smooth(.86,polish)
    # Keep enough curvature information for the throat and the ankle bones.
    mod=ob.modifiers.new('Game surface','DECIMATE')
    mod.decimate_type='COLLAPSE'
    mod.ratio=min(1,target/(len(ob.data.polygons)*2))
    mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    smooth(.19,1)
    mesh=Surface()
    # Voxelization of a tapered tip can leave isolated single-voxel shells.
    bm=bmesh.new()
    bm.from_mesh(ob.data)
    todo=set(bm.verts)
    while todo:
        component=[todo.pop()]
        for v in component:
            for e in v.link_edges:
                other=e.other_vert(v)
                if other in todo:
                    component.append(other)
                    todo.remove(other)
        if len(component)<18:
            bmesh.ops.delete(bm,geom=component,context='VERTS')
    bm.verts.index_update()
    mesh.v=[v.co.copy() for v in bm.verts]
    mesh.f=[tuple(v.index for v in p.verts) for p in bm.faces]
    bm.free()
    ob.select_set(False)
    print(name,len(mesh.v),'verts,',len(mesh.f),'faces')
    return mesh

bpy.ops.wm.read_factory_settings(use_empty=True)
cache=ROOT/'checks/hart-sculpt.json'
if '--reuse' in __import__('sys').argv and cache.exists():
    points,skin.f=json.loads(cache.read_text())
    skin.v=list(map(V,points))
else:
    skin=remesh(skin,'Hart',.017,21,14200)
    cache.parent.mkdir(parents=True,exist_ok=True)
    cache.write_text(json.dumps(([tuple(p) for p in skin.v],skin.f)))
# Sculpt cheeks, orbital ridges, the taper below the throat and tendons.
for p in skin.v:
    x,y,z=p
    s=1 if x>0 else -1
    u=abs(x)
    if y>3.45 and z>1.42:
        p.x+=s*ease(.02,.18,u)*(
            .021*gauss((y-4.21)/.072,(z-1.922)/.132)
            -.021*gauss((y-4.113)/.078,(z-1.952)/.112)
            +.022*gauss((y-3.945)/.087,(z-1.961)/.131)
            +.014*gauss((y-3.812)/.067,(z-2.382)/.117))
    if y<2.91:
        p.x+=s*ease(.23,.43,u)*(
            .02*gauss((z-.885+.54*(y-2.5))/.167,(y-2.271)/.38)
            +.026*gauss((z+1.35-.41*(2.34-y))/.211,(y-2.17)/.418)
            -.012*gauss((z-.485+.33*(y-2.42))/.086,(y-2.25)/.3))
target=BVHTree.FromPolygons(skin.v,skin.f,all_triangles=True)

def project(pt,normal,offset=0,d=1.1):
    pos,n,idx,_=target.ray_cast(V(pt)+normal*d,-normal,d*2)
    if pos is None: raise RuntimeError('Missed surface at '+str(pt))
    return pos+n*offset

bones=[]
def joint(name,parent,point):
    names=[row[0] for row in bones]
    bones.append((name,names.index(parent) if parent else -1,*[round(v,5) for v in point]))
    return len(bones)-1

root=joint('Root',None,(0,0,0))
base=joint('Withers','Root',(0,2.478,1.005))
neck=joint('Neck','Withers',(0,3.22,1.233))
head=joint('Head','Neck',(0,4.014,1.546))
tail=joint('Tail','Root',(0,2.537,-1.541))
chest=joint('Chest','Root',(0,2.387,.13))
jewel=joint('Pendant','Withers',(0,2.894,1.616))
def weight(p):
    x,y,z=p
    # The throat follows two smoothly blended hinges. The caudal skull
    # rests on the neck while the chin turns rigidly with the cranium.
    if z<.44 and y<2.95:
        return chest,root,.88*ease(1.44,2.04,y)*ease(2.85,2.42,y)*ease(-1.295,-.37,z)*ease(.44,.03,z)
    h=y+.36*(z-1.19)
    if h<2.984: return base,root,ease(2.12,2.953,h)*ease(.38,1.1,z)
    if h<3.627: return neck,base,ease(2.984,3.627,h)
    return head,neck,max(ease(3.53,4.021,h),ease(3.35,3.75,y)*ease(1.651,1.973,z))

def fur(p):
    x,y,z=p
    a=abs(x)
    # Champagne on the back, lavender on the belly, mint reflected from the pool.
    c=mix((220,210,211),(255,248,230),ease(1.61,2.744,y))
    c=mix(c,(255,249,233),ease(1.07,1.51,z))
    c=mix(c,(255,247,229),.83*ease(1.64,1.019,y))
    c=mix(c,(167,142,155),.52*ease(.77,.085,y))
    c=mix(c,(160,148,173),.52*ease(.36,.12,a)*ease(2.42,1.51,y))
    if y>3.35:
        c=mix(c,(255,237,210),.8*gauss((y-4.21)/.31,(z-1.85)/.32))
        c=mix(c,(216,166,127),.66*gauss((y-4.19)/.123,(z-2.05)/.145)*ease(.125,.23,a))
        c=mix(c,(111,68,68),.96*gauss((y-4.105)/.079,(z-2.056)/.113)*ease(.122,.221,a))
        c=mix(c,(255,255,239),gauss((y-3.992)/.075,(z-1.951)/.153))
        c=mix(c,(202,161,136),.52*ease(2.238,2.485,z)*ease(3.749,3.904,y))
        c=mix(c,(218,195,191),.7*gauss((y-3.747)/.175,(z-1.874)/.217))
    return c

# Interleaved compact rest mesh. Two influences are sufficient for each
# cross section, including the eyes, ears, pennants and tail.
vertices=bytearray()
triangles=bytearray()
def emit(mesh,color,kind,bind):
    bm=bmesh.new()
    verts=[bm.verts.new(p) for p in mesh.v]
    for row in mesh.f:
        bm.faces.new([verts[j] for j in row])
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    if mesh is skin:
        # Avoid long needle triangles flipping on the inside of a turn.
        bmesh.ops.beautify_fill(bm,faces=list(bm.faces),edges=list(bm.edges),method='AREA')
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.verts.index_update()
    bm.normal_update()
    start=len(vertices)//16
    for i,v in enumerate(bm.verts):
        rgb=color(v.co) if callable(color) else color
        bone_a,bone_b,f=bind(v.co) if callable(bind) else (bind,0,1.)
        vertices.extend(struct.pack('<hhhbbbBBBBBBB',
            *(round(q*4096) for q in v.co),*(round(q*127) for q in v.normal),
            *(round(k) for k in rgb),kind,bone_a,bone_b,round(clip(f)*255)))
    for f in bm.faces:
        triangles.extend(struct.pack('<HHH',*(v.index+start for v in f.verts)))
    bm.free()

emit(skin,fur,0,weight)

tips=[]


# Cream fetlocks over dark, twin keratin capsules with a small dewclaw.
ink=(67,46,58)
for x,z in feet:
    hoof=Surface()
    for s in sides:
        hoof.loft([(x+.031*s,.189,z-.006,.019,.058),
                   (x+.035*s,.157,z+.021,.051,.096),
                   (x+.044*s,.071,z+.059,.061,.144),
                   (x+.048*s,.008,z+.078,.059,.149),
                   (x+.048*s,.004,z+.078,.055,.142)],Y,10,1)
        hoof.sweep([(x+.024*s,.279,z-.164,.033),(x+.044*s,.234,z-.184,.018),
                    (x+.046*s,.223,z-.19,.003)],6,1)
    emit(hoof,lambda p:mix((46,36,58),(124,90,88),ease(.006,.163,p.y)),2,root)

flag=Surface()
flag.sweep([(0,2.528,-1.442,.1,.087),(0,2.503,-1.66,.149,.142),
            (0,2.33,-1.808,.146,.17),(0,2.14,-1.85,.116,.098),
            (0,1.968,-1.845,.011,.004)],16,4)
flag.sweep([(.042,2.453,-1.656,.074),(.07,2.352,-1.853,.083),
            (.087,2.232,-1.949,.039),(.095,2.153,-1.992,.002)],8,3)
emit(flag,lambda p:mix((255,255,247),(250,223,179),ease(2.24,2.57,p.y)),0,tail)

for s,label in zip(sides,['L','R']):
    # A curled leaf with a raised outer helix and a cupped, coral inner ear.
    ear=joint('Ear.'+label,'Head',(s*.266,4.263,1.567))
    shell=Surface()
    rings=[]
    for j in range(15):
        u=j/14
        q=pi*u
        w=.174*(.034+sin(q)**.85)+.044*(1-u)**3
        row=[]
        for i in range(16):
            a=i*TAU/16
            curl=max(0,sin(a))
            row.append(V((s*(.24+.793*u-.413*w*cos(a)),4.233+.426*u+.033*sin(q)+.923*w*cos(a),
                          1.571-.204*u+w*(.459*sin(a)-.619*curl**3+.164*cos(a)))))
        rings.append(row)
    shell.rings(rings)
    emit(shell,(255,244,217),0,ear)
    velvet=Surface()
    velvet.rings([[rings[j][k]+Z*.0055 for k in range(1,8)]+
                  [rings[j][k]+Z*.001 for k in range(7,0,-1)] for j in range(2,14)])
    emit(velvet,lambda p:mix((212,123,104),(255,210,163),ease(.369,.964,abs(p.x))),0,ear)

    # Convex almond-shaped cornea, amber iris around a plum pupil, lid and
    # lashes. Map onto the actual remeshed temple, including the medial canthus.
    normal=V((.6*s,.102,.795)).normalized()
    horiz=V((.795*s,0,-.6)).normalized()
    mid=project((s*.217,4.108,2.071),normal)
    eye=joint('Eye.'+label,'Head',mid)
    def eye_pt(x,y,d=0):
        bend=sqrt(max(0,1-.84*((x/.137)**2+((y-.225*x)/.093)**2)))
        return project(mid+x*horiz+y*Y,normal,.006+.023*bend+d,.22)
    def almond(r,delta=0):
        row=[]
        for i in range(24):
            a=i*TAU/24
            x=.122*r*cos(a)
            y=(.075 if sin(a)>0 else .06)*r*sin(a)*(1-.444*cos(a)**2)
            row.append(eye_pt(x,y+.296*x,delta))
        return row
    white=Surface()
    white.rings([almond(.017,-.036),almond(.99,-.017),almond(1),almond(.859),
                 almond(.651),almond(.438),almond(.193),almond(.018)])
    emit(white,(71,41,48),2,eye)
    iris=Surface()
    iris.rings([[eye_pt(-.014+.059*r*cos(i*TAU/20),.001+.057*r*sin(i*TAU/20),.0045)
                 for i in range(20)] for r in [1,.85,.521,.219,.016]])
    emit(iris,lambda p:mix((86,39,25),(255,172,45),ease(.023,-.044,p.y-mid.y)),2,eye)
    pupil=Surface()
    pupil.rings([[eye_pt(-.021+.038*r*cos(i*TAU/16),.008+.046*r*sin(i*TAU/16),.009)
                  for i in range(16)] for r in [1,.68,.31,.021]])
    emit(pupil,(34,22,33),2,eye)
    line=Surface()
    edge=[]
    for i in range(11):
        a=pi*(1-i/10)
        x=.122*cos(a)
        y=.075*sin(a)*(1-.444*cos(a)**2)+.296*x
        edge.append((*eye_pt(x,y,.006),.006+.013*sin(a)**.66))
    line.sweep(edge+[(*eye_pt(.164,.066,-.005),.001)],7,2,Y)
    line.sweep([(*eye_pt(.074,.067),.009),(*eye_pt(.107,.084),.006),
                (*eye_pt(.134,.105),.0006)],6,2,Y)
    emit(line,(67,35,39),2,eye)
    shine=Surface()
    for x,y,r in [(-.022*s-.01,.032,.019),(.028*s,-.023,.008)]:
        shine.ellipsoid(eye_pt(x,y,.013),r,r,r*.53,10,5,horiz,Y,normal)
    emit(shine,(255,250,219),4,eye)
    # Fine ochre saddle above each eye.
    brow=Surface()
    brow.sweep([(*project(mid+horiz*u+Y*v,normal,.001,.23),r) for u,v,r in
               [(-.101,.137,.002),(-.046,.162,.009),(.036,.17,.011),(.127,.141,.001)]],7,3,Y)
    emit(brow,(222,172,118),0,head)

nose=Surface()
nose.loft([(0,3.838,2.399,.08,.036),(0,3.851,2.458,.114,.074),
           (0,3.855,2.509,.131,.075),(0,3.835,2.555,.093,.059),
           (0,3.828,2.575,.034,.028)],Z,16,2)
for p in nose.v:
    p.x*=.7+.36*ease(3.777,3.888,p.y)
emit(nose,lambda p:mix((50,35,49),(128,92,83),ease(3.838,3.948,p.y)),2,head)
nostril=Surface()
mouth=Surface()
for s in sides:
    nostril.ellipsoid((s*.071,3.851,2.548),.037,.019,.014,10,6,
                       V((s*.755,.456,-.472)),V((-s*.375,.899,.062)),V((s*.567,.14,.812)))
    lip=[]
    for x,y,z,r in [(0,3.726,2.48,.004),(.089,3.723,2.454,.0055),
                    (.146,3.735,2.396,.0065),(.166,3.756,2.322,.005),(.17,3.787,2.236,.002)]:
        p=project((x*s,y,z),V((s*x*4,0,max(0,(z-2.339)*6))).normalized(),.003,.115)
        lip.append((*p,r))
    mouth.sweep(lip,7,3,Y)
mouth.sweep([(0,3.823,2.546,.005),(0,3.774,2.529,.003),(0,3.728,2.493,.001)],6,3)
emit(nostril,(41,29,41),2,head)
emit(mouth,(94,61,62),2,head)
sheen=Surface()
sheen.ellipsoid((-.023,3.906,2.544),.023,.007,.008,10,5)
emit(sheen,(197,152,135),2,head)


# Two mirrored beams with a deliberate opening for the lunar seal.
# The lateral tines lie farther back, so that the rack has depth in profile.
horns=Surface()
drops=[]
for s in sides:
    def branch(*rows):
        pts=[(x*s,y,z,r) for x,y,z,r in rows]
        horns.sweep(pts,14,6,Z)
        x,y,z,_=pts[-1]
        tips.append((x,y,z))
    branch((.165,4.311,1.604,.128),(.238,4.529,1.569,.101),
           (.439,4.757,1.534,.09),(.782,4.93,1.457,.087),
           (1.173,4.936,1.361,.077),(1.618,4.859,1.229,.061),
           (1.96,4.874,1.237,.046),(2.216,5.014,1.352,.032),
           (2.353,5.181,1.562,.006))
    branch((.483,4.795,1.524,.074),(.743,5.041,1.72,.081),
           (.922,5.313,1.911,.072),(.932,5.575,1.977,.055),
           (.832,5.796,1.963,.037),(.658,5.942,1.859,.007))
    branch((.734,4.914,1.474,.078),(1.023,5.081,1.364,.073),
           (1.366,5.237,1.283,.068),(1.78,5.247,1.177,.06),
           (2.039,5.201,1.048,.055),(2.374,5.236,1.03,.052),
           (2.661,5.362,1.166,.041),(2.859,5.599,1.295,.006))
    branch((1.018,5.069,1.36,.057),(1.24,5.341,1.542,.062),
           (1.33,5.59,1.746,.044),(1.275,5.791,1.925,.008))
    branch((1.801,5.243,1.151,.053),(2.109,5.319,1.132,.06),
           (2.383,5.54,1.16,.045),(2.389,5.8,1.261,.032),
           (2.267,5.951,1.372,.006))
    drops.extend([(s*1.843,4.866,1.235,.473),(s*2.349,5.226,1.038,.94)])
horns=remesh(horns,'Crown',.014,9,4650)
emit(horns,lambda p:mix((215,130,46),(255,230,119),ease(4.338,5.685,p.y)),1,head)

def droplet(x,y,z,r):
    gem=Surface()
    gem.loft([(x,y+h*r,z,a*r,a*r*.88) for h,a in
             [(1.65,.018),(.57,.631),(-.39,1),(-.931,.906),(-1.338,.617),(-1.514,.04)]],
             Y,11,2)
    return gem

for i,(x,y,z,length) in enumerate(drops):
    hinge=joint('Drop.'+str(i),'Head',(x,y,z))
    chain=Surface()
    chain.sweep([(x,y,z,.012),(x,y-length,z,.008)],6,1)
    chain.ellipsoid((x,y-.036,z),.029,.052,.029,8,5)
    emit(chain,(252,188,71),1,hinge)
    emit(droplet(x,y-length-.091,z,.068), (255,215,95),1,hinge)

# Fit the gold collar onto the actual chest cross-section. Rigid pendant
# swings separately to retain weight when the deer bends down.
chain=Surface()
centers=[]
for i in range(57):
    a=i*TAU/56
    d=V((sin(a),0,cos(a)))
    p=project((0,3.011-.169*cos(a),1.175),d,.014,1.1)
    centers.append((*p,.028))
chain.sweep(centers,8,1,Y)
emit(chain,(244,184,67),1,weight)
x,y,z=centers[0][:3]
bones[jewel]=('Pendant',base,x,y,z)
bezel=Surface()
bezel.ellipsoid((x,y,z+.031),.055,.049,.052,12,6)
bezel.sweep([(x,y,z+.035,.033),(x,y-.013,z+.096,.023),
             (x,y-.052,z+.139,.034)],9,3)
bezel.sweep([(x+.118*sin(i*TAU/24),y-.195+.165*cos(i*TAU/24),z+.131,.018)
              for i in range(25)],6,1,Z)
emit(bezel,(255,202,91),1,jewel)
emit(droplet(x,y-.197,z+.139,.107),(70,242,193),3,jewel)
glint=Surface()
glint.ellipsoid((x-.032,y-.171,z+.211),.018,.039,.021,8,5)
emit(glint,(247,255,241),4,jewel)

# Inlaid marks follow the curved forehead and haunch rather than hovering
# on billboard planes. The forehead mark stays visible when the head bows.
def mark(pt,normal,up,h,w,bind,tint,kind=1):
    hor=up.cross(normal).normalized()
    p=project(pt,normal)
    shape=Surface()
    rows=[]
    for a,b in [(1,.002),(1,.009),(.029,.024)]:
        rows.append([project(p+hor*(u*w*a)+up*(v*h*a),normal,b,.15)
                     for u,v in [(0,1),(.236,.195),(1,0),(.213,-.181),
                                 (0,-1),(-.21,-.181),(-1,0),(-.236,.195)]])
    shape.rings(rows)
    emit(shape,tint,kind,bind)

n=V((0,.548,.836)).normalized()
mark((0,4.259,2.026),n,V((0,.836,-.548)),.129,.072,head,(239,151,39))
for s in sides:
    for z,y,r in [(-1.403,2.274,.028),(-1.246,2.36,.058),(-1.092,2.413,.029),(-.957,2.508,.065),(-.766,2.55,.031)]:
        mark((s*.569,y,z),X*s,Y,r*1.16,.899*r,weight,(242,169,67))

def pack(data):
    return base64.b64encode(data).decode('ascii')
out=dict(bones=bones,vertices=pack(vertices),triangles=pack(triangles),tips=tips,feet=feet)
target_file=ROOT/'checks'/'hart-studio'/'legacy-data.js'
target_file.parent.mkdir(exist_ok=True,parents=True)
target_file.write_text('// Sculpted with Blender via tools/sculpt-hart.py. Coordinates in game units.\nconst hartData='+json.dumps(out,separators=(',',':'))+';\n',encoding='utf8',newline='\n')
print(len(vertices)//16,'vertices,',len(triangles)//6,'triangles,',target_file.stat().st_size,'bytes')
