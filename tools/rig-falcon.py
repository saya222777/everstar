"""Build the two skins for 金翎 from Y-up GLBs in art/creatures.
The body faces +Z. The single wing spans +X, ornament towards +Z.
These rest coordinates are the same ones used by tools/export-falcon.cjs.
"""
import numpy as np
from creature_asset import _asset, load, pack


def smooth(a,b,v):
    t=np.clip((v-a)/(b-a),0,1)
    return t*t*(3-2*t)


class Skin:
    def __init__(self,p):
        self.p=p
        self.bones=[]
        self.fields=[]

    def bind(self,key,parent,pivot,mask=None):
        a=np.ones(len(self.p)) if mask is None else np.clip(mask,0.,1.)
        for field in self.fields:
            field *= 1-a
        self.bones.append([key,parent,*pivot])
        self.fields.append(a)
        return len(self.bones)-1

    def divide(self,key,base,pivot,fraction):
        # Subdivide an envelope without affecting neighboring feathers.
        a=self.fields[base]*fraction
        self.fields[base]-=a
        self.bones.append([key,base,*pivot])
        self.fields.append(a)
        return len(self.bones)-1

    def write(self,name,mesh=None):
        w=np.column_stack(self.fields)
        for j,peak in enumerate(w.max(axis=0)):
            assert peak>.15, (self.bones[j],peak)
        ids=np.argsort(-w,axis=1,kind='stable')[:,:4]
        val=np.take_along_axis(w,ids,axis=1)
        pack(name,self.bones,ids,val/val.sum(axis=1,keepdims=True),mesh=mesh)


