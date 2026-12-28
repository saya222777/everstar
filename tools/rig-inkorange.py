"""Skin the two short-legged visitors in glTF bind space.

For each N in Mowei, Jinju, run 'node slim.cjs N 15000' and
'node validate.cjs N' in the TRIPO project tools directory. Then run
    python tools/rig-inkorange.py --source PATH_TO_SLIM_GLB_DIRECTORY
Omit --source when rebuilding from the oriented art/creatures/*.glb.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import struct

import numpy as np
from creature_asset import ROOT, load, pack


def orient(source, name):
    """Bake yaw, foot centre and uniform scale directly into the slim GLB."""
    path = Path(name.title()+'.glb')
    data = (source/path).read_bytes()
    n, = struct.unpack_from('<I', data, 12)
    doc = json.loads(data[20:20+n])
    blob = bytearray(data[28+n:])
    attrs = doc['meshes'][0]['primitives'][0]['attributes']
    yaw, center = {'mowei': (.707, (-.103, 0, 0)), 'jinju': (.157, (-.061, 0, .027))}[name]
    c, s = np.cos(yaw), np.sin(yaw)
    rotation = np.array([[c,0,-s], [0,1,0], [s,0,c]])
    for key in ('POSITION', 'NORMAL'):
        a = doc['accessors'][attrs[key]]
        view = doc['bufferViews'][a['bufferView']]
        assert a['type'] == 'VEC3' and a['componentType'] == 5126
        values = np.ndarray((a['count'],3), '<f4', blob,
                            view.get('byteOffset',0)+a.get('byteOffset',0),
                            (view.get('byteStride',12),4))
        if key == 'POSITION':
            points = (values-center) @ rotation
            points[:,1] -= points[:,1].min()
            values[:] = points / np.ptp(points,axis=0).max()
            a['min'], a['max'] = values.min(0).tolist(), values.max(0).tolist()
        else:
            values[:] = values @ rotation
    meta = json.dumps(doc,separators=(',',':')).encode()
    meta += b' ' * (-len(meta)%4)
    header = struct.pack('<4sIII4s', b'glTF', 2, len(meta)+len(blob)+28, len(meta), b'JSON')
    (ROOT/'art'/'creatures'/path).write_bytes(header+meta+struct.pack('<I4s',len(blob),b'BIN\0')+blob)


def smooth(a, b, x):
    f = np.clip((x-a)/(b-a), 0, 1)
    return f*f*(3-2*f)


class Skin:
    def __init__(self, pos):
        self.bones = []
        self.fields = []
        self.root = self.joint('Root', -1, (0, 0, 0), np.ones(len(pos)))

    def joint(self, name, parent, pivot, mask):
        # Overlay progressively more local fields, preserving UV seam twins.
        for field in self.fields:
            field *= 1-mask
        self.fields.append(mask.copy())
        self.bones.append([name, parent, *pivot])
        return len(self.bones)-1

    def finish(self):
        weights = np.column_stack(self.fields)
        ids = np.argsort(-weights, axis=1, kind='stable')[:, :4]
        w = np.take_along_axis(weights, ids, axis=1)
        w /= w.sum(axis=1, keepdims=True)
        assert np.all(weights.max(axis=0) > .5), [
            self.bones[i][0] for i in np.flatnonzero(weights.max(axis=0) <= .5)]
        return self.bones, ids, w


def mowei(pos):
    skin = Skin(pos)
    x, y, z = pos.astype(float).T
    chest = skin.joint('Chest', skin.root, (0, .17, .04), smooth(.073,.143,y))
    head = skin.joint('Head', chest, (-.034,.414,.097),
                      smooth(.313,.503,y+.156*x)*smooth(-.214,-.014,z))
    for side, sign, ear, eye, slope in [
        ('L', -1, (-.157,.754,.131), (-.106,.613,.378), -.148),
        ('R', 1, (.157,.707,.018), (.156,.573,.294), .803)
    ]:
        skin.joint('Ear.'+side, head, ear,
                   smooth(ear[1]-.043,ear[1]+.074,y)*smooth(.013,.126,sign*x)*smooth(-.157,-.049,z))
        u, v, w = (pos-eye).T
        ellipsoid = (u/.044)**2+(v/.052)**2+((w+slope*u)/.043)**2
        skin.joint('Eye.'+side, head, eye, 1-smooth(1,2.42,ellipsoid))
    skin.joint('Scarf', chest, (.151,.337,.337),
               smooth(.253,.337,z)*smooth(.36,.298,y)*smooth(.142,.219,y)*smooth(0,.084,x))

    curl = smooth(-.084,-.254,z)*smooth(.156,.389,y)
    tail = skin.joint('Tail', chest, (.091,.267,-.195), curl)
    brush = skin.joint('Brush', tail, (.137,.46,-.329), curl*smooth(.336,.575,y))
    tip = skin.joint('Tip', brush, (.219,.764,-.376), curl*smooth(.607,.808,y))
    # The separate teardrop is tied to the tip, even at the bottom of a swing.
    ink = (x>.35)&(z<-.45)&(y<.739)&(y>.592)
    assert ink.sum() == 281
    skin.joint('Drop', tip, (.403,.725,-.521), ink.astype(float))

    # Each foot socket records the bind-space height of its sole. The left
    # forepaw is lifted in the illustration. Ground it first, then step.
    front = smooth(.069,.179,z)
    back = smooth(-.051,-.161,z)
    skin.joint('Front.L', skin.root, (-.1625,.0803,.3748),
               smooth(.231,.113,y)*smooth(.173,.31,z)*smooth(.001,-.084,x))
    skin.joint('Front.R', skin.root, (.031,0,.247),
               front*smooth(-.081,-.012,x)*smooth(.178,.064,y))
    skin.joint('Back.L', skin.root, (-.052,.031,-.24),
               back*smooth(.055,-.018,x)*smooth(.171,.069,y))
    skin.joint('Back.R', skin.root, (.222,.0228,-.209),
               back*smooth(.093,.165,x)*smooth(.179,.069,y))
    return skin.finish()


def jinju(pos):
    skin = Skin(pos)
    x, y, z = pos.astype(float).T
    chest = skin.joint('Chest', skin.root, (0,.151,0), smooth(.059,.148,y))
    head = skin.joint('Head', chest, (.019,.423,0), smooth(.37,.521,y+.046*x))
    for side, sign in [('L',-1), ('R',1)]:
        skin.joint('Foot.'+side, skin.root, (.131*sign,.095,.006),
                   smooth(.012,.089,sign*x)*smooth(.151,.069,y))
        skin.joint('Ear.'+side, head, (.024+.173*sign,.684,.041),
                   smooth(.675,.787,y+.057*x)*smooth(.085,.192,(x-.024)*sign))
    skin.joint('Hat', head, (.087,.753,-.062),
               smooth(.72,.822,y+.176*x-.196*z)*smooth(.263,.158,abs(x-.115)-.4*(y-.74)))
    # Keep the paws attached to the orange, with a falloff only in the sleeves.
    skin.joint('Paws', chest, (0,.354,.178),
               smooth(.166,.262,z)*smooth(.187,.29,y)*smooth(.462,.37,y))
    curl = smooth(.206,.396,x-z)*smooth(-.076,-.239,z)*smooth(.656,.496,y)
    tail = skin.joint('Tail', chest, (.157,.231,-.211), curl)
    skin.joint('Tip', tail, (.315,.309,-.362), curl*smooth(.243,.439,y))
    return skin.finish()


if __name__ == '__main__':
    binders = {'mowei': mowei, 'jinju': jinju}
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('names', nargs='*', type=str.lower)
    parser.add_argument('--source', type=Path)
    args = parser.parse_args()
    for name in args.names or binders:
        if args.source:
            orient(args.source, name)
        points, _ = load(name)
        pack(name, *binders[name](points))
