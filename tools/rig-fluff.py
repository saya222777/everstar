"""Skin Mian and Yue, facing +Z with paws on Y=0. python tools/rig-fluff.py"""
import sys

import numpy as np
from creature_asset import _asset, load, pack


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

    def write(self, name, mesh=None):
        fields = np.column_stack(self.fields)
        assert np.allclose(fields.sum(axis=1), 1)
        ids = np.argsort(-fields, axis=1, kind='stable')[:, :4]
        weights = np.take_along_axis(fields, ids, axis=1)
        for i, peak in enumerate(fields.max(axis=0)):
            assert peak > .28, (self.bones[i][0], peak)
        pack(name, self.bones, ids, weights/weights.sum(axis=1, keepdims=True), mesh=mesh)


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


def normals(p, f):
    """Area-weighted normals shared across UV seams."""
    q, inverse = np.unique(p, axis=0, return_inverse=True)
    ix = inverse.ravel()
    a, b, c = q[ix[f]].transpose(1, 0, 2)
    n = np.zeros_like(q)
    face = np.cross(b-a, c-a)
    for corner in f.T:
        np.add.at(n, ix[corner], face)
    return (n/np.linalg.norm(n, axis=1, keepdims=True).clip(1.e-12))[ix]


def yue_paws(mesh):
    """Detach the feet inside the original atlas and one skinned draw.

    Save the two toe patches including their UVs. Fair the old footprint
    into a rounded, closed belly. Sweep a separate rounded heel back from
    each new paw to the hip. Weld only for topology, never across texture
    islands in the final mesh.
    """
    p, f, n, uv, jpeg = mesh
    q, inverse = np.unique(p.astype(float), axis=0, return_inverse=True)
    ix = inverse.ravel()
    faces = ix[f]
    a, b = np.vstack([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]).T
    x, y, z = q.T
    u = abs(x+.024)
    # Relax from the rounded sole to the existing belly. The surface below
    # the ribbon and on the outer haunches remains original.
    amount = smooth(.038, .12, z-.42*y+.13*u)
    amount *= smooth(.173, .107, y)
    center = np.array([-.024, .143, .005])
    radii = np.array([.247, .14, .182])
    body = q.copy()
    den = np.bincount(a, minlength=len(q)).clip(1)
    for _ in range(135):
        avg = np.stack([np.bincount(a, weights=row[b], minlength=len(q))/den
                        for row in body.T], axis=1)
        delta = avg-center
        rounded = center+delta/np.linalg.norm(delta/radii, axis=1, keepdims=True).clip(.1)
        body += amount[:, None]*(.46*(avg-body)+.23*(rounded-avg))
    body = body[ix]
    normal = normals(body, f)
    blend = smooth(0, .003, np.linalg.norm(body-p, axis=1))[:, None]
    normal = n+(normal-n)*blend
    normal /= np.linalg.norm(normal, axis=1, keepdims=True).clip(1.e-12)
    result = [[body], [f], [normal], [uv]]
    part = [np.zeros(len(body))]
    for s, cx in [(-1, -.136), (1, .102)]:
        across = s*(x+.024)
        # A sloping cut follows the crease just behind the three toes.
        keep = (z-.36*y+.185*(across-.113))[faces].mean(1) > .146
        keep &= across[faces].mean(1) > .035
        tip, ids = np.unique(f[keep], return_inverse=True)
        tris = ids.reshape(-1, 3)
        ids = ix[tip]
        edges = ids[np.vstack([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])]
        _, first, count = np.unique(np.sort(edges, axis=1), axis=0,
                                     return_index=True, return_counts=True)
        links = dict(edges[first[count == 1]])
        ring = [next(iter(links))]
        while len(ring) < len(links):
            ring.append(links[ring[-1]])
        assert links[ring[-1]] == ring[0] and len(set(ring)) == len(links)
        # A continuous rounded edge removes the sawtooth of the triangulation.
        rim = q[ring]
        cy = .058 if s < 0 else .052
        rad = np.unwrap(np.arctan2((rim[:, 1]-cy)/cy, (rim[:, 0]-cx)/.078))
        delta = np.diff(np.r_[rad, rad[0]+np.pi*2]).clip(.068, .47)
        angle = np.r_[0., np.cumsum(delta[:-1])]*2*np.pi/delta.sum()
        angle += (rad-angle).mean()
        ca, sa = np.cos(angle), np.sin(angle)
        toe = p[tip].astype(float)
        shape = np.column_stack([cx+.078*ca, cy*(1+sa), .16+.017*sa-.012*s*ca])
        for key, pt in zip(ring, shape):
            toe[ids == key] = pt
        # Reuse a small patch of the original cream fur for the new heel.
        color = uv[tip[np.argmin(np.linalg.norm(toe-[cx, cy, .226], axis=1))]]
        # Duplicate the rim for the new UV island. Interpolating from the
        # toe atlas to the heel across a single triangle samples other parts.
        loops = [toe, shape]
        index = [tris]
        prev = len(toe)+np.arange(len(ring))
        for depth, y0, width, h in [
                (.137, cy+.002, .074, cy+.002),
                (.113, .063, .064, .059), (.09, .069, .061, .058),
                (.062, .084, .063, .061), (.037, .093, .061, .061),
                (.016, .096, .047, .046), (.003, .096, .027, .027)]:
            start = sum(len(r) for r in loops)
            blend = smooth(.066, .16, depth)
            loops.append(np.column_stack([cx+width*ca, y0+h*sa,
                                          depth+blend*(.017*sa-.012*s*ca)]))
            row = start+np.arange(len(ring))
            index.extend([np.c_[np.roll(prev, -1), prev, row],
                          np.c_[np.roll(prev, -1), row, np.roll(row, -1)]])
            prev = row
        center_index = prev[-1]+1
        index.append(np.c_[np.roll(prev, -1), prev, np.full(len(prev), center_index)])
        loops.append([[cx, .096, -.003]])
        foot = np.vstack(loops)
        foot_faces = np.vstack(index)
        # Check closure after the same 16-bit rounding as the runtime asset.
        _, weld = np.unique(np.rint(foot*32767), axis=0, return_inverse=True)
        ff = weld.ravel()[foot_faces]
        topology = np.vstack([ff[:, [0, 1]], ff[:, [1, 2]], ff[:, [2, 0]]])
        _, degree = np.unique(np.sort(topology, axis=1), axis=0, return_counts=True)
        assert np.all(degree == 2) and not np.any(topology[:, 0] == topology[:, 1])
        foot_normal = normals(foot, foot_faces)
        foot_uv = np.vstack([uv[tip], np.tile(color, (len(foot)-len(tip), 1))])
        result[0].append(foot)
        result[1].append(foot_faces+sum(map(len, part)))
        result[2].append(foot_normal)
        result[3].append(foot_uv)
        part.append(np.full(len(foot), s))
    data = [np.vstack(a) for a in result]
    data[1] = data[1].astype('<u2')
    return (*data, jpeg), np.concatenate(part)


def yue(pos, parts):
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
        # Only the closed heel and its toe patch belong to these joints.
        hip = skin.bind('Hip.'+side, skin.root, (foot, .097, .057),
                        (parts == s).astype(float))
        skin.split('Foot.'+side, hip, (foot, .073, .127), smooth(.068, .158, z))
    # Both paws lift together just below the cheeks.
    skin.bind('Hug', chest, (-.032, .273, .097),
              smooth(.085, .185, z)*smooth(.169, .263, y)*smooth(.404, .333, y))
    return skin


if __name__ == '__main__':
    rigs = {'mian': mian, 'yue': yue}
    for name in sys.argv[1:] or rigs:
        if name == 'yue':
            mesh, parts = yue_paws(_asset(name))
            yue(mesh[0], parts).write(name, mesh)
        else:
            rigs[name](load(name)[0]).write(name)
