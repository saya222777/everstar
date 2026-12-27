// node tools/export-creatures.cjs <output-directory> [path-to-gltf-validator]
// Run after rig-hart.py and rig-whale.py. Preserve the artist's original
// floating-point mesh and JPEG. Only weights and motion come from the game.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const T = require('../vendor/three.min.js');
const project = path.resolve(__dirname, '..');
const V = (...args) => new T.Vector3(...args);
const FPS = 48, TAU = 2 * Math.PI;

// Execute the production pose functions without DOM, light sprites or terrain.
function creature(kind) {
  const scene = new T.Group();
  const ctx = vm.createContext({
    T, V, scene, TAU, PI: Math.PI, clamp: T.MathUtils.clamp,
    Uint8Array, Int8Array, Uint16Array, Int16Array, Float32Array,
    Image: class {}, atob, renderer: {capabilities: {getMaxAnisotropy: () => 1}},
    batch() {}, shadow() {}, glow: () => new T.Sprite(), paint: () => new T.Texture()
  });
  for (const file of [kind + '-data', 'creature-skin', kind]) {
    const filename = path.join(project, 'src', file + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), ctx, {filename});
  }
  const data = vm.runInContext(kind + 'Data', ctx);
  const {pose} = kind === 'hart' ? ctx.makeMoonHart() : ctx.makeTideWhale(scene);
  const mesh = scene.getObjectByProperty('isSkinnedMesh', true);
  return {pose, data, mesh, bones: mesh.skeleton.bones};
}

function clips(kind, {pose, bones}) {
  if (kind === 'hart') {
    function action(name, mode) {
      const duration = mode === 'idle' ? 8 : 5;
      return {name, duration, overlap: mode === 'idle' ? 1 : .75, play(t) {
        const phase = TAU * t / duration;
        const viewer = V(.9 + .77 * Math.sin(phase), 0, -1.46 + .24 * Math.cos(phase));
        const dip = mode === 'idle' ? 0 : T.MathUtils.clamp((t - .88) / 3.58, 0, 1);
        pose(t, viewer, dip, 1 / FPS, mode === 'pet');
      }};
    }
    return [action('Idle', 'idle'), action('Fern Offering', 'feed'), action('Gentle Pat', 'pet')];
  }
  const saddle = bones[0], rest = saddle.position.clone();
  function glide(name, turn) {
    const duration = 8.5; // two full tail strokes
    return {name, duration, overlap: 1.25, play(t) {
      const phase = TAU * t / duration;
      const bank = (turn ? .38 : .048) * Math.cos(phase);
      pose(t, bank, turn);
      // In the game the flight path banks the entire actor. Bake that on
      // the root here, in +X-forward model space, for an in-place preview.
      saddle.rotation.set(-bank, (turn ? .53 : .046) * Math.sin(phase),
        .046 * Math.cos(2 * phase - .31), 'YZX');
      saddle.position.copy(rest);
      saddle.position.y += .019 * Math.sin(2 * phase - .31);
    }};
  }
  return [glide('Swim', false), glide('Banking Turn', true)];
}

// Sample past the seam, then crossfade the continuation into the start.
// The extra samples keep angular velocity through the wrap. The fade stays
// outside the bow and blinks. Quaternions take the shortest arc.
function sample({name, duration, overlap, play}, bones) {
  const end = duration * FPS, fade = overlap * FPS;
  const channels = bones.flatMap((bone, i) => [
    {path: 'rotation', source: bone.quaternion, base: new T.Quaternion()},
    {path: 'scale', source: bone.scale, base: V(1, 1, 1)},
    {path: 'translation', source: bone.position, base: bone.position.clone()}
  ].map(track => ({...track, i, keys: []})));
  for (let f = 0; f <= end + fade; ++f) {
    play(f / FPS);
    for (const {source, keys} of channels) keys.push(source.clone());
  }
  const active = channels.filter(({keys, base}) => keys.some(v => !v.equals(base)));
  for (const {path, keys} of active) {
    keys[0] = keys[end];
    for (let f = 1; f < fade; ++f) {
      const weight = T.MathUtils.smootherstep(f / fade, 0, 1);
      const a = keys[end + f].clone(), b = keys[f];
      keys[f] = path === 'rotation' ? a.slerp(b, weight).normalize() : a.lerp(b, weight);
    }
    keys.length = end + 1;
    if (path === 'rotation') {
      for (let f = 1; f <= end; ++f) assert(keys[f - 1].dot(keys[f]) > .99, name + ' spin');
    }
  }
  return {name, duration, active};
}

