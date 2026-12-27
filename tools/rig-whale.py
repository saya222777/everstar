"""Skin 汐白 in the rest pose of art/creatures/Whale.glb (+X forward, +Y up)."""
import numpy as np
from creature_asset import load, pack


def ramp(a, b, x):
    u = np.clip((x-a)/(b-a), 0, 1)
    return u*u*(3-2*u)


def skin(pos):
    # Analytic envelopes depend only on position, so duplicated vertices on
    # different UV islands have identical weights even at the flipper roots.
    x, y, z = pos.astype(float).T
    width = np.abs(z)
    bones, fields = [], []

    def joint(name, parent, pivot, envelope):
        # A new joint takes only its region of the previous distribution.
        a = np.clip(envelope, 0, 1)
        for weight in fields:
            weight *= 1-a
        fields.append(a)
        bones.append([name, parent, *pivot])
        return len(bones)-1

    thorax = joint('Saddle', -1, (.234,.28215,0), np.ones(len(x)))
    # Each caudal joint inherits its predecessor. Widths grow towards the
    # chest; the coincident ends of the flukes follow the peduncle together.
    previous = thorax
    for i, (cx, cy, blend) in enumerate([
            (.100,.148,.064), (-.026,.156,.069), (-.150,.178,.066),
            (-.250,.207,.056), (-.325,.235,.043), (-.395,.280,.034),
            (-.433,.341,.026)]):
        previous = joint('Spine.'+str(i), previous, (cx,cy,0),
                         ramp(cx+blend,cx-blend,x))
    wrist = previous
    # Breathing moves only the throat grooves; no displacement under the seat.
    joint('Throat', thorax, (.211,.158,0),
          ramp(.146,.051,y)*ramp(-.022,.134,x)*ramp(.507,.346,x)*ramp(.155,.092,width))
    for side, sign in [('L',-1), ('R',1)]:
        outward = sign*z
        eye = np.hypot((x-.308)/.0165,(y-.179)/.0115)
        joint('Lid.'+side, thorax, (.308,.179,sign*.097),
              ramp(1.93,.92,eye)*ramp(.058,.08,outward))

        # These two fins are swept back at different angles. Follow the
        # centreline rather than cutting the last third straight across Z.
        base = ramp(.110,.158,outward)*ramp(-.302,-.238,x)*ramp(.231,.180,x)
        along = outward + .46*(.125-x)
        left = sign < 0
        shoulder = joint('Shoulder.'+side, thorax, (.125,.166,sign*.12), base)
        elbow = joint('Elbow.'+side, shoulder,
                      (.081,.178 if left else .147,sign*.231),
                      base*ramp(.176,.322,along))
        joint('Paddle.'+side, elbow,
              (.004,.267 if left else .124,sign*.34),
              base*ramp(.300,.492,along))

        fork = ramp(-.388,-.430,x)*ramp(.014,.086,outward)
        lobe = joint('Fluke.'+side, wrist,
                     (-.445 if left else -.46,.359,sign*.052),fork)
        joint('Notch.'+side, lobe,
              (-.437 if left else -.475,.38,sign*.15),
              fork*ramp(.093,.215,outward))

    # Normalize the strongest four fields for glTF-compatible skinning.
    all_weights = np.column_stack(fields)
    ids = np.argsort(-all_weights, axis=1, kind='stable')[:,:4]
    weights = np.take_along_axis(all_weights, ids, axis=1)
    weights /= weights.sum(axis=1,keepdims=True)
    pad = (x>.165)&(x<.303)&(y>.251)&(width<.052)
    assert np.all(ids[pad,0]==thorax) and np.all(weights[pad,0]==1)
    assert np.all(all_weights.max(axis=0)>.8)
    return bones, ids, weights


if __name__ == '__main__':
    vertices, _ = load('whale')
    pack('whale', *skin(vertices))
