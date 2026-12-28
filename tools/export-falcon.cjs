// node tools/export-falcon.cjs <output-directory> [path-to-gltf-validator]
// Keep body, wings and dial editable in Blender, with a single armature
// and one copy of each original texture. No camera, sun halo or flight path.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const T = require('../vendor/three.min.js'), V = (...args) => new T.Vector3(...args);
const project = path.resolve(__dirname, '..'), TAU = 2 * Math.PI, FPS = 48, beat = 4.451;

function falcon() {
  const ctx = vm.createContext({
    T, V, TAU, PI: Math.PI, clamp: T.MathUtils.clamp, scene: new T.Group(),
    Uint8Array, Int8Array, Uint16Array, Int16Array, Float32Array, atob,
    Image: class {}, renderer: {capabilities: {getMaxAnisotropy: () => 1}},
    halo: new T.Texture(), tint: c => c.isColor ? c : new T.Color(c),
    batch() {}, shadow() {}, glow: () => new T.Sprite(), paint: () => new T.Texture()
  });
  for (const script of ['solarbody-data', 'solarwing-data', 'creature-skin', 'solar-falcon', 'sunbird']) {
    const filename = path.join(project, 'src', script + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), ctx, {filename});
  }
  return vm.runInContext('makeSolarFalcon()', ctx);
}

// Read the full precision source streams, including interleaved vertex data.
function readPart(name) {
  const bytes = fs.readFileSync(path.join(project, 'art/creatures', name + '.glb'));
  const end = 20 + bytes.readUInt32LE(12), bin = bytes.subarray(end + 8);
  const src = JSON.parse(bytes.toString('utf8', 20, end));
  const {attributes, indices, material} = src.meshes[0].primitives[0];
  function stream(id, width, Type = Float32Array) {
    const a = src.accessors[id], view = src.bufferViews[a.bufferView];
    assert.equal(a.componentType, Type === Float32Array ? 5126 : 5123);
    const step = view.byteStride ? view.byteStride / Type.BYTES_PER_ELEMENT : width;
    const start = bin.byteOffset + (view.byteOffset || 0) + (a.byteOffset || 0);
    const raw = new Type(bin.buffer, start, (a.count - 1) * step + width);
    if (step === width) return raw;
    return Type.from({length: a.count * width}, (_, i) => raw[Math.floor(i / width) * step + i % width]);
  }
  const image = src.images[0], view = src.bufferViews[image.bufferView], offset = view.byteOffset || 0;
  return {positions: stream(attributes.POSITION, 3), normals: stream(attributes.NORMAL, 3),
    uv: stream(attributes.TEXCOORD_0, 2), indices: stream(indices, 1, Uint16Array),
    material: src.materials[material], mimeType: image.mimeType,
    texture: bin.subarray(offset, offset + view.byteLength)};
}

function output() {
  const doc = {
    asset: {version: '2.0', generator: 'Everstar Academy / tools/export-falcon.cjs'},
    scene: 0, scenes: [{name: 'Solar Falcon', nodes: [0]}], nodes: [], meshes: [],
    skins: [], animations: [], materials: [], textures: [], images: [],
    buffers: [{byteLength: 0}], bufferViews: [], accessors: []
  };
  const chunks = [];
  function view(values, target) {
    const bytes = Buffer.from(values.buffer, values.byteOffset, values.byteLength);
    const pad = Buffer.alloc((4 - bytes.length % 4) % 4), byteOffset = doc.buffers[0].byteLength;
    chunks.push(bytes, pad);
    doc.buffers[0].byteLength += bytes.length + pad.length;
    return doc.bufferViews.push({buffer: 0, byteOffset, byteLength: bytes.length, target}) - 1;
  }
  function append(values, type, target, options) {
    const count = values.length / ({SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16}[type]);
    const componentType = values instanceof Float32Array ? 5126 : values instanceof Uint16Array ? 5123 : 5121;
    return doc.accessors.push({bufferView: view(values, target), count, componentType, type, ...options}) - 1;
  }
  function finish() {
    const json = Buffer.from(JSON.stringify(doc)), pad = Buffer.alloc((4 - json.length % 4) % 4, 32);
    const head = Buffer.alloc(20), bin = Buffer.alloc(8), size = json.length + pad.length;
    head.write('glTF'); head.writeUInt32LE(2, 4);
    head.writeUInt32LE(28 + size + doc.buffers[0].byteLength, 8);
    head.writeUInt32LE(size, 12); head.write('JSON', 16);
    bin.writeUInt32LE(doc.buffers[0].byteLength); bin.write('BIN\0', 4);
    return Buffer.concat([head, json, pad, bin, ...chunks]);
  }
  return {doc, append, view, finish};
}

