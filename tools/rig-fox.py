"""Skin the little passenger, in bind space, with python tools/rig-fox.py."""
import numpy as np
from creature_asset import load, pack


def smooth(a, b, value):
    u = np.clip((value - a) / (b - a), 0, 1)
    return u * u * (3 - 2*u)


def skin(pos):
    x, y, z = pos.astype(float).T
    bones, fields = [], []

    def joint(label, parent, pivot, weight):
        # Overlay fields in order of anatomical specificity so that a
        # whisker or a lid always inherits its local motion from the skull.
        for f in fields:
            f *= 1 - weight
        fields.append(np.asarray(weight, dtype=float))
        bones.append([label, parent, *pivot])
        return len(bones)-1

    rest = joint('Root', -1, (0, 0, 0), np.ones(len(x)))
    chest = joint('Chest', rest, (-.126, .14, -.084), smooth(.133, .361, y))
    neck = joint('Neck', chest, (-.213, .349, -.038),
                 smooth(.267, .544, y+.13*z)*(1-smooth(.031,.19,x)))
    head = joint('Head', neck, (-.196, .521, -.016),
                 smooth(.435, .546, y+.194*z)*(1-smooth(.075,.219,x-.3*(y-.6))))
    for side, sign, ear, eye, width, yaw in [
        ('L', -1, (-.354,.761,.071), (-.273,.642,.178), .078, .01),
        ('R', 1, (.024,.714,-.096), (-.049,.628,.116), .065, .52)
    ]:
        joint('Ear.'+side, head, ear,
              smooth(.101,.174,(x+.18)*sign)*smooth(.686,.816,y))
        # The muzzle is pointed slightly to one side. Follow the local
        # cheek slope so that the outer corner of both eyelids can close.
        u,v,w = (pos-eye).T
        dist = (u/width)**2 + (v/.05)**2 + ((w+yaw*u)/.043)**2
        lid = joint('Eye.'+side,head,eye,1-smooth(.99,2.17,dist))
        # Split the existing weights. Both bones compress the eye but only
        # its centre drops, giving a closed eyelid a soft downward curve.
        arc = np.clip(1-(u/(width*.926))**2,0,1)
        bones.append(['Lid.'+side,head,*eye])
        fields.append(fields[lid]*arc)
        fields[lid]*=1-arc
    nose = (-.146,.587,.246)
    joint('Nose',head,nose,1-smooth(.7,2,np.sum(((pos-nose)/[.037,.032,.043])**2,axis=1)))
    # The brush is curled around the paws and twitches only at the tip.
    curl = smooth(.041,.245,z)*(1-smooth(.324,.43,y))*smooth(-.182,-.063,x)*smooth(.036,.119,y)
    tail = joint('Tail',rest,(.328,.246,.087),curl)
    joint('Tip',tail,(.111,.134,.336),smooth(.025,.064,y)*
          smooth(.245,.348,z)*(1-smooth(.119,.288,y))*smooth(-.21,-.106,x)*(1-smooth(.045,.149,x)))
    weights=np.column_stack(fields)
    ids=np.argsort(-weights,axis=1,kind='stable')[:,:4]
    w=np.take_along_axis(weights,ids,axis=1)
    w/=w.sum(axis=1,keepdims=True)
    assert np.all(np.bincount(ids[:,0],minlength=len(bones))>0)
    return bones,ids,w


if __name__ == '__main__':
    vertices,_=load('fox')
    pack('fox',*skin(vertices))