def train():
    """Untwist the swept train in the bind pose, preserving its painted islands."""
    pos,faces,normal,uv,tex=_asset('solarbody')
    # Turn in small steps. The blending plane follows the train around,
    # avoiding a volume collapse from linear interpolation of a 115 degree turn.
    pivot=np.array([-.154,.307,-.047])
    axis=np.array([-.362,.760,.540]);axis/=np.linalg.norm(axis)
    tangent=np.array([.851,-.392,-.350])
    def rotate(q,theta):
        s,c=np.sin(theta),np.cos(theta)
        return c*q+s*np.cross(axis,q)+(1-c)*(q@axis)[...,None]*axis

    def bend(coords):
        v=coords-pivot
        x,y,z=coords.T
        mask=smooth(.51,.35,y)*smooth(.022,-.052,z)
        n=32
        for i in range(n):
            t=2.0075/n
            plane=rotate(tangent,t*i)
            influence=mask*smooth(-.018,.228,v@plane)
            v=rotate(v,t*influence[:,None])
        p=v+pivot
        x,y,z=p.T
        # Align each cross section along the centre of the body.
        u=-.93*z-.365*(y-.315)
        drift=(.069*smooth(.005,.125,u)-.052*smooth(.128,.255,u)-.008*smooth(.25,.34,u)
                +.007*smooth(.38,.46,u)-.010*smooth(.46,.53,u)+.012*smooth(.53,.57,u))
        x-=drift*smooth(.01,-.085,z)
        y+=.041*smooth(.13,.36,u)-.021*smooth(.4,.57,u)
        # Level the feather edges before mirroring the intact half.
        X=x+.155
        y-=.124*X*smooth(.19,.34,u)
        z+=.095*X*smooth(.3,.55,u)
        x-=.021*smooth(.54,.63,u)
        return p

    p=pos.astype(float)
    p1=bend(p)
    # Normals use the inverse transpose, including the full warp at the root.
    delta=1.e-5*np.eye(3)
    J=np.stack([(bend(p+d)-p1)/1.e-5 for d in delta],axis=1)
    n=np.linalg.solve(J,normal[...,None])[:,:,0]
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1.e-10)
    assert np.linalg.det(J).min()>.3, 'Feather warp collapsed'
    # Carve two matching fans from the intact side of the feather train.
    U=-.93*p1[:,2]-.365*(p1[:,1]-.315)
    X=p1[:,0]+.155
    clip=.016*smooth(.437,.57,U)
    X+=clip
    # Tuck the original transition under the canopy.
    x,y,z=p.T
    radius=.49*(x+.155)-z+.16*(.32-y)
    base=smooth(.04,.21,radius)*smooth(.005,-.051,z)
    body=p.copy()
    body[:,0]=-.155+(x+.155)*(1-.9*base)
    haunch=smooth(.22,.32,y)*smooth(.451,.363,y)*smooth(.068,-.024,z)
    body[:,0]-=.035*haunch*smooth(-.15,-.044,x)
    body[:,1]+=base*(.286-y)*.82
    body[:,2]+=(-.139-z)*base*.75
    keep=((radius<.224)|(z>-.04))[faces].all(1)

    # Extend the mantle under the neck ruff and leave both legs free.
    part=((U>.022)&(p1[:,2]<-.068)&(p1[:,1]<.486))
    pol=faces[part[faces].all(1)]

    data=np.column_stack([p1,n,uv])
    data[:,0]+=clip
    side=[];tri=[];cache={}
    def add(a,b):
        key=(min(a,b),max(a,b))
        if key not in cache:
            item=data[a].copy()
            if a!=b:
                item+=(data[b]-item)*(X[a]/(X[a]-X[b]))
                item[0]=-.155;item[3]=0
            cache[key]=len(side);side.append(item)
        return cache[key]
    for f in pol:
        poly=[]
        for a,b in zip(f,(f[1],f[2],f[0])):
            if X[a]<0:poly.append(add(a,a))
            if (X[a]<0)!=(X[b]<0):poly.append(add(a,b))
        if len(poly)>2:tri.append(poly[:3])
        if len(poly)>3:tri.append([poly[0],poly[2],poly[3]])
    part=np.array(side)
    fan=part[:,:3]
    offset=fan[:,0]+.155
    U=-.93*fan[:,2]-.365*(fan[:,1]-.315)
    blend=smooth(.169,.012,U)
    tuck=smooth(-.163,-.066,fan[:,2])
    fan[:,0]=-.155+offset*(1.10+.20*smooth(.30,.12,U)-.69*blend+.05*smooth(.37,.52,U))
    fan[:,1]+=smooth(.31,.11,U)*.008-blend*.034
    fan[:,2]+=blend*.052-.01*smooth(.37,.19,U)
    fan[:,1]-=(.035+.048*smooth(.125,.004,abs(offset)))*smooth(.42,.64,U)
    fan[:,2]-=.036*smooth(.115,.01,abs(offset))*smooth(.465,.625,U)
    fan[:,0]-=.012*smooth(.52,.6,U)*smooth(.037,.097,abs(offset))
    # Taper the root into the rear of the breast. Its trim stays inside the
    # torso even while the outer feather tips are lifting during takeoff.
    fan[:,0]+=(-.155-fan[:,0])*.50*tuck
    fan[:,1]+=(.309-fan[:,1])*.45*tuck
    part[:,3:6]/=np.maximum(np.linalg.norm(part[:,3:6],axis=1,keepdims=True),1.e-10)
    other=part.copy()
    other[:,0]=-.31-part[:,0];other[:,3]*=-1
    w=np.vstack([np.c_[body,normal,uv],part,other])
    fs=np.vstack([faces[keep],np.array(tri)+len(p),np.array(tri)[:,::-1]+len(p)+len(part)])
    used,remap=np.unique(fs,return_inverse=True)
    out=w[used]
    return out[:,:3],remap.reshape(-1,3).astype('<u2'),out[:,3:6],out[:,6:8],tex