function armature(actor, parts, {doc, append}) {
  // Pick a wide stance for editing the bind mesh, independent of the display pose.
  const {pose, root, wings} = actor;
  let best = -Infinity, time = 0;
  for (let i = 0; i < 36; i++) {
    const t = i / 36 * TAU / beat;
    pose(t, 1); root.updateMatrixWorld(true);
    const span = Math.max(...wings.flatMap(w => w.mesh.skeleton.bones.map(b => Math.abs(b.matrixWorld.elements[12]))));
    if (span > best) { best = span; time = t; }
  }
  pose(time, 1); root.updateMatrixWorld(true);
  // Mirror the shoulder while defining the bind pose for Blender's symmetric
  // editing tools. Animation samples below retain the small wingbeat lag.
  const plane = new T.Matrix4().makeScale(-1, 1, 1), [left, right] = wings.map(w => w.root);
  assert(left.parent === right.parent && left !== right);
  plane.clone().multiply(left.matrix).multiply(plane).decompose(right.position, right.quaternion, right.scale);
  root.updateMatrixWorld(true);

  // Joint world matrix J in the game becomes J*C here. C absorbs a static
  // reflection and uniform scale. Consecutive corrections cancel along the
  // chain, including on rotating wing pivots. No negative-scale bones remain.
  const binds = new Map(), owners = new Map();
  // The dial is attached to a posed bone. Resolve parent skins first so
  // Blender's rest pose also seats the dial against the unpitched breast.
  function rest(obj) {
    if (!binds.has(obj)) binds.set(obj, obj === root ? obj.matrixWorld.clone() :
      rest(obj.parent).clone().multiply(obj.matrix));
    return binds.get(obj);
  }
  for (const part of parts) {
    const {mesh} = part;
    part.transform = rest(mesh);
    const parent = part.transform.clone().multiply(mesh.bindMatrix.clone().invert());
    mesh.skeleton.bones.forEach((bone, i) => {
      binds.set(bone, parent.clone().multiply(mesh.skeleton.boneInverses[i].clone().invert()));
      for (let node = bone; node; node = node.parent) {
        if (!owners.has(node)) owners.set(node, part.name);
        if (node === root) break;
      }
    });
  }
  assert(owners.has(root));
  const joints = [], byObject = new Map(), inverses = [];
  root.traverse(obj => {
    if (!owners.has(obj)) return;
    const bind = rest(obj), det = bind.determinant();
    assert(Math.abs(det) > 1e-10, 'Singular joint ' + obj.name);
    const s = 1 / Math.cbrt(Math.abs(det));
    const correction = new T.Matrix4().makeScale(Math.sign(det) * s, s, s);
    const parent = byObject.get(obj.parent), index = joints.length;
    // Blender recognises .L and .R suffixes for mirrored pose editing.
    const owner = owners.get(obj), [prefix, side] = owner.split('.');
    const name = obj === root ? 'SolarFalcon' : [prefix, obj.name || 'Pivot' + index, side].filter(Boolean).join('.');
    const joint = {obj, index, correction, parentInverse: new T.Matrix4()};
    if (parent) {
      (doc.nodes[parent.index].children ??= []).push(index);
      joint.parentInverse.copy(parent.correction).invert();
    }
    doc.nodes.push({name});
    byObject.set(obj, joint); joints.push(joint);
    inverses.push(...bind.clone().multiply(correction).invert().toArray());
  });
  assert(joints.length < 256);
  for (const part of parts) part.ids = part.mesh.skeleton.bones.map(b => byObject.get(b).index);
  doc.skins.push({name: 'Solar Falcon', skeleton: 0, joints: joints.map(j => j.index),
    inverseBindMatrices: append(Float32Array.from(inverses), 'MAT4')});
  return joints;
}

