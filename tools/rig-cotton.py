"""Skin the star-stitched plush with python tools/rig-cotton.py.

TRIPO prep in the local study's tool directory:
    node slim.cjs Cotton 14500
    node validate.cjs Cotton
    node gltfpack/package/cli.js -i ../輕量版/Cotton.glb -o Cotton14.glb \
        -si 0.55466 -se 0.012 -noq -km -kn -ke -sv -sp -v

The body already faces +Z. Preserve its slightly turned head. Center X/Z,
subtract min Y and divide by the longest extent before updating POSITION
bounds and writing art/creatures/Cotton.glb (9,817 vertices).
"""
import numpy as np
from creature_asset import load, pack


def smooth(a, b, value):
    t = np.clip((value-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def skin(pos):
    x, y, z = pos.astype(float).T
    bones, fields = [], []

    def joint(label, parent, pivot, weight):
        for f in fields:
            f *= 1-weight
        bones.append([label, parent, *pivot])
        fields.append(weight)
        return len(bones)-1

    seat = joint('Seat', -1, (0, 0, 0), np.ones(len(x)))
    chest = joint('Chest', seat, (0, .125, 0), smooth(.094, .293, y))
    head = joint('Head', chest, (-.013, .389, 0), smooth(.367, .456, y-.084*z))
    for side, sign, eye in [
        ('L', -1, (-.119, .56, .214)),
        ('R', 1, (.122, .585, .182))
    ]:
        outward = sign*x
        reach = y+.24*outward
        ear = joint('Ear.'+side, head, (sign*.116, .702, -.018),
                    smooth(.724, .814, reach)*smooth(.00, .058, outward))
        joint('Tip.'+side, ear, (sign*(.19+.021*sign), .843-.023*sign, -.019),
              smooth(.846, .948, reach)*smooth(.00, .058, outward))

        # Compress the button eye on a curved arc without tugging the smile.
        u, v, w = (pos-eye).T
        r2 = (u/.046)**2+(v/.048)**2+((w+(sign*.45+.15)*u+.24*v)/.040)**2
        cheek = smooth(.035, .066, sign*u-v)
        button = joint('Eye.'+side, head, eye, 1-smooth(.90, 2.25-1.04*cheek, r2))
        arc = np.clip(1-(u/.042)**2, 0, 1)
        bones.append(['Lid.'+side, head, *eye])
        fields.append(fields[button]*arc)
        fields[button] *= 1-arc

        # Loose sleeves spread during a hop, the seated haunches stay put.
        joint('Hand.'+side, chest, (sign*.213, .346, .088),
              smooth(.135,.193,outward)*smooth(.027,.106,z)*
              smooth(.199,.243,y)*(1-smooth(.309,.369,y)))
        joint('Foot.'+side, seat, (sign*.142, .11, .124),
              smooth(.071,.13,outward)*smooth(.062,.153,z)*(1-smooth(.133,.21,y)))

    weights = np.column_stack(fields)
    ids = np.argsort(-weights, axis=1, kind='stable')[:, :4]
    w = np.take_along_axis(weights, ids, axis=1)
    w /= w.sum(axis=1, keepdims=True)
    assert np.all(np.bincount(ids[:, 0], minlength=len(bones))>0)
    return bones, ids, w


if __name__ == '__main__':
    vertices, _ = load('cotton')
    pack('cotton', *skin(vertices))
