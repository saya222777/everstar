"""Unweld the contact points on the two posed GLBs before skinning.

TRIPO joined the palm, teacup and stopper directly to the head. Work on
the bind mesh once. Reuse its original atlas, vertex format and draw call.
"""
import numpy as np
from creature_asset import _asset


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def contacts(p, tea):
    x, y, z = p.T

    def inside(center, radii):
        return np.sum(((p-center)/radii)**2, axis=1) < 1

    if tea:
        palm = inside([-.14, .254, .064], [.067, .049, .068])
        rim = inside([.234, .228, .061], [.065, .032, .067])
        bowl = (x > .184) & (y > .096) & (y < .217) & (z > -.045)
        dent = inside([.172, .247, .057], [.032, .0224, .032])
        dent |= inside([.169, .255, .098], [.018, .015, .021])
        return palm | rim | bowl | dent
    cork = inside([-.003, .274, .19], [.044, .034, .043])
    bridge = (abs(x) < .037) & (y > .203) & (y < .246) & (z > .13) & (z < .165)
    return cork | bridge | ((abs(x) < .042) & (y > .231) & (y < .275) & (z > .162))


def edges(triangles):
    # Weld coincident UV seam copies just for finding the oriented rims.
    pairs = np.vstack([triangles[:, [i, (i+1) % 3]] for i in range(3)])
    _, first, counts = np.unique(np.sort(pairs, axis=1), axis=0,
                                 return_index=True, return_counts=True)
    return pairs[first[counts % 2 == 1]]


def boundaries(p, f):
    _, index, remap = np.unique(p.round(6), axis=0, return_index=True, return_inverse=True)
    rims = edges(remap[f])
    nxt = {b: a for a, b in rims}
    assert len(nxt) == len(rims) and nxt.keys() == set(nxt.values())
    while nxt:
        v = next(iter(nxt))
        ids = []
        while v in nxt:
            ids.append(v)
            v = nxt.pop(v)
        assert ids[0] == v
        yield p[index[ids]].astype(float), index[ids]


# Short paths across matching gradients in the 1K GLB atlas. Isolated UVs
# keep the newly exposed cheeks free of baked-in shadows from the old pose.
PALETTE = {
    'apricot': ((354, 241), (331, 243)),
    'gold': ((470, 20), (417, 70)),
    'rim': ((210, 749), (209, 759)),
    'chin': ((34, 643), (77, 643)),
    'glass': ((956, 643), (968, 653)),
    'cork': ((969, 157), (964, 153)),
}

# Baked edge tones in boundary order. The green channel follows the warm
# skin ramps almost linearly. Preserve that value across each UV island.
EDGE_TONES = {
    'left': [185,176,172,173,171,174,173,167,156,154,153,154,158,170,175,186,193,198,199,206,198,193],
    'right': [181,166,164,164,153,156,154,167,170,172,171,178,178,192,194,184],
    'chin': [220,210,194,163,173,151,153,151,152,150,177,189,205,217,223,226,224],
    'waveHand': [181,187,189,193,188,195,193,199,183,173,160,156,150,151,152,156,168],
    'gift': [146,178,168,188,199,209,217,222,209,197,183,173,170,177,178,183,181,181,182,175,167,173]
}


def skin_tone(key):
    return np.clip((np.asarray(EDGE_TONES[key])-151)/71, 0, 1)