function surfaces(parts, {doc, append, view}) {
  const sources = new Map();
  for (const {source, name, mesh, ids, transform} of parts) {
    if (source && !sources.has(source)) {
      const data = readPart(source), {material, texture, mimeType} = data;
      // The centred fan is cut and rejoined by rig-falcon.py. Use the
      // resulting bind mesh and its UV cuts with the original 2K atlas.
      if (source === 'SolarBody') {
        const {position,normal,uv} = mesh.geometry.attributes;
        data.positions = position.array;
        data.normals = Float32Array.from(normal.array, x => Math.max(-1,x/127));
        data.uv = Float32Array.from(uv.array, x => x/65535);
        data.indices = mesh.geometry.index.array;
      }
      const image = doc.images.push({name: source, mimeType, bufferView: view(texture)}) - 1;
      const index = doc.textures.push({source: image}) - 1;
      material.name = source;
      material.doubleSided = mesh.material.side === T.DoubleSide;
      material.pbrMetallicRoughness.baseColorTexture.index = index;
      data.material = doc.materials.push(material) - 1;
      data.texcoord = append(data.uv, 'VEC2', 34962);
      sources.set(source, data);
    }
    const geometry = mesh.geometry;
    const {skinWeight, skinIndex, position, normal, color} = geometry.attributes;
    // Procedural clockwork uses linear vertex colours in place of a texture.
    const data = sources.get(source) ?? {
      positions: position.array, normals: normal.array, indices: geometry.index.array,
      material: doc.materials.push({name, doubleSided: true,
        pbrMetallicRoughness: {metallicFactor: .38, roughnessFactor: .36}}) - 1
    };
    const p = data.positions.slice(), n = data.normals.slice(), indices = data.indices.slice();
    assert(p.length === 3 * position.count && p.every((v, i) => Math.abs(v - position.array[i]) < .000016),
      'Rebuild skin for ' + source);
    assert(indices.length === geometry.index.count && indices.every((v, i) => geometry.index.array[i] === v),
      'Rebuild skin for ' + source);
    const v = V(), normalMatrix = new T.Matrix3().getNormalMatrix(transform), bounds = new T.Box3();
    for (let i = 0; i < p.length; i += 3) {
      v.fromArray(p, i).applyMatrix4(transform).toArray(p, i);
      bounds.expandByPoint(v.fromArray(p, i));
      v.fromArray(n, i).applyNormalMatrix(normalMatrix).toArray(n, i);
    }
    if (transform.determinant() < 0) {
      for (let i = 0; i < indices.length; i += 3) [indices[i], indices[i+1]] = [indices[i+1], indices[i]];
    }
    const weights = skinWeight.array;
    const remap = Uint8Array.from(skinIndex.array, (id, i) => weights[i] ? ids[id] : 0);
    const attributes = {
      POSITION: append(p, 'VEC3', 34962, {min: bounds.min.toArray(), max: bounds.max.toArray()}),
      NORMAL: append(n, 'VEC3', 34962),
      ...(source ? {TEXCOORD_0: data.texcoord} : {COLOR_0: append(color.array, 'VEC3', 34962)}),
      JOINTS_0: append(remap, 'VEC4', 34962),
      WEIGHTS_0: append(weights, 'VEC4', 34962, {normalized: true})
    };
    const primitive = {attributes, indices: append(indices, 'SCALAR', 34963), material: data.material};
    const id = doc.meshes.push({name, primitives: [primitive]}) - 1;
    doc.scenes[0].nodes.push(doc.nodes.push({name, mesh: id, skin: 0}) - 1);
  }
}

