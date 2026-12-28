"""Prepare the classroom's two TRIPO shells and pack their skeletons.

Use 'python tools/rig-elixir.py --source <dir with reduced GLBs>' to bake the
orientation and scale once. Calling with no arguments repacks the aligned
bind meshes in art/creatures. All output is derived from geometry, including
a local depth grid for the independent eyes, nose and mouth.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import struct

import numpy as np
from creature_asset import ROOT, load, pack


def smooth(a, b, x):
    f = np.clip((x-a)/(b-a), 0, 1)
    return f*f*(3-2*f)


def rotation(yaw, pitch=0, roll=0):
    y, p, r = np.radians([yaw, pitch, roll])
    cy, sy, cp, sp, cr, sr = np.cos(y), np.sin(y), np.cos(p), np.sin(p), np.cos(r), np.sin(r)
    return (np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]]) @
            np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]) @
            np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]))


def orient(source, name):
    data = (source/(name.title()+'.glb')).read_bytes()
    n, = struct.unpack_from('<I', data, 12)
    doc = json.loads(data[20:20+n])
    buf = bytearray(data[28+n:])
    attrs = doc['meshes'][0]['primitives'][0]['attributes']

    def get(key):
        a = doc['accessors'][attrs[key]]
        v = doc['bufferViews'][a['bufferView']]
        assert a['componentType'] == 5126 and a['type'] == 'VEC3'
        return np.ndarray((a['count'],3), '<f4', buf,
                          v.get('byteOffset',0)+a.get('byteOffset',0),
                          (v.get('byteStride',12),4))

    position, normal = get('POSITION'), get('NORMAL')
    if name == 'sugarcat':
        rot = rotation(-125)
        posed = (position.astype(float)-(-.0025,.001,-.063))@rot.T
        raw = normal.astype(float)@rot.T
        x,y,z = posed.T
        # Level the four soles. The source looks over its shoulder; unwind
        # that turn over the collar, leaving the back and raised tail alone.
        neck = (smooth(.329,.526,y-.293*z)*smooth(.197,.018,z))[:,None]
        r = rotation(-34,0,-2.54)
        head = (-.073,.59,-.264)
        front = (posed-head)@r.T+(0,.59,-.264)
        points = posed+(front-posed)*neck
        raw += (raw@r.T-raw)*neck
        points[:,1] -= (.009+.069*x+.02*z)*smooth(.223,.056,y)
        points[:,1] -= points[:,1].min()
        points *= (1.20,.961,1.29)
        raw /= (1.20,.961,1.29)
        normals = raw/np.maximum(np.linalg.norm(raw,axis=1,keepdims=True),1e-9)
    else:
        # The view-conditioned mesh has level feet but a rim pitched 19
        # degrees toward the camera. Ease the rim to horizontal so a flat
        # liquid surface meets it all around, preserving the foot contacts.
        rot = rotation(0,-19)
        pivot=(0,.366,0)
        y,z=position[:,1],position[:,2]
        alpha=smooth(.199,.643,y+.344*z)[:,None]
        points=position+alpha*((position-pivot)@rot.T+pivot-position)
        normals=normal+alpha*(normal@rot.T-normal)
        mid=(points.min(0)+points.max(0))*.5
        mid[1]=points[:,1].min()
        points=(points-mid)*(.944,.863,.944)
        # On the ground-level player camera the lip hid both handles. Set
        # their gold tips slightly wider and nearer, with a soft join.
        x,y,z=points.T
        ear=smooth(.428,.653,y)*smooth(.258,.399,abs(x))*smooth(.027,-.116,z)
        points[:,0]+=.048*np.sign(x)*ear
        points[:,1]+=.022*ear
        points[:,2]+=.101*ear
        normals/=(.944,.863,.944)
        normals/=np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),1e-9)
    position[:] = points
    normal[:] = normals
    for key in ['NORMAL','POSITION']:
        acc = doc['accessors'][attrs[key]]
        values = get(key)
        if 'min' in acc or key == 'POSITION':
            acc.update(min=values.min(0).tolist(),max=values.max(0).tolist())
    meta = json.dumps(doc,separators=(',',':')).encode()
    meta += b' ' * (-len(meta)%4)
    header = struct.pack('<4sIII4s', b'glTF', 2, len(meta)+len(buf)+28, len(meta), b'JSON')
    dst = ROOT/'art'/'creatures'/(name.title()+'.glb')
    dst.write_bytes(header+meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf)


def face_depth(xyz, faces, width, ymin, ymax, n, m, front):
    """Rasterize just the front envelope in bind space, not a bitmap."""
    tri = xyz[faces].astype(float)
    kx, ky = (n-1)/(2*width), (m-1)/(ymax-ymin)
    tri[:,:,0] = (tri[:,:,0]+width)*kx
    tri[:,:,1] = (tri[:,:,1]-ymin)*ky
    tri[:,:,2] *= front
    depth = np.full((m,n),-np.inf)
    lo, hi = np.ceil(tri.min(1)).astype(int), np.floor(tri.max(1)).astype(int)
    lo[:,:2] = np.maximum(lo[:,:2],0)
    hi[:,:2] = np.minimum(hi[:,:2],[n-1,m-1])
    for i in np.flatnonzero((hi[:,:2]>=lo[:,:2]).all(1)):
        a,b,c = tri[i]
        u,v = b-a,c-a
        det = u[0]*v[1]-u[1]*v[0]
        if abs(det)<1e-9:
            continue
        for y in range(lo[i,1],hi[i,1]+1):
            for x in range(lo[i,0],hi[i,0]+1):
                h = ((x-a[0])*v[1]-(y-a[1])*v[0])/det
                k = ((y-a[1])*u[0]-(x-a[0])*u[1])/det
                if min(h,k,1-h-k)>=-1e-6:
                    depth[y,x] = max(depth[y,x], a[2]+h*u[2]+k*v[2])
    # The square grid corners may just miss the curved chin. Interpolate
    # uncovered margins only; none of the animated features sit there.
    for row in depth:
        is_valid=np.isfinite(row)
        assert is_valid.mean()>.76
        row[:]=np.interp(np.arange(n),np.flatnonzero(is_valid),row[is_valid])
    return dict(width=width,ymin=ymin,ymax=ymax,n=n,m=m,z=np.round(front*depth,5).flatten().tolist())


class Skin:
    def __init__(self, pos):
        self.bones = []
        self.fields = []
        self.root = self.joint('Root', -1, (0,0,0), np.ones(len(pos)))

    def joint(self, name, parent, xyz, mask):
        for weight in self.fields:
            weight *= 1-mask
        self.fields.append(mask.copy())
        self.bones.append([name,parent,*xyz])
        return len(self.bones)-1

    def write(self, name, face):
        w = np.column_stack(self.fields)
        ids = np.argsort(-w,axis=1,kind='stable')[:,:4]
        weights = np.take_along_axis(w,ids,axis=1)
        if ids.shape[1]<4:
            pads=((0,0),(0,4-ids.shape[1]))
            ids,weights=np.pad(ids,pads),np.pad(weights,pads)
        pack(name,self.bones,ids,weights/weights.sum(axis=1,keepdims=True))
        path = ROOT/'src'/(name+'-data.js')
        with path.open('ab') as out:
            out.write((name+'Data.face='+json.dumps(face,separators=(',',':'))+';\n').encode('utf8'))


def sugarcat(pos, faces):
    skin = Skin(pos)
    x,y,z = pos.T
    body = skin.joint('Body',skin.root,(0,.317,0),np.ones(len(pos)))
    center=(0,.552,-.339)
    head = skin.joint('Head',body,center,smooth(.34,.446,y-.121*z)*smooth(.158,-.025,z))
    for side,s in [('L',-1),('R',1)]:
        skin.joint('Ear.'+side,head,(.265*s,.745,-.31),smooth(.698,.811,y)*smooth(.113,.234,s*x)*smooth(.018,-.129,z))
        for end,k in [('Front',-1),('Rear',1)]:
            px=.136*s if k<0 else .18*s
            pz=(-.303-.052*s) if k<0 else .301
            foot=smooth(.196,.077,y)*smooth(.022,.091,s*x)*smooth(.062,.181,z*k)
            skin.joint(end+'.'+side,body,(px,.067,pz),foot)
    curl=smooth(.193,.449,z)
    tail=skin.joint('Tail',body,(-.061,.425,.432),curl*smooth(.338,.604,y+.226*z))
    bend=skin.joint('Bend',tail,(-.062,.626,.527),curl*smooth(.534,.692,y))
    skin.joint('Tip',bend,(-.054,.768,.468),curl*smooth(.697,.816,y))
    face=face_depth(pos-center,faces,.303,-.158,.161,35,22,-1)
    skin.write('sugarcat',face)


def teakettle(pos, faces):
    skin=Skin(pos)
    face=face_depth(pos*3.5+(0,.163,0),faces,1.255,.776,1.907,43,22,1)
    skin.write('teakettle',face)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path)
    parser.add_argument('names',nargs='*')
    options=parser.parse_args()
    for name in options.names or ('sugarcat','teakettle'):
        fn={'sugarcat':sugarcat,'teakettle':teakettle}[name]
        if options.source:
            orient(options.source,name)
        fn(*load(name))
