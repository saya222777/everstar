"""Build the two skins for 金翎 from Y-up GLBs in art/creatures.
The body faces +Z. The single wing spans +X, ornament towards +Z.
These rest coordinates are the same ones used by tools/export-falcon.cjs.
"""
import numpy as np
from creature_asset import load, pack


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

    def write(self,name):
        w=np.column_stack(self.fields)
        for j,peak in enumerate(w.max(axis=0)):
            assert peak>.15, (self.bones[j],peak)
        ids=np.argsort(-w,axis=1,kind='stable')[:,:4]
        val=np.take_along_axis(w,ids,axis=1)
        pack(name,self.bones,ids,val/val.sum(axis=1,keepdims=True))


def body():
    p=load('solarbody')[0].astype(float)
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

    # The train sweeps out to the right in the source. Its curved centreline
    # must straighten for flight before the tips can follow the air stream.
    spread=.10*smooth(-.17,.048,x)
    back=smooth(.028+spread,-.082-spread,z)*smooth(.51,.31,y)
    along=x-.156-.88*z-.46*(y-.246)
    tail=s.bind('Train',chest,(-.112,.308,-.041),back*smooth(-.387,-.152,along))
    fan=s.bind('Fan',tail,(-.018,.228,-.119),back*smooth(-.182,.066,along))
    plume=s.bind('Plume',fan,(.104,.168,-.168),back*smooth(.035,.21,along))
    s.bind('Filaments',plume,(.216,.136,-.188),back*smooth(.203,.373,along))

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
    s.write('solarbody')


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
