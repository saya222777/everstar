"""Skin the original curled-fin 晶潮鰩. Y up, nose towards +Z."""
import numpy as np
from creature_asset import load, pack


def smooth(a,b,v):
    u=np.clip((v-a)/(b-a),0,1)
    return u*u*(3-2*u)


def skin(pos):
    x,y,z=pos.astype(float).T
    bones, fields=[],[]
    def joint(name,parent,pivot,mask):
        for f in fields:
            f *= 1-mask
        fields.append(mask.copy())
        bones.append([name,parent,*pivot])
        return len(bones)-1

    keel=joint('Keel',-1,(0,.1,.23),np.ones_like(x))
    head=joint('Crown',keel,(0,.105,.306),smooth(.25,.373,z)*smooth(.22,.132,abs(x)))
    joint('Gill',keel,(0,.065,.245),smooth(.085,.014,y)*smooth(.035,.18,z)*smooth(.37,.30,z))

    # The last third of the tail is almost horizontal in the rest pose.
    # Blend along the tangent at each vertebra, gated behind the wing roots.
    path=np.array([[0,.093,.125],[.012,.08,.048],[.024,.07,-.018],
                   [.037,.059,-.08],[.055,.054,-.14],[.077,.06,-.20],
                   [.098,.078,-.248],[.126,.098,-.284],[.185,.12,-.311],
                   [.255,.132,-.335],[.295,.157,-.364],[.318,.189,-.395],
                   [.365,.203,-.41],[.426,.175,-.422]])
    parent=keel
    for i,v in enumerate(path[1:-1]):
        tangent=path[i+2]-path[i]
        alpha=(pos-v)@tangent/(tangent@tangent)
        mask=smooth(-.29,.29,alpha)*smooth(v[2]+.078,v[2]+.015,z)
        if i<3:
            mask *= smooth(.173,.08,abs(x))*smooth(.21,.113,y)
        parent=joint('Tail.'+str(i),parent,v,mask)

    for sign,name in [(-1,'L'),(1,'R')]:
        out=x*sign
        fin=smooth(.095,.197,out)*smooth(-.014,.055,z)*smooth(.364,.31,z)
        # Split each rib into a leading spar and a more pliant trailing blade.
        # Smooth two adjacent ribs and both blades into the same four slots.
        spar=keel
        for i,(pivot,h) in enumerate([(.135,.102),(.194,.095),(.25,.092),
                                       (.306,.094),(.362,.105),(.415,.128),(.462,.163)]):
            u=smooth(pivot-.038,pivot+.038,out)
            mid=.222-.10*(pivot-.135)/.327
            envelope=fin if not i else u*fin
            spar=joint(f'Wing.{name}.{i}',spar,(sign*pivot,h,mid),envelope)
            flex=smooth(mid+.04,mid-.071,z)
            # Split only the contribution of this spar without masking its neighbours.
            fields.append(fields[spar]*flex)
            fields[spar]*=1-flex
            bones.append([f'Silk.{name}.{i}',spar,sign*pivot,h,mid])
        curl=smooth(.323,.376,z)*smooth(.126,.17,y)*smooth(.061,.101,out)
        horn=joint('Curl.'+name,head,(sign*.121,.164,.373),curl)
        joint('Tip.'+name,horn,(sign*.135,.213,.39),curl*smooth(.19,.237,y))
        cx=.083 if sign<0 else .074
        eye=np.hypot((out-cx)/.024,(y-.151)/.024)
        joint('Lid.'+name,head,(sign*cx,.151,.402),smooth(1.48,.91,eye)*smooth(.358,.388,z))
    w=np.column_stack(fields)
    ids=np.argsort(-w,axis=1,kind='stable')[:,:4]
    weights=np.take_along_axis(w,ids,axis=1)
    assert np.min(np.max(w,axis=0))>.45
    return bones,ids,weights/weights.sum(axis=1,keepdims=True)


if __name__=='__main__':
    p,_=load('manta')
    pack('manta',*skin(p))