def body():
    mesh=train()
    p=mesh[0]
    x,y,z=p.T
    s=Skin(p)
    chest=s.bind('Breast',-1,(-.155,.418,.106))
    # Spread the bend down the nape, preserving the front of the collar.
    neck=s.bind('Neck',chest,(-.153,.566,.112),smooth(.516-.081*smooth(.14,-.014,z),.624,y))
    head=s.bind('Head',neck,(-.153,.626,.124),smooth(.589,.673,y))
    s.bind('Beak',head,(-.176,.67,.229),smooth(.218,.254,z)*smooth(.705,.678,y)*smooth(.603,.645,y))
    for side,cx,cz in [('L',-.223,.203),('R',-.111,.198)]:
        d=((x-cx)/.024)**2+((y-.713)/.018)**2+((z-cz)/.027)**2
        s.bind('Eye.'+side,head,(cx,.713,cz),smooth(2.38,.78,d))

    # Shared centreline through the rump, fan, and outer feather tips.
    back=smooth(.46,.30,y)
    tail=s.bind('Train',chest,(-.155,.322,-.060),back*smooth(-.008,-.181,z))
    fan=s.bind('Fan',tail,(-.155,.261,-.209),smooth(-.130,-.284,z))
    plume=s.bind('Plume',fan,(-.155,.212,-.335),smooth(-.254,-.416,z))
    s.bind('Filaments',plume,(-.155,.155,-.471),smooth(-.394,-.550,z))

    for side,sign,cx,cz in [('L',-1,-.266,.083),('R',1,-.036,.104)]:
        # Only the lateral mantle rises with the socket. Keep the pendant,
        # neck and rear train independent of the wingbeat.
        flank=sign*(x+.155)
        mantle=smooth(.079,.174,flank)*smooth(.262,.431,y)*smooth(.59,.483,y)
        mantle*=smooth(-.075,.069,z)*smooth(.224,.155,z)
        s.divide('Scapula.'+side,chest,(-.155+sign*.155,.467,.119),mantle)
        # Talons stay at ground level during breathing. Only the outer part
        # of the haunch is picked up here, leaving the belly feathers free.
        inner=sign*(x+.153)
        leg=smooth(-.016,.03,z)*(smooth(.015,.05,inner)*(1-smooth(.13,.235,y))
                                +smooth(.034,.082,inner)*smooth(.13,.235,y))
        foot=leg*smooth(.30,.151,y)
        hip=s.bind('Leg.'+side,chest,(cx-sign*.016,.237,cz-.011),foot)
        shin=s.bind('Ankle.'+side,hip,(cx,.127,cz),leg*smooth(.17,.104,y))
        paw=s.bind('Foot.'+side,shin,(cx,.066,cz+.046),leg*smooth(.09,.047,y))
        s.bind('Claw.'+side,paw,(cx,.042,cz+.079),leg*smooth(.075,.04,y)*smooth(cz+.063,cz+.114,z))
    s.write('solarbody',mesh)


def wing():
    p=load('solarwing')[0].astype(float)
    x,y,z=p.T
    s=Skin(p)
    # Follow the fan of quills back to the leading edge. Outboard feathers
    # sweep further aft, so a vertical slice would shear neighbouring tips.
    station=x-np.clip(.34+1.07*x,.025,.68)*np.clip(.31+.20*x-y,0,.29)
    parent=s.bind('Clasp',-1,(-.451,.27,0))
    # Two adjacent stations, each split between spar and trailing feathers.
    # Leave the rigid enamel stud on Clasp. Widths meet at each interval so
    # that no vertex needs more than four weights.
    joints=[('Spar.0',-.298,.263),('Elbow',-.204,.281),
            ('Spar.1',-.091,.308),('Wrist',.029,.34),
            ('Spar.2',.137,.361),('Spar.3',.237,.383),
            ('Spar.4',.331,.403),('Spar.5',.418,.423)]
    start=-.34
    for i,(key,px,py) in enumerate(joints):
        end=(px+joints[i+1][1])/2 if i+1<len(joints) else .473
        parent=s.bind(key,parent,(px,py,0),smooth(start,end,station))
        s.divide('Vane.'+str(i),parent,(px,py-.046,0),smooth(py+.015,py-.196,y))
        start=end
    s.write('solarwing')


if __name__=='__main__':
    body()
    wing()
