// node tools/export-creatures.cjs <output-directory> [path-to-gltf-validator] [names...]
// Names: Hart Whale Fox Manta Mian Yue Mowei Jinju Cotton
// Omit names for the original Hart + Whale pair. Run the corresponding
// tools/rig-*.py scripts first. Preserve the artist's original mesh and
// JPEG, except Yue's rebuilt belly and two independently skinned paws.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const T = require('../vendor/three.min.js');
const project = path.resolve(__dirname, '..');
const V = (...args) => new T.Vector3(...args);
const FPS = 48, TAU = 2 * Math.PI;
const companionScripts = {Mian: 'fluff', Yue: 'fluff', Mowei: 'inkorange', Jinju: 'inkorange', Cotton: 'cotton'};
const names = ['Hart', 'Whale', 'Fox', 'Manta', ...Object.keys(companionScripts)];

// Execute the production pose functions without DOM, light sprites or terrain.
function creature(kind, script) {
  const scene = new T.Group();
  const ctx = vm.createContext({
    T, V, scene, TAU, PI: Math.PI, clamp: T.MathUtils.clamp,
    Uint8Array, Int8Array, Uint16Array, Int16Array, Float32Array,
    Image: class {}, atob, renderer: {capabilities: {getMaxAnisotropy: () => 1}},
    halo: new T.Texture(), tint: c => c.isColor ? c : new T.Color(c),
    batch: () => new T.Group(), shadow() {}, glow: () => new T.Sprite(), paint: () => new T.Texture()
  });
  for (const file of [kind + '-data', 'creature-skin', script || kind]) {
    const filename = path.join(project, 'src', file + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), ctx, {filename});
  }
  const data = vm.runInContext(kind + 'Data', ctx);
  const build = {
    hart: () => ctx.makeMoonHart(), whale: () => ctx.makeTideWhale(scene),
    fox: () => ctx.makeTrainFox(scene), manta: () => ctx.makeCrystalRay(),
    mian: () => ctx.makeMian(), yue: () => ctx.makeYue(),
    mowei: () => ctx.buildInkFox(scene), jinju: () => ctx.makeJinju(scene),
    cotton: () => ({pose: ctx.makeCotton(0, 0, new T.Color(0xffb6bf))})
  };
  const actor = build[kind]();
  const mesh = actor.mesh || scene.getObjectByProperty('isSkinnedMesh', true);
  // Mowei and Jinju animate during construction. Recover the actual bind
  // translations before writing glTF nodes, including the raised front paw.
  if (script) mesh.pose();
  return {pose: actor.pose || actor.animate, data, mesh, bones: mesh.skeleton.bones};
}

