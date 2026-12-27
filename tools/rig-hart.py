"""Bind the academy's textured TRIPO stag. Run python tools/rig-hart.py (NumPy)."""
import numpy as np
from creature_asset import load, pack

# +Y up, shoulders toward +X, head turned toward +Z. All landmarks are in
# the model's rest space. UV duplicates receive identical weights.
pos, tri = load('hart')
x, y, z = pos.T
bones, columns = [], []


def smooth(a, b, value):
    t = np.clip((value-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def bone(name, parent, origin, weight):
    # Layer a more specific selection over the existing skin. This keeps
    # the anatomy and face on a single mesh including the jewellery.
    n = len(columns)
    for w in columns:
        w *= 1-weight
    columns.append(np.array(weight, dtype=np.float64))
    bones.append([name, parent, *origin])
    return n


root = bone('Root', -1, (0, 0, 0), np.ones(len(pos)))
chest = bone('Chest', root, (-.035, .427, -.013),
             smooth(-.246, -.063, x)*smooth(.271, .425, y))
# A small amount of weight shift in the four upper limbs. The pivots lie at
# the knees and hocks so the lower legs and the four split hooves stay put.
for label, origin, sign, back in [
        ('Fore.L', (-.004,.222,.049), 1, False),
        ('Fore.R', (.071,.222,-.041), -1, False),
        ('Hind.L', (-.358,.234,-.056), 1, True),
        ('Hind.R', (-.257,.234,-.188), -1, True)]:
    side = (z+.119 if back else z-.003)*sign
    limb = smooth(-.012, .029, side)*smooth(-.08,.063,(-1 if back else 1)*(x+.118))
    bone(label, root, origin, limb*smooth(.191,.261,y)*(1-smooth(.304,.451,y)))

# The tuft falls beside the rump, with a second joint for follow-through.
tail_mask = (1-smooth(-.368,-.323,x))*smooth(.328,.344,y)*(1-smooth(.446,.519,y))
tail = bone('Tail', root, (-.319,.486,-.144), tail_mask)
bone('Tuft', tail, (-.367,.419,-.149), tail_mask*(1-smooth(.369,.45,y)))

# Three links distribute the bow through the shoulder girdle, neck and poll.
# Blend on sloping planes to leave the underside of the jaw intact.
base = bone('Withers', root, (.035,.48,.014),
            smooth(-.124,.017,x)*smooth(.444,.574,y+.18*(x-.035)))
neck = bone('Neck', base, (.078,.595,.048), smooth(.531,.655,y+.21*(z-.056)))
head = bone('Head', neck, (.082,.687,.093), smooth(.619,.711,y+.51*(z-.078)))
bone('Jaw', head, (.072,.682,.145), smooth(.136,.179,z)*(1-smooth(.652,.666,y)))
# Only animate the hanging gem, not the collar. It lies flat on the breast.
dist = ((x-.119)/.018)**2+((z-.076)/.018)**2
bone('Pendant', chest, (.119,.465,.073),
     (1-smooth(.46,1.9,dist))*smooth(.424,.436,y)*(1-smooth(.452,.475,y)))

for side, sign, ear, eye, hook in [
        ('L', -1, (.034,.743,.104), (.038,.723,.146), (-.227,.843,.096)),
        ('R', 1, (.125,.743,.106), (.112,.723,.155), (.347,.842,.091))]:
    lateral = (x-.080)*sign
    # Follow the diagonal gap between the ear tips and the antlers.
    below = 1-smooth(.754,.770,y-.41*lateral)
    ear_mask = smooth(.040,.064,lateral)*(1-smooth(.132,.15,lateral))*below*smooth(.707,.734,y)
    bone('Ear.'+side, head, ear, ear_mask)
    radius = np.sum(((pos-eye)/[.0135,.0098,.013])**2, axis=1)
    bone('Eye.'+side, head, eye, 1-smooth(1.05,3.2,radius))
    # The chains are welded to the tines. A short transition keeps the
    # end links round even with the antlers pitched forward.
    chain = 1-smooth(.010,.017,np.abs(x-hook[0]))
    bone('Drop.'+side,head,hook,chain*smooth(.726,.745,y)*(1-smooth(.832,.843,y)))

weights = np.stack(columns, axis=1)
ids = np.argsort(-weights, axis=1, kind='stable')[:,:4]
skin = np.take_along_axis(weights, ids, axis=1)
skin /= skin.sum(axis=1, keepdims=True)
assert np.all(skin[y < .17,0] == 1)
assert np.all(np.bincount(ids[:,0], minlength=len(bones)) > 0)
pack('hart', bones, ids, skin)