// Keep the original BIN chunk intact and append aligned glTF accessors.
function asset(file) {
  const src = fs.readFileSync(file);
  const end = 20 + src.readUInt32LE(12);
  const doc = JSON.parse(src.toString('utf8', 20, end));
  const bin = src.subarray(end + 8), chunks = [bin];
  let offset = bin.length;
  assert.equal(doc.nodes.length, 1);
  assert.equal(doc.buffers[0].byteLength, offset);
  function append(array, type, options = {}) {
    const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
    assert.equal(bytes.length % 4, 0);
    const vertex = array instanceof Uint8Array;
    const bufferView = doc.bufferViews.push({
      buffer: 0, byteOffset: offset, byteLength: bytes.length, ...(vertex && {target: 34962})
    }) - 1;
    offset += bytes.length;
    chunks.push(bytes);
    const width = {SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16}[type];
    return doc.accessors.push({bufferView, componentType: vertex ? 5121 : 5126,
      type, count: array.length / width, ...options}) - 1;
  }
  function finish() {
    doc.buffers[0].byteLength = offset;
    const json = Buffer.from(JSON.stringify(doc));
    const pad = Buffer.alloc((4 - json.length % 4) % 4, 32);
    const size = json.length + pad.length;
    const header = Buffer.alloc(20), chunk = Buffer.alloc(8);
    header.write('glTF'); header.writeUInt32LE(2, 4);
    header.writeUInt32LE(28 + size + offset, 8);
    header.writeUInt32LE(size, 12); header.write('JSON', 16);
    chunk.writeUInt32LE(offset); chunk.write('BIN\0', 4);
    return Buffer.concat([header, json, pad, chunk, ...chunks]);
  }
  return {doc, bin, append, finish};
}

function bake(name) {
  const kind = name.toLowerCase();
  const rig = creature(kind);
  const {mesh, data, bones} = rig;
  const {doc, bin, append, finish} = asset(path.join(project, 'art/creatures', name + '.glb'));
  const primitive = doc.meshes[0].primitives[0], attr = primitive.attributes;
  const indices = doc.bufferViews[doc.accessors[primitive.indices].bufferView];
  assert.equal(doc.accessors[attr.POSITION].count, data.count);
  assert(bin.subarray(indices.byteOffset, indices.byteOffset + indices.byteLength)
    .equals(Buffer.from(data.triangles, 'base64')), 'Rebuild the skin for this mesh');
  const weights = Uint8Array.from(mesh.geometry.attributes.skinWeight.array);
  const ids = Uint8Array.from(mesh.geometry.attributes.skinIndex.array, (v, i) => weights[i] ? v : 0);
  attr.JOINTS_0 = append(ids, 'VEC4');
  attr.WEIGHTS_0 = append(weights, 'VEC4', {normalized: true});
  doc.asset.generator += ' / tools/export-creatures.cjs';
  doc.nodes[0] = {name: mesh.name, mesh: 0, skin: 0};
  const joints = data.bones.map(([name, parent], i) => {
    const id = doc.nodes.push({name, translation: bones[i].position.toArray()}) - 1;
    if (parent < 0) doc.scenes[0].nodes.push(id);
    else (doc.nodes[parent + 1].children ??= []).push(id);
    return id;
  });
  const matrices = mesh.skeleton.boneInverses.flatMap(m => m.toArray());
  doc.skins = [{name: name + ' Rig', joints, skeleton: joints[0],
    inverseBindMatrices: append(Float32Array.from(matrices), 'MAT4')}];
  doc.animations = clips(kind, rig).map(clip => {
    const {name, duration, active} = sample(clip, bones);
    const times = Float32Array.from({length: duration * FPS + 1}, (_, i) => i / FPS);
    const input = append(times, 'SCALAR', {min: [0], max: [duration]});
    const samplers = [], channels = [];
    for (const {path, i, keys} of active) {
      const values = Float32Array.from(keys.flatMap(k => k.toArray()));
      assert(values.every(Number.isFinite));
      const output = append(values, path === 'rotation' ? 'VEC4' : 'VEC3');
      const sampler = samplers.push({input, output, interpolation: 'LINEAR'}) - 1;
      channels.push({sampler, target: {node: joints[i], path}});
    }
    return {name, channels, samplers};
  });
  console.log(name, joints.length, 'bones', doc.animations.map(a => a.name));
  return finish();
}

async function main() {
  const [folder, validatorPath] = process.argv.slice(2);
  assert(folder, 'Specify output directory');
  const validator = validatorPath && require(path.resolve(validatorPath));
  const files = [];
  for (const name of ['Hart', 'Whale']) {
    const bytes = bake(name);
    if (validator) {
      const {issues} = await validator.validateBytes(bytes, {format: 'glb'});
      console.log(issues);
      assert.equal(issues.numErrors + issues.numWarnings, 0);
    }
    files.push([path.join(folder, name + '.glb'), bytes]);
  }
  fs.mkdirSync(folder, {recursive: true});
  for (const [file, bytes] of files) fs.writeFileSync(file, bytes);
}
main().catch(err => {console.error(err); process.exitCode = 1;});
