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
    neck=s.bind('Neck',chest,(-.153,.566,.112),smooth(.516,.613,y))
    head=s.bind('Head',neck,(-.153,.626,.124),smooth(.589,.673,y))
    s.bind('Beak',head,(-.176,.67,.229),smooth(.218,.254,z)*smooth(.705,.678,y)*smooth(.603,.645,y))
    for side,cx,cz in [('L',-.223,.203),('R',-.111,.198)]:
        d=((x-cx)/.024)**2+((y-.713)/.018)**2+((z-cz)/.027)**2
        s.bind('Eye.'+side,head,(cx,.713,cz),smooth(2.38,.78,d))

    # The train sweeps out to the right in the source. Its curved centreline
    # must straighten for flight before the tips can follow the air stream.
    back=smooth(.028,-.082,z)*smooth(.51,.31,y)
    along=x-.156-.88*z-.46*(y-.246)
    tail=s.bind('Train',chest,(-.112,.308,-.041),back*smooth(-.387,-.152,along))
    fan=s.bind('Fan',tail,(-.018,.228,-.119),back*smooth(-.182,.066,along))
    plume=s.bind('Plume',fan,(.104,.168,-.168),back*smooth(.035,.21,along))
    s.bind('Filaments',plume,(.216,.136,-.188),back*smooth(.203,.373,along))

    for side,sign,cx,cz in [('L',-1,-.266,.083),('R',1,-.036,.104)]:
        # Talons stay at ground level during breathing. Only the outer part
        # of the haunch is picked up here, leaving the belly feathers free.
        leg=smooth(-.016,.03,z)*smooth(.034,.082,sign*(x+.153))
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
    # Five spars along the golden leading edge. An independent flexor beneath
    # each lets the long primaries lag the coverts in both up and down strokes.
    parent=s.bind('Clasp',-1,(-.451,.27,0))
    for i,(px,py,width) in enumerate([(-.315,.255,.078),(-.175,.289,.097),
                                       (-.027,.319,.108),(.12,.367,.104),(.252,.391,.094),
                                       (.37,.402,.081)]):
        swept=x+.16*(py-y)
        parent=s.bind('Spar.'+str(i),parent,(px,py,0),smooth(px-width,px+width,swept))
        s.divide('Vane.'+str(i),parent,(px,py-.024,0),smooth(py+.048,py-.159,y))
    s.write('solarwing')


if __name__=='__main__':
    body()
    wing()
