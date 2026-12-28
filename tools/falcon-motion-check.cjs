// Test the actual packed skins in world space, without a camera or a flight path.
'use strict';
const assert = require('node:assert/strict');
const {falcon} = require('./export-falcon.cjs');
const bird = falcon(), {mesh, rig, wings} = bird;
const sample = rig.Head.position.clone(), socket = sample.clone();
const world = bone => bone.getWorldPosition(sample);
const span = a => Math.max(...a) - Math.min(...a);
const period = 2 * Math.PI / 4.451, steps = 120;
// Check the fixed star and the moving indices on the actual textured bird.
// Measure in the chest frame so flight pitch cannot mask a loose attachment.
const {dial} = bird, {skinIndex, position} = dial.mesh.geometry.attributes;
assert.equal(dial.root.parent, rig.Breast);
const fixed = [], moving = [];
for (let i = 0; i < position.count; i++) (skinIndex.getX(i) ? moving : fixed).push(i);
assert(fixed.length && moving.length);
const tipOf = list => list.reduce((a,b) => position.getY(a) > position.getY(b) ? a : b);
const mark = tipOf(moving), bezel = tipOf(fixed);
for (const [ticks, flight, divisions] of [[0,0,0],[.182,0,.5],[.6,.5,1],[1,1,1],[4.9,1,5],[20,0,20]]) {
  bird.pose(ticks * period, flight);
  bird.root.updateMatrixWorld(true);
  const inverse = dial.root.matrixWorld.clone().invert();
  for (const i of [mark, bezel]) {
    const expected = sample.clone().fromBufferAttribute(position, i);
    if (i === mark) expected.applyAxisAngle(socket.set(0,0,1), -divisions * Math.PI / 10);
    dial.mesh.getVertexPosition(i, sample).applyMatrix4(dial.mesh.matrixWorld).applyMatrix4(inverse);
    assert(sample.distanceTo(expected) < 1e-5, 'Clockwork did not advance by one index per beat');
  }
}
const breast = [], eyes = [], wrist = [], tip = [];
for (let j = 0; j < 2 * steps; j++) {
  bird.pose(period * j / steps, 1);
  bird.root.updateMatrixWorld(true);
  breast.push(world(rig.Breast).y);
  eyes.push((world(rig['Eye.L']).y + world(rig['Eye.R']).y) / 2);
  wrist.push(world(wings[0].rig.Wrist).y);
  tip.push(bird.tip(-1).y);
  for (let i = 0; i < wings.length; i++) {
    const bone = rig[i ? 'Scapula.R' : 'Scapula.L'];
    wings[i].rig.Clasp.getWorldPosition(socket);
    assert(socket.distanceTo(world(bone)) < 1e-5, 'Detached shoulder');
  }
}
assert(span(breast) > .4 && span(breast) < .65, 'Missing or excessive chest movement');
assert(span(eyes) < .65 * span(breast), 'The eyes should ride more smoothly than the breast');
assert(span(tip) > 5.5 && span(tip) < 7.5, 'Wingbeat outside its expected range');
function peak(values) {
  return values.indexOf(Math.max(...values.slice(0, steps)));
}
const delay = (peak(tip) - peak(wrist)) * period / steps;
assert(delay > .025 && delay < .2, 'The wingtip must reverse after the wrist');
assert(breast[peak(tip)] < Math.min(...breast) + .09, 'Chest should sink as wings rise');

// Check the toes through launch and landing at different points in a wingbeat.
const p = mesh.geometry.attributes.position, feet = [];
for (let j = 0; j < p.count; j++) {
  if (p.getY(j) < .15 && p.getZ(j) > 0) feet.push(j);
}
assert(!!feet.length);
let floor = Infinity;
for (let step = 0; step <= 24; step++) {
  for (let j = 0; j < 12; j++) {
    bird.pose(period * j / 12, step / 24);
    bird.root.updateMatrixWorld(true);
    let lowest = Infinity;
    for (const i of feet) {
      mesh.getVertexPosition(i, sample).applyMatrix4(mesh.matrixWorld);
      lowest = Math.min(lowest, sample.y);
    }
    if (step === 0) assert(Math.abs(lowest) < .01, 'Talons should rest on the perch');
    floor = Math.min(floor, lowest);
  }
}
assert(floor > -.005, 'A talon passed through the perch');
console.log({chest: span(breast), eyes: span(eyes), stroke: span(tip), delay, floor});

// Evaluate the whole layered train in body space, from perch through
// launch to gliding. Both edges must track the keel without locking the tips.
const bands = [.26,.34,.45,.54,.61].map(z=>{
  const ids=[];
  for(let j=0;j<p.count;j++) if(Math.abs(p.getZ(j)+z)<.022) ids.push(j);
  assert(ids.length>20,'Missing tail section');
  return ids;
});
let maxDrift=0, minClearance=Infinity;
for(let i=0;i<240;i++) {
  const f=[0,.5,1,1][i%4], t=(i>>2)*.443;
  bird.pose(t,f,0,0,i%4===3?1:0);
  bird.root.updateMatrixWorld(true);
  for(const ids of bands) {
    let lo=Infinity,hi=-Infinity;
    for(const j of ids) {
      mesh.getVertexPosition(j,sample).applyMatrix4(mesh.matrixWorld);
      lo=Math.min(lo,sample.x); hi=Math.max(hi,sample.x);
      minClearance=Math.min(minClearance,sample.y);
    }
    maxDrift=Math.max(maxDrift,Math.abs((lo+hi)/2));
  }
}
assert(maxDrift < .15, 'Tail shifted off the centre of the back');
assert(minClearance > .1, 'Feather tip touches the perch');
console.log({maxDrift,minClearance});
