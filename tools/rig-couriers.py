"""Rig the two TRIPO owls in their Y-up bind poses.
Run python tools/rig-couriers.py --source DIR after reducing Lideng.glb
and Banban.glb with slim.cjs. Omit --source to use the aligned repository art.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
import struct

import numpy as np
from creature_asset import ROOT, load, pack

# The flight path and speech markers assume the perches are directly below
# the ankles. Use a common Y range [0, 1] from sole to feather tip.
ALIGN = {
    'lideng': (-7, 0, 0, -.015, .026),
    'banban': (9, 0, 0, -.052, .018),
}


def align(directory, key):
    name = key.title()+'.glb'
    raw = (directory/name).read_bytes()
    count, = struct.unpack_from('<I', raw, 12)
    doc = json.loads(raw[20:20+count])
    blob = bytearray(raw[28+count:])
    attrs = doc['meshes'][0]['primitives'][0]['attributes']
    yaw, pitch, roll, dx, dz = ALIGN[key]
    cy, cx, cz = np.cos(np.radians((yaw, pitch, roll)))
    sy, sx, sz = np.sin(np.radians((yaw, pitch, roll)))
    ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    rotation = (rz @ rx @ ry).T
    for channel in ('POSITION', 'NORMAL'):
        acc = doc['accessors'][attrs[channel]]
        view = doc['bufferViews'][acc['bufferView']]
        assert acc['componentType'] == 5126 and acc['type'] == 'VEC3'
        points = np.ndarray((acc['count'], 3), '<f4', blob,
                            view.get('byteOffset', 0)+acc.get('byteOffset', 0),
                            (view.get('byteStride', 12), 4))
        xyz = points @ rotation
        if channel == 'POSITION':
            lo, hi = xyz.min(0), xyz.max(0)
            center = (lo+hi)*.5
            center[1] = lo[1]
            points[:] = (xyz-center)/(hi[1]-lo[1])-(dx, 0, dz)
            acc.update(min=points.min(0).tolist(), max=points.max(0).tolist())
        else:
            points[:] = xyz/np.maximum(1e-9, np.linalg.norm(xyz, axis=1, keepdims=True))
    meta = json.dumps(doc, separators=(',', ':')).encode()
    meta += b' '*(-len(meta) % 4)
    header = struct.pack('<4sIII4s', b'glTF', 2, len(meta)+len(blob)+28, len(meta), b'JSON')
    (ROOT/'art'/'creatures'/name).write_bytes(header+meta+struct.pack('<I4s', len(blob), b'BIN\0')+blob)


def ramp(a, b, x):
    u = np.clip((x-a)/(b-a), 0, 1)
    return u*u*(3-2*u)


class Rig:
    def __init__(self, points):
        self.xyz = points.astype(float)
        self.bones, self.weights = [], []
        self.root = self.joint('root', -1, (0, 0, 0), np.ones(len(points)))

    def joint(self, name, parent, center, weight):
        for layer in self.weights:
            layer *= 1-weight
        self.bones.append((name, parent, *center))
        self.weights.append(weight.copy())
        return len(self.weights)-1

    def write(self, key):
        matrix = np.column_stack(self.weights)
        assert np.allclose(matrix.sum(axis=1), 1)
        assert np.all(matrix.max(axis=0) > .36), [
            self.bones[i][0] for i in np.flatnonzero(matrix.max(axis=0) <= .36)]
        ids = np.argsort(-matrix, axis=1, kind='stable')[:, :4]
        weights = np.take_along_axis(matrix, ids, axis=1)
        pack(key, self.bones, ids, weights/weights.sum(axis=1, keepdims=True))
        output = ROOT/'src'/(key+'-data.js')
        output.write_bytes(output.read_bytes().replace(
            ('tools/rig-'+key+'.py').encode(), b'tools/rig-couriers.py', 1))


def skin(key):
    pos, _ = load(key)
    rig = Rig(pos)
    x, y, z = rig.xyz.T
    body = rig.joint('body', rig.root, (0, .102, 0), ramp(.051, .165, y))
    # Above the scarf the face, beak, hat and wire frames should turn as
    # a single unit. On the front, the scarf sits higher on the artist's left.
    artist = key == 'banban'
    neck = (y+.164*x if artist else y-.051*x)
    head = rig.joint('head', body, (0, .427, -.022), ramp(.292, .427, neck))

    if artist:
        # The square card is caught between both wings. One shared parent
        # moves all three so that the stiff rectangle never folds in half.
        front = ramp(.066, .204, z)
        band = y+.209*x
        paper = front*ramp(.176, .237, band)*ramp(.467, .453, band)*ramp(.226, .146, np.abs(x+.036))
        book = rig.joint('letter', body, (-.036, .353, .147), paper)
        for side, sign in [('L', -1), ('R', 1)]:
            dx = (x+.038)*sign
            envelope = ramp(.11, .185, dx)*ramp(.395, .304, dx)
            p = (y-.319+.095*x)/.095
            wing = envelope*ramp(.149, .291, z)*ramp(1.35, .81, np.abs(p))
            rig.joint('wing'+side, book, (sign*.228-.035, .381, .193), wing)
        eyes = [(-.112, .588, .244, -.39), (.138, .512, .23, .36)]
        feather = (.289, .763, .151)
        plume = ramp(.222, .301, x)*ramp(.71, .847, y)*ramp(.028, .132, z)
        bag = ramp(.173, .286, x)*ramp(.094, .166, y)*ramp(.461, .318, y)*ramp(-.022, .083, z)
        pouch = (.341, .314, .183)
    else:
        sleeve = ramp(.229, .326, -x)*ramp(.201, .29, y)*ramp(.464, .367, y)*ramp(.025, .103, z)
        rig.joint('wingL', body, (-.316, .389, .109), sleeve)
        sleeve = ramp(.21, .297, x)*ramp(.238, .322, y)*ramp(.519, .41, y)*ramp(.014, .109, z)
        wing = rig.joint('wingR', body, (.294, .343, .096), sleeve)
        mask = ramp(.227, .282, x)*ramp(.369, .439, y-.113*x)*ramp(.612, .559, y-.113*x)
        mask *= ramp(.088, .173, z)
        rig.joint('letter', wing, (.353, .431, .183), mask)
        eyes = [(-.132, .533, .23, -.2), (.136, .562, .206, .347)]
        feather = (.169, .774, .134)
        plume = ramp(.109, .202, x)*ramp(.706, .81, y)*ramp(-.026, .071, z)
        pouch = (-.255, .232, .186)
        bag = ramp(.097, .204, -x)*ramp(.007, .115, y)*ramp(.275, .213, y)*ramp(.112, .21, z)
    rig.joint('bag', body, pouch, bag)
    rig.joint('feather', head, feather, plume)
    # A tiny movement over the eyelids softens the blink. The moving arc
    # itself is painted in bind space, leaving the gold wire frame rigid.
    for side, (cx, cy, cz, slope) in zip('LR', eyes):
        u, v, h = x-cx, y-cy, z-cz
        d = (u/.073)**2 + (v/.061)**2 + ((h+slope*u)/.021)**2
        rig.joint('lid'+side, head, (cx, cy, cz), ramp(1.66, .435, d))
    rig.write(key)


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--source', type=Path)
    parser.add_argument('models', nargs='*')
    args = parser.parse_args()
    for model in (args.models or ALIGN):
        name = model.lower()
        if name not in ALIGN:
            parser.error('Unknown model '+name)
        if args.source:
            align(args.source, name)
        skin(name)