// Keep the models one unit tall or wide, with the floor at Y=0. Bake the
// local bounce and wingbeat, leaving world paths, props and facing in-game.
function companionClips(kind, {pose, mesh, bones}) {
  const root = bones[0], {sin, PI} = Math, {clamp, smoothstep} = T.MathUtils;
  const clip = (name, duration, play) => ({name, duration, overlap: .75, play});
  if (kind === 'mian') {
    const bob = t => .177*sin(t*2.311) + .043*sin(t*12.26-1.34);
    return [
      clip('Cushion Idle', 8, t => pose(t, 0, 0, 30)),
      clip('Stretch and Return', 7.5, t => {
        const progress = clamp(Math.min((t-1)*.81, 1-(t-4.5)*.93), 0, 1);
        const flight = smoothstep(progress, .30, 1);
        pose(t, flight, progress, t-4.5-1/.93);
        root.position.y = ((2.061-.8+bob(t))*flight + .31*sin(PI*flight))/1.72;
      }),
      clip('Hover', 394/FPS, t => {
        pose(t, 1, 1, 30);
        root.position.y = (.3+bob(t))/1.72;
      })
    ];
  }
  if (kind === 'yue') {
    const duration = 328/FPS; // six strokes
    return [
      clip('Cloud Idle', 7.5, t => pose(t, 0, 0, 30)),
      clip('Moon Bell Flight', duration, t => {
        pose(t, 1, 0, 30);
        root.position.y = (.44+.229*sin(t*5.52))/4.43;
        root.rotation.z = -.183*sin(TAU*t/duration);
      }),
      clip('Supper and Lanterns', 10.5, t => {
        const age = t-1;
        pose(t, 0, smoothstep(age, 0, .35)*(1-smoothstep(age, 3.2, 3.88)), age);
      })
    ];
  }
  if (kind === 'mowei') {
    // Supply real per-frame travel for the game's stride integrator while
    // keeping the GLB in place. 12 walking cycles or 25 running cycles.
    const gait = speed => t => pose(t, 0, 0, speed*mesh.parent.scale.x/FPS, 0, 1/FPS);
    return [
      clip('Book Watch', 7, gait(0)),
      clip('Walk', 6, gait(1.1)),
      clip('Bound', 8, gait((3.125-2.35)/.22))
    ];
  }
  if (kind === 'jinju') {
    return [
      clip('Bakery Idle', 7, t => pose(t, 30, false, .24*sin(TAU*t/7), 30)),
      clip('Greeting Hop', 4.5, t => pose(t, t-1, false, 0, 30)),
      clip('Orange Offering', 5, t => pose(t, t-1, true, 0, t-1))
    ];
  }
  assert.equal(kind, 'cotton');
  // Cotton jumps through its outer group. Transfer the displacement, roll
  // and squash to Seat, stripping the bed height, heading and game scale.
  const toy = mesh.parent;
  pose(0, 30);
  const floor = toy.position.y, size = toy.scale.y;
  const bounce = age => t => {
    pose(t, age(t));
    root.position.y = (toy.position.y-floor)/size;
    root.rotation.z = toy.rotation.z;
    root.scale.copy(toy.scale).divideScalar(size);
  };
  return [
    clip('Quilt Idle', 7.5, bounce(() => 30)),
    clip('Quilt Bounce', 4, bounce(t => t-1))
  ];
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
  if (kind === 'fox') {
    return [
      {name: 'Platform Nap', duration: 8.5, overlap: 1, play: t => pose(t, 0, 10, 0, true)},
      {name: 'Afternoon Tea', duration: 7.5, overlap: .75, play(t) {
        // Use the carriage wake-up curve and let the passenger settle back
        // into a nap once the sniff and second glance are over.
        const tea = t - 1;
        const awake = -Math.expm1(-2.06 * Math.max(tea, 0)) * (1 - T.MathUtils.smootherstep(t, 5, 7));
        pose(t, awake, tea, -.18 * Math.sin(TAU * t / 7.5));
      }},
      {name: 'Window Watch', duration: 6.5, overlap: 1, play(t) {
        pose(t, 1, 10, .29 * Math.sin(TAU * t / 6.5));
      }}
    ];
  }
  if (kind === 'manta') {
    const duration = 7.5;
    return [
      {name: 'Idle', duration, overlap: 1, play: t => pose(t)},
      {name: 'Lyre Greeting', duration, overlap: 1, play(t) {
        const ease = T.MathUtils.smootherstep;
        const near = ease(t, 1.05, 3.15) * (1 - ease(t, 5.18, 7.15));
        const response = ease(t, 1.19, 1.57) * (1 - ease(t, 1.57, 3.21));
        pose(t, near, response, .24 * Math.sin(TAU * t / duration));
      }}
    ];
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
  function keepAtlas() {
    assert.equal(doc.images.length, 1);
    const im = doc.images[0], view = doc.bufferViews[im.bufferView];
    const bytes = bin.subarray(view.byteOffset, view.byteOffset + view.byteLength);
    const pad = Buffer.alloc((4 - bytes.length % 4) % 4);
    doc.accessors = [];
    doc.bufferViews = [{buffer: 0, byteOffset: 0, byteLength: bytes.length}];
    im.bufferView = 0;
    chunks.splice(0, chunks.length, bytes, pad);
    offset = bytes.length + pad.length;
  }
  function append(array, type, options = {}) {
    const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
    assert.equal(bytes.length % 4, 0);
    const vertex = array instanceof Uint8Array;
    const bufferView = doc.bufferViews.push({
      buffer: 0, byteOffset: offset, byteLength: bytes.length, ...(vertex && {target: 34962})
    }) - 1;
    offset += bytes.length;
    chunks.push(bytes);
    const width = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16}[type];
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
  return {doc, bin, append, finish, keepAtlas};
}

function bake(name) {
  const kind = name.toLowerCase();
  const script = companionScripts[name], rig = creature(kind, script);
  const {mesh, data, bones} = rig;
  const {doc, bin, append, finish, keepAtlas} = asset(path.join(project, 'art/creatures', name + '.glb'));
  const primitive = doc.meshes[0].primitives[0], attr = primitive.attributes;
  const indices = doc.bufferViews[doc.accessors[primitive.indices].bufferView];
  const source = bin.subarray(indices.byteOffset, indices.byteOffset + indices.byteLength);
  const packed = Buffer.from(data.triangles, 'base64');
  assert((kind === 'yue' ? packed.subarray(0, source.length) : packed)
    .equals(source), 'Rebuild the skin for this mesh');
  if (kind === 'yue') {
    // The new paws have their own positions and UV islands. Keep the
    // source atlas but export the topology bound in rig-fluff.py.
    keepAtlas();
    const geo = mesh.geometry, {position, uv, normal} = geo.attributes;
    geo.computeBoundingBox();
    const {min, max} = geo.boundingBox;
    attr.POSITION = append(position.array, 'VEC3', {min: min.toArray(), max: max.toArray()});
    const normals = new Float32Array(normal.count * 3);
    for (let i = 0; i < normal.count; i++)
      V().fromBufferAttribute(normal, i).normalize().toArray(normals, i * 3);
    attr.NORMAL = append(normals, 'VEC3');
    attr.TEXCOORD_0 = append(uv.array, 'VEC2', {componentType: 5123, normalized: true});
    primitive.indices = append(geo.index.array, 'SCALAR', {componentType: 5123});
    for (const i of Object.values(attr)) doc.bufferViews[doc.accessors[i].bufferView].target = 34962;
    doc.bufferViews[doc.accessors[primitive.indices].bufferView].target = 34963;
  } else assert.equal(doc.accessors[attr.POSITION].count, data.count);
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
  const motions = script ? companionClips(kind, rig) : clips(kind, rig);
  doc.animations = motions.map(clip => {
    // Each action must start from the bind pose, never the last sample of
    // the previous clip (especially the airborne root in Hover and Flight).
    if (script) mesh.pose();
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
  const [folder, ...args] = process.argv.slice(2);
  assert(folder, 'Specify output directory');
  const canonical = name => names.find(n => n.toLowerCase() === name.toLowerCase());
  const validatorPath = args.length && !canonical(args[0]) ? args.shift() : null;
  const selected = args.length ? args.map(name => {
    const value = canonical(name);
    assert(value, 'Unknown creature ' + name + '. Expected ' + names.join(', '));
    return value;
  }) : ['Hart', 'Whale'];
  const validator = validatorPath && require(path.resolve(validatorPath));
  const files = [];
  for (const name of new Set(selected)) {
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