function animations({pose, dial}, joints, {doc, append}) {
  const matrix = new T.Matrix4();
  function read({obj, correction, parentInverse}) {
    obj.updateMatrix();
    const translation = V(), rotation = new T.Quaternion(), scale = V();
    matrix.multiplyMatrices(parentInverse, obj.matrix).multiply(correction).decompose(translation, rotation, scale);
    assert(scale.x > 0 && scale.y > 0 && scale.z > 0, 'Changing reflection on ' + obj.name);
    return {translation, rotation: rotation.normalize(), scale};
  }
  pose(0, 0);
  for (const joint of joints) {
    joint.base = read(joint);
    for (const [key, value] of Object.entries(joint.base)) doc.nodes[joint.index][key] = value.toArray();
  }
  function clip(name, cycles, play) {
    const end = Math.round(cycles * TAU / beat * FPS), overlap = FPS / 2;
    // Four identical long indices make a quarter turn a visual loop.
    // Keep the winding direction instead of blending back to the first key.
    const ticks = 5 * Math.round(cycles / 5);
    const samples = joints.map(() => []);
    for (let f = 0; f <= end + overlap; f++) {
      // A whole number of primary wingbeats prevents a hitch on replay.
      play(f / end * cycles * TAU / beat, f / end);
      dial.clock.rotation.z = dial.angle(f / end * ticks);
      joints.forEach((joint, i) => samples[i].push(read(joint)));
    }
    const times = Float32Array.from({length: end + 1}, (_, f) => f / FPS);
    const input = append(times, 'SCALAR', undefined, {min: [0], max: [times[end]]});
    const channels = [], samplers = [];
    for (const {index: node, base, obj} of joints) for (const path of Object.keys(base)) {
      const keys = samples[node].map(sample => sample[path]), rotation = path === 'rotation';
      if (keys.every(v => rotation ? Math.abs(v.dot(base[path])) > 1-1e-12 : v.distanceToSquared(base[path]) < 1e-15)) continue;
      // Blend the continuation into the opening half-second to keep soft
      // secondary motions (breath, crest, gaze) seamless as well.
      for (let f = 0; f < overlap && obj !== dial.clock; f++) {
        const a = keys[end + f].clone(), b = keys[f], weight = T.MathUtils.smootherstep(f / overlap, 0, 1);
        keys[f] = rotation ? a.slerp(b, weight).normalize() : a.lerp(b, weight);
      }
      keys.length = end + 1;
      if (rotation) for (let f = 1; f <= end; f++) {
        const dot = keys[f-1].dot(keys[f]);
        assert(Math.abs(dot) > .965, 'Abrupt rotation in ' + name + ' / ' + doc.nodes[node].name);
        if (dot < 0) keys[f].set(...keys[f].toArray().map(x => -x));
      }
      const values = Float32Array.from(keys.flatMap(key => key.toArray()));
      assert(values.every(Number.isFinite));
      const output = append(values, rotation ? 'VEC4' : 'VEC3');
      channels.push({sampler: samplers.push({input, output, interpolation: 'LINEAR'}) - 1, target: {node, path}});
    }
    doc.animations.push({name, channels, samplers});
  }
  const ease = T.MathUtils.smootherstep;
  clip('Perch', 5, t => pose(t, 0));
  clip('Greeting', 4, (t, f) => pose(t, 0, .64 * Math.sin(TAU * f), ease(f, .16, .33) * (1 - ease(f, .68, .91))));
  clip('Flight', 6, t => pose(t, 1));
  clip('Launch and Return', 8, (t, f) => pose(t, ease(f, .093, .26) * (1 - ease(f, .718, .92))));

  // Switching Blender actions can otherwise leave a stationary shoulder or
  // folded toe at the angle from the previously selected flight frame.
  const id = ({node, path}) => node + ':' + path;
  const targets = new Map(doc.animations.flatMap(a => a.channels.map(({target}) => [id(target), target])));
  for (const {channels, samplers} of doc.animations) {
    const keyed = new Set(channels.map(c => id(c.target)));
    const end = doc.accessors[samplers[0].input].max[0];
    let input;
    for (const [key, target] of targets) if (!keyed.has(key)) {
      input ??= append(Float32Array.of(0, end), 'SCALAR', undefined, {min: [0], max: [end]});
      const base = doc.nodes[target.node][target.path];
      const output = append(Float32Array.from([...base, ...base]), target.path === 'rotation' ? 'VEC4' : 'VEC3');
      channels.push({sampler: samplers.push({input, output, interpolation: 'LINEAR'}) - 1, target});
    }
  }
}

async function main() {
  const [folder, validator] = process.argv.slice(2);
  assert(folder, 'Specify output directory');
  const actor = falcon(), target = output();
  const parts = [
    {source: 'SolarBody', name: 'Body', mesh: actor.mesh},
    ...actor.wings.map(({mesh}, i) => ({source: 'SolarWing', name: i ? 'Wing.R' : 'Wing.L', mesh})),
    {name: 'Dial', mesh: actor.dial.mesh}
  ];
  assert.equal(parts.length, 4);
  const joints = armature(actor, parts, target);
  surfaces(parts, target);
  animations(actor, joints, target);
  const bytes = target.finish();
  if (validator) {
    const {issues} = await require(path.resolve(validator)).validateBytes(bytes, {format: 'glb'});
    console.log(issues.numErrors, 'errors,', issues.numWarnings, 'warnings', issues.messages.slice(0, 5));
    assert.equal(issues.numErrors + issues.numWarnings, 0);
  }
  fs.mkdirSync(folder, {recursive: true});
  fs.writeFileSync(path.join(folder, 'SolarFalcon.glb'), bytes);
  console.log(joints.length, 'joints', target.doc.animations.map(a => a.name), bytes.length, 'bytes');
}
module.exports = {falcon};
if (require.main === module) main().catch(error => {console.error(error); process.exitCode = 1;});
