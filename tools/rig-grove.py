"""Fit the two mushroom keepers to their poses. Optional --source takes
y-up, reduced textured GLBs. Otherwise use the aligned files in art/creatures.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import struct

import numpy as np
from creature_asset import ROOT, load, pack


# Align hands, eyes, both feet to the local forward (+Z) direction.
# Center the stem over the contact shadow instead of centering the cap.
ALIGN = {'agui': (-7, 0, 0, .032, -.106), 'baoyue': (5, 0, 0, .08, -.039)}


def orient(src, name):
    filename = name.title()+'.glb'
    raw = (src/filename).read_bytes()
    offset = 20+struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:offset])
    data = bytearray(raw[offset+8:])
    attr = doc['meshes'][0]['primitives'][0]['attributes']
    yaw, pitch, roll, dx, dz = ALIGN[name]
    rotation = np.eye(3)
    for axis, degrees in [(1, yaw), (0, pitch), (2, roll)]:
        a = np.radians(degrees)
        local = np.eye(3)
        i, j = (axis+1) % 3, (axis+2) % 3
        local[i, i] = local[j, j] = np.cos(a)
        local[i, j], local[j, i] = -np.sin(a), np.sin(a)
        rotation = local @ rotation
    for channel in ('POSITION', 'NORMAL'):
        acc = doc['accessors'][attr[channel]]
        view = doc['bufferViews'][acc['bufferView']]
        assert acc['componentType'] == 5126
        v = np.ndarray((acc['count'], 3), dtype='<f4', buffer=data,
                       offset=view.get('byteOffset', 0)+acc.get('byteOffset', 0),
                       strides=(view.get('byteStride', 12), 4))
        pts = v @ rotation.T
        if channel == 'POSITION':
            base = (pts.max(0)+pts.min(0))*.5
            base[1] = pts[:, 1].min()
            pts = (pts-base) / np.ptp(pts[:, 1]) + [dx, 0, dz]
            print(name, pts.min(0), pts.max(0))
        v[:] = pts
        if 'min' in acc or channel == 'POSITION':
            acc.update(min=v.min(0).tolist(), max=v.max(0).tolist())
    blob = json.dumps(doc, separators=(',', ':')).encode()
    blob += b' '*(-len(blob) % 4)
    dst = ROOT / 'art/creatures' / filename
    dst.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, len(blob)+len(data)+28,
                                len(blob), b'JSON')+blob+raw[offset:offset+8]+data)


def smooth(a, b, v):
    k = np.clip((v-a)/(b-a), 0, 1)
    return k*k*(3-2*k)


def rig(name):
    pts, triangles = load(name)
    x, y, z = pts.astype(float).T
    tea = name == 'agui'
    bones, fields = [], []

    def bone(key, parent, pivot, weight):
        for w in fields:
            w *= (1-weight)
        fields.append(weight)
        bones.append([key, parent, *pivot])
        return len(bones)-1

    root = bone('root', -1, (0, 0, 0), np.ones_like(x))
    body = bone('body', root, (0, .11, 0), smooth(.025, .139, y))
    head = bone('head', body, (0, .22, 0), smooth(.192, .348, y))
    rim = np.maximum(smooth(.224, .32, np.hypot(x, z)), smooth(.135, .23, -z))
    cap = bone('cap', head, (0, .49, 0), np.maximum(
        smooth(.476, .562, y), rim*smooth(.061, .158, y)))
    bone('sprout', cap, ((0 if tea else .125), .87, 0), smooth(.864, .924, y))
    for side, sign in [('L', -1), ('R', 1)]:
        raised = tea and sign > 0
        bone('foot'+side, root, (.057*sign+.023*tea, .092, .035 if raised else 0),
             smooth(.125 if raised else .104, .062, y)*smooth(.005, .043, sign*(x-.023*tea)))
    if tea:
        bone('waveHand', body, (-.086, .16, .039),
             smooth(.071, .137, -x)*smooth(.094, .153, y)*smooth(.341, .285, y)*smooth(.012, .072, z))
        bone('gift', body, (.124, .146, .048),
             smooth(.126, .191, x)*smooth(.107, .155, y)*smooth(.305, .235, y)*smooth(-.02, .022, z))
    else:
        bone('gift', body, (0, .162, .097),
             smooth(.07, .148, z)*smooth(.055, .112, y)*smooth(.319, .268, y)*smooth(.231,.166,abs(x)))

    for side, eye in zip(('L','R'), EYES[name]):
        u,v,w = (pts-eye).T
        radius = (u/.042)**2+(v/.045)**2+((w+u*(eye[0]-.03)*3)/.042)**2
        bone('eye'+side, head, eye, smooth(2.15, .95, radius))
    weights = np.column_stack(fields)
    assert np.allclose(weights.sum(1), 1)
    ids = np.argsort(-weights, axis=1, kind='stable')[:, :4]
    w = np.take_along_axis(weights, ids, axis=1)
    pack(name, bones, ids, w/w.sum(1, keepdims=True))


EYES = {'agui': [(-.051,.395,.125), (.125,.410,.135)],
        'baoyue': [(-.07,.433,.18),(.11,.377,.18)]}

if __name__ == '__main__':
    p = ArgumentParser()
    p.add_argument('--source', type=Path)
    p.add_argument('names', nargs='*')
    args = p.parse_args()
    for key in args.names or ALIGN:
        if args.source:
            orient(args.source, key)
        rig(key)