class Surface:
    """Add rings in boundary order, with separate UVs and shared normals."""
    def __init__(self, p, f, n, uv):
        self.xyz, self.faces = list(p), list(f)
        self.normals, self.uv = list(n), list(uv)
        self.role = ['']*len(p)
        self.last = None
        self.joins = []

    def ring(self, points, normals, paint, light, part):
        lo, hi = np.array(PALETTE[paint])
        blend = np.broadcast_to(light, (len(points),))[:, None]
        uv = (lo + .5 + (hi-lo)*blend)/1024
        start = len(self.xyz)
        self.xyz.extend(points)
        self.normals.extend(normals)
        self.uv.extend(uv)
        self.role.extend([part]*len(points))
        ids = np.arange(start, start+len(points))
        if self.last is not None:
            a, b = self.last, ids
            count = max(len(a), len(b))
            assert len(a) in (count, 1) and len(b) in (count, 1)
            for j in range(count):
                l, r = a[j % len(a)], b[j % len(b)]
                if len(a) > 1:
                    self.faces.append([l, a[(j+1) % count], r])
                if len(b) > 1:
                    self.faces.append([r, a[(j+1) % len(a)], b[(j+1) % count]])
        self.last = None if len(ids) == 1 and self.last is not None else ids

    def arrays(self, jpeg):
        used, ids = np.unique(self.faces, return_inverse=True)
        p, n, uv = (np.asarray(v)[used] for v in (self.xyz, self.normals, self.uv))
        faces = ids.reshape(-1, 3).astype('<u2')
        # Ease the irregular cut loops into the round profiles. Move all UV
        # copies of a position in lockstep, keeping the original skin closed.
        weld, inverse = np.unique(np.rint(p*32767), axis=0, return_inverse=True)
        targets = np.isin(used, self.joins)
        seam = np.isin(inverse, inverse[targets])
        patch = seam[faces].any(axis=1)
        around = inverse[faces[patch]]
        src = around.ravel()
        for _ in range(7):
            avg = np.zeros((len(weld),3))
            np.add.at(avg, src, np.repeat(p[faces[patch]].mean(axis=1),3,axis=0))
            cnt = np.bincount(src,minlength=len(weld))[inverse[seam],None]
            p[seam] += .69*(avg[inverse[seam]]/cnt-p[seam])
        a, b, c = p[faces[patch]].transpose(1,0,2)
        smoothed = np.zeros((len(weld),3))
        np.add.at(smoothed, src, np.repeat(np.cross(b-a,c-a),3,axis=0))
        n[seam] = unit(smoothed[inverse[seam]])
        assert len(p) < 65536 and np.isfinite(p).all()
        # Check topology after quantisation too. No open holes at the cuts.
        weld = np.unique(np.rint(p*32767), axis=0, return_inverse=True)[1]
        assert not len(edges(weld[faces])), 'Open seam on the quantised mesh'
        roles = np.array(self.role)[used]
        repaired = faces[np.all(roles[faces] == roles[faces[:, :1]], axis=1) & (roles[faces[:, 0]] != '')]
        a,b,c = p[repaired].transpose(1,0,2)
        assert np.all(np.sum(np.cross(b-a,c-a)*n[repaired].mean(1),axis=1)>0), 'Reversed patch'
        return (p, faces, n, uv, jpeg), roles


def cheek(surface, border, normals, tea):
    # Interpolate a convex patch in the tangent plane of each hole. Fit both
    # position and slope at the edge to preserve the original round silhouette.
    origin = border.mean(0)
    offset = border-origin
    axis = unit(np.cross(offset, np.roll(offset, -1, axis=0)).sum(0))
    u = unit(np.cross(axis, [0, 1, 0]))
    v = np.cross(axis, u)
    x, y = offset @ u, offset @ v
    ones, zeros = np.ones_like(x), np.zeros_like(x)
    A = np.stack([ones, x, y, x*x, x*y, y*y], axis=1)
    dx = np.stack([zeros, ones, zeros, 2*x, y, zeros], axis=1)
    dy = np.stack([zeros, zeros, ones, zeros, x, 2*y], axis=1)
    slope = -normals/np.clip(normals @ axis, .52, 1)[:, None]
    system = np.vstack([A, .017*dx, .017*dy])
    rhs = np.r_[offset @ axis, .017*(slope @ u), .017*(slope @ v)]
    poly = np.linalg.lstsq(system, rhs, rcond=None)[0]
    tone = skin_tone(('left' if origin[0] < 0 else 'right') if tea else 'chin')
    for r in [1, .77, .52, .27, 0]:
        xx, yy = x*r, y*r
        a, b, c, d, e, h = poly
        depth = a+b*xx+c*yy+d*xx**2+e*xx*yy+h*yy**2
        depth += r**3 * (offset @ axis-A @ poly)
        xyz = origin+np.outer(xx, u)+np.outer(yy, v)+np.outer(depth, axis)
        ns = unit(axis-np.outer(b+2*d*xx+e*yy, u)-np.outer(c+e*xx+2*h*yy, v))
        ns = unit(ns*(1-r**3)+normals*r**3)
        if not r:
            xyz, ns = xyz[:1], ns[:1]
        light = ((xyz[:, 1]-.222)*7.5+.73*xyz[:, 2] if tea else (xyz[:, 1]-.231)*11.8)
        light = light*(1-r**2)+tone[:len(xyz)]*r**2
        if not tea:
            light = np.interp(light*74+151, [149,169,180,189,201,211,218,226],
                              [0,6,12,20,26,30,36,42])/43
        surface.ring(xyz, ns, 'apricot' if tea else 'chin', np.clip(light, 0, 1), 'head')


