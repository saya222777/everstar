"""Skin Mian and Yue, facing +Z with paws on Y=0. python tools/rig-fluff.py"""
import sys

import numpy as np
from creature_asset import load, pack


def smooth(a, b, value):
    t = np.clip((value-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


class Skin:
    def __init__(self, pos):
        self.pos = pos.astype(float)
        self.bones, self.fields = [], []
        self.root = self.bind('Root', -1, (0, 0, 0), np.ones(len(pos)))

    def bind(self, key, parent, pivot, weight):
        for w in self.fields:
            w *= 1-weight
        self.bones.append([key, parent, *pivot])
        self.fields.append(weight)
        return len(self.bones)-1

    def split(self, key, base, pivot, fraction, parent=None):
        # Subdivide an envelope without pulling in the adjacent cheek, ear
        # or mantle. Leave vertices duplicated at UV seams in identical poses.
        field = self.fields[base]*fraction
        self.fields[base] -= field
        self.fields.append(field)
        self.bones.append([key, base if parent is None else parent, *pivot])
        return len(self.bones)-1

    def eye(self, side, head, center, width, height, depth, slope):
        # Compress both halves around the painted centre, then bow only
        # the middle of the lid. Tangent depth follows the cheek's curve.
        u, v, w = (self.pos-center).T
        d = (u/width)**2 + (v/height)**2 + ((w+slope*u)/depth)**2
        eye = self.bind('Eye.'+side, head, center, smooth(2.37, .83, d))
        self.split('Lid.'+side, eye, center, np.clip(1-(u/width)**2, 0, 1), head)

    def write(self, name):
        fields = np.column_stack(self.fields)
        assert np.allclose(fields.sum(axis=1), 1)
        ids = np.argsort(-fields, axis=1, kind='stable')[:, :4]
        weights = np.take_along_axis(fields, ids, axis=1)
        for i, peak in enumerate(fields.max(axis=0)):
            assert peak > .28, (self.bones[i][0], peak)
        pack(name, self.bones, ids, weights/weights.sum(axis=1, keepdims=True))


def mian(pos):
    skin = Skin(pos)
    x, y, z = skin.pos.T
    chest = skin.bind('Chest', skin.root, (0, .173, .012), smooth(.065, .227, y))
    head = skin.bind('Head', chest, (-.012, .393, .161),
                     smooth(.273, .464, y)*smooth(-.072, .14, z))
    for side, s, ear, eye, slope, wz, fz, hz in [
        ('L', -1, (-.224, .636, .123), (-.166, .497, .323), -.487, .158, .162, -.132),
        ('R', 1, (.189, .65, .103), (.13, .521, .343), .237, .099, .19, -.176)
    ]:
        out = s*x
        skin.bind('Ear.'+side, head, ear,
                  smooth(.565, .734, y)*smooth(.06, .183, out)*smooth(-.043, .055, z))
        skin.eye(side, head, eye, .076, .043, .043, slope)
        wing = skin.bind('Wing.'+side, chest, (s*.353, .426, wz),
                         smooth(.307, .415, out)*smooth(.276, .383, y)*smooth(wz-.238, wz-.095, z))
        skin.split('Fan.'+side, wing, (s*.412, .469, wz-.037),
                   smooth(.372, .504, out+.43*(y-.452)))
        # Paws stay put during respiration, then stretch out to take off.
        paw = smooth(.178, .065, y)*smooth(.073, .154, out)
        skin.bind('Front.'+side, skin.root, (s*.177, .115, fz), paw*smooth(.027, .127, z))
        skin.bind('Hind.'+side, skin.root, (s*.21, .113, hz), paw*smooth(-.025, -.132, z))

    # Lower curve emerges behind the left ear, ending in a forward hook.
    back = smooth(-.025, -.12, z)*smooth(.053, -.214, x)
    tail = skin.bind('Tail', chest, (-.257, .505, -.256),
                     smooth(.443, .668, y)*np.maximum(back, smooth(.76, .864, y)*smooth(.045, -.003, z)))
    curl = skin.split('Curl', tail, (-.297, .698, -.233), smooth(.601, .802, y))
    skin.split('Tip', curl, (-.219, .864, -.193), smooth(-.319, -.134, x))
    return skin


def yue(pos):
    skin = Skin(pos)
    x, y, z = skin.pos.T
    chest = skin.bind('Chest', skin.root, (0, .151, 0), smooth(.061, .237, y))
    head = skin.bind('Head', chest, (-.029, .399, .032), smooth(.326, .455, y))
    skin.bind('Tail', chest, (-.023, .104, -.157),
              smooth(-.129, -.205, z)*smooth(.207, .132, y)*smooth(.127, .048, np.abs(x+.023)))
    for side, s, ear_pos, eye, slope, wx, wz, foot in [
        ('L', -1, (-.149, .659, -.024), (-.143, .544, .165), -.296, -.212, -.123, -.136),
        ('R', 1, (.041, .671, -.024), (.071, .571, .146), .424, .196, -.081, .099)
    ]:
        out = s*x
        ear = skin.bind('Ear.'+side, head, ear_pos,
                        smooth(.622, .738, y)*smooth(-.025, .034, s*(x+.051)))
        # One ear extends vertically. The other arches towards the viewer.
        if s < 0:
            skin.split('Flop.L', ear, (-.16, .804, -.017), smooth(.729, .881, y))
        else:
            skin.split('Flop.R', ear, (.087, .804, .074), smooth(-.012, .132, z))
        skin.eye(side, head, eye, .05, .044, .038, slope)
        fan = smooth(.162, .239, out)*smooth(.17, .262, y)*smooth(.448, .396, y)
        wing = skin.bind('Wing.'+side, chest, (wx, .291, wz),
                         fan*smooth(wz+.097, wz+.029, z))
        skin.split('Fan.'+side, wing, (wx+s*.035, .339, wz),
                   smooth(.223, .318, out+.48*(y-.32)))
        # The sitting pose has a single continuous surface from tummy to
        # toes. Spread the hip sway into the haunch, then bend the foot
        # separately at the ankle, keeping both sides of UV seams together.
        across = s*(x+.024)
        hip = skin.bind('Hip.'+side, skin.root, (foot, .145, .067),
                        smooth(.189, .081, y)*smooth(.003, .078, across)
                        *smooth(.277, .165, across)*smooth(-.171, .145, z))
        skin.split('Foot.'+side, hip, (foot, .073, .121),
                   smooth(.151, .066, y)*smooth(.035, .16, z))
    # Both paws lift together just below the cheeks.
    skin.bind('Hug', chest, (-.032, .273, .097),
              smooth(.085, .185, z)*smooth(.169, .263, y)*smooth(.404, .333, y))
    return skin


if __name__ == '__main__':
    rigs = {'mian': mian, 'yue': yue}
    for name in sys.argv[1:] or rigs:
        rigs[name](load(name)[0]).write(name)