def sweep(surface, rings, part, border=None, normals=None):
    # Each row is centre, tangent, radius, swatch and shade. Match winding
    # and ring phase to the existing shoulder / glass neck before lofting.
    count = len(border) if border is not None else 28
    t = np.arange(count)*2*np.pi/count
    first = unit(np.array(rings[0][1], float))
    u = unit(np.cross(first, [0., 0., 1.]))
    if border is not None:
        rel = border-border.mean(0)
        angles = np.arctan2(rel @ np.cross(first, u), rel @ u)
        t += np.angle(np.exp(1j*(angles-t)).mean())
    sections = []
    for center, tangent, radius, paint, light in rings:
        axis = unit(np.asarray(tangent, float))
        u = unit(u-(u @ axis)*axis)
        radial = np.outer(np.cos(t), u)+np.outer(np.sin(t), np.cross(axis, u))
        sections.append(center+radial*radius)
    for i, (points, (_, tangent, radius, paint, light)) in enumerate(zip(sections, rings)):
        if radius == 0:
            ns = unit(np.array(tangent, float))[None, :]*(-1 if i == 0 else 1)
            points = points[:1]
        else:
            past = sections[i-1] if i else border
            ns = unit(np.cross(np.roll(points, -1, 0)-np.roll(points, 1, 0), sections[i+1]-past))
        if border is not None and i == 0:
            surface.ring(border, normals, paint, skin_tone(part) if paint=='apricot' else light, part)
            surface.joins.extend(surface.last)
        if i and paint != rings[i-1][3]:
            # A pigment change is also a UV seam. Never interpolate across
            # unrelated parts of the atlas at a lip or the cork.
            surface.last = None
            surface.ring(sections[i-1], prev, paint, light, part)
        surface.ring(points, ns, paint, light, part)
        if border is not None and i == 0 and paint == 'glass':
            surface.joins.extend(surface.last)
        prev = ns


def palm(surface, edge, n, wave):
    if wave:
        # The mitten now sweeps in front of the cheek instead of through it.
        shape = [
            ((-.135,.212,.076), (-.55,.65,.59), .041, 'apricot', 0.587),
            ((-.150,.224,.100), (-.55,.69,.49), .042, 'apricot', 0.663),
            ((-.167,.246,.113), (-.56,.77,.31), .041, 'apricot', 0.72),
            ((-.176,.261,.119), (-.55,.78,.27), .036, 'apricot', 0.791),
            ((-.182,.271,.123), (-.55,.78,.27), .028, 'apricot', 0.857),
            ((-.187,.278,.126), (-.55,.78,.27), .016, 'apricot', 0.913),
            ((-.189,.281,.127), (-.55,.78,.27), 0, 'apricot', 0.949)]
    else:
        shape = [
            ((.194,.158,.060), (.84,.13,.55), .039, 'apricot', 0.561),
            ((.209,.157,.073), (.81,.16,.55), .037, 'apricot', 0.623),
            ((.221,.159,.081), (.81,.16,.55), .029, 'apricot', 0.674),
            ((.229,.161,.087), (.81,.16,.55), .017, 'apricot', 0.76),
            ((.232,.162,.089), (.81,.16,.55), 0, 'apricot', 0.806)]
    sweep(surface, shape, 'waveHand' if wave else 'gift', edge, n)


def vessel(surface, tea, edge=None, normals=None):
    if tea:
        x, z = .247, .116
        # Foot, curved bowl, rolled lip, then the tea inside it.
        profile = [
            (.160,0,'gold',.22), (.160,.025,'gold',.26), (.163,.029,'gold',.47),
            (.169,.028,'gold',.57), (.174,.034,'gold',.52), (.181,.043,'gold',.66),
            (.193,.050,'gold',.74), (.207,.053,'gold',.83), (.223,.054,'gold',.94),
            (.227,.055,'rim',.14), (.230,.052,'rim',.91), (.230,.049,'rim',.86),
            (.227,.047,'rim',.41), (.219,.046,'rim',.04), (.218,.044,'gold',.26),
            (.218,.041,'gold',.18), (.218,0,'gold',.43)]
    else:
        x, z = -.003, .202
        # Continue the original star bottle into the neck, lip and stopper.
        profile = [
            (.233,.029,'glass',.29), (.240,.024,'glass',.54), (.246,.025,'glass',.41),
            (.248,.034,'glass',.27), (.252,.037,'glass',.64), (.259,.036,'glass',.89),
            (.262,.031,'glass',.94), (.262,.024,'glass',.61), (.262,.023,'cork',.08),
            (.266,.024,'cork',.32), (.281,.027,'cork',.60), (.285,.026,'cork',.85),
            (.287,.023,'cork',.97), (.287,0,'cork',.94)]
    sweep(surface, [((x,y,z), (0,1,0), r, pigment, tone)
                    for y,r,pigment,tone in profile], 'gift', edge, normals)


def separate(name):
    p, f, n, uv, jpg = _asset(name)
    tea = name == 'agui'
    keep = ~contacts(p, tea)[f].any(axis=1)
    surface = Surface(p, f[keep], n, uv)
    rims = list(boundaries(p, f[keep]))
    assert len(rims) == (4 if tea else 2)
    for edge, ids in rims:
        x, y, _ = edge.mean(0)
        if y > .237:
            cheek(surface, edge, n[ids], tea)
        elif tea:
            palm(surface, edge, n[ids], x < 0)
        else:
            vessel(surface, False, edge, n[ids])
    if tea:
        vessel(surface, True)
    return surface.arrays(jpg)
