// Rampaws mini: the game's own rules, bots and models. Bots are watched from above, a fight is played in first person.
import { T, V, C, group, add, res } from 'rampaws/js/art.js';
import { photos, fitIcon } from 'rampaws/js/props.js';
import { makeHead } from 'rampaws/js/boxers.js';
import { BOXERS } from 'rampaws/js/roster.js';
import { createBrawl, step, BLOCKS, R, size, attackOf, full, enemies } from 'rampaws/js/brawl/sim.js';
import { createBot } from 'rampaws/js/brawl/bots.js';
import { WEAPONS, indexOf } from 'rampaws/js/brawl/weapons.js';
import { muzzle } from 'rampaws/js/brawl/skills.js';
import { gladiator } from 'rampaws/js/brawl/gladiator.js';
import { makeGore, TOY, DUST, FIRE, SMOKE } from 'rampaws/js/brawl/gore.js';
import { weapon, giantDuck, prepare } from 'rampaws/js/brawl/models.js';
import { makeHands } from 'rampaws/js/brawl/hands.js';
import { here } from 'rampaws/js/brawl/place.js';

const TAU = Math.PI * 2, Y = V(0, 1, 0), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), rand = (a = 1) => (Math.random() - .5) * 2 * a;
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
export const KIT = ['axe', 'saw', 'laser', 'duck'].map(indexOf);   // Rocko, Bruno, Mako, Gunny
export const NAMES = [0, 1, 2, 3].map(i => BOXERS[i].name);
export const MOVES = KIT.map(i => ({ weapon: WEAPONS[i].name, ability: WEAPONS[i].abi.name, ult: WEAPONS[i].ult.name, cd: WEAPONS[i].abi.cd }));
const RING = [0xecebe6, 0xd9967f, 0x8fb3c4, 0xb9c7a4];
TOY.splice(0, 5, 0xecebe6, 0xd9c08a, 0xc9b79a, 0xb9c7a4, 0xd9967f);  // hits throw confetti in the page's colours
FIRE.splice(0, 5, 0xfff3d0, 0xe8c67a, 0xd99a5a, 0x9c5a40, 0x4a4340);
const EYE = 1.62, HAND = 1.25, FAR = 14; // as in the game: shots start at chest height and hit what is under the crosshair
DUST.splice(0, 3, 0x8b8f90, 0x74787a, 0x5e6264);

export function createMini({ canvas, overlay, calm = false, touch = () => false, onState = () => {} }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x141516);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 2, 1, 120), g2 = overlay.getContext('2d');
  arena(scene);
  const gore = makeGore(scene, null); gore.set(false);
  const actors = [0, 1, 2, 3].map(() => gladiator(scene)), corpses = [];
  const flat = (color, opacity = 1, o = {}) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, ...o });
  const marks = actors.map(() => {
    const g = group(scene), s = new T.Mesh(new T.CircleGeometry(.66, 28), flat(0x08090a, .5)), ring = new T.Mesh(new T.RingGeometry(.68, .82, 40), flat(0xffffff, .95));
    for (const m of [s, ring]) { m.rotation.x = -Math.PI / 2; g.add(m); } ring.position.y = .006; return { g, ring };
  });
  const hands = makeHands();

  // pooled things, as in the game
  const pools = new Map();
  const pooled = (kind, make) => { if (!pools.has(kind)) pools.set(kind, { list: [], used: 0 }); const p = pools.get(kind); if (p.used === p.list.length) p.list.push(make()); const o = p.list[p.used++]; o.visible = true; return o; };
  const disc = () => { const g = group(scene), fill = new T.Mesh(new T.CircleGeometry(1, 40), flat(0xd9c08a, .22)), grow = new T.Mesh(new T.CircleGeometry(1, 40), flat(0xd9c08a, .35)), ring = new T.Mesh(new T.RingGeometry(.94, 1, 56), flat(0xffffff, .9)); [fill, grow, ring].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.y = .03 + i * .01; g.add(m); }); return Object.assign(g, { grow, ring }); };
  const hole = () => { const g = group(scene); g.add(new T.Mesh(new T.SphereGeometry(.75, 24, 16), new T.MeshBasicMaterial({ color: 0x050506 }))); const arms = [0, 1, 2, 3].map(i => { const m = new T.Mesh(new T.RingGeometry(1 + i * .8, 1.2 + i * .8, 48, 1, i, 4.3), flat([0xecebe6, 0xc9b79a, 0x8fb3c4, 0x5e7a88][i], .9 - i * .14)); m.rotation.x = -Math.PI / 2; g.add(m); return m; }); return Object.assign(g, { arms }); };
  const beam = (color = 0x7fd6cf) => { const g = group(scene); g.add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 12, 1, true), flat(color, .5, { blending: T.AdditiveBlending })), new T.Mesh(new T.CylinderGeometry(.45, .45, 1, 10, 1, true), flat(0xffffff, .95))); return g; };
  const tmp = V(), tmp2 = V();
  function between(o, a, b, r) { tmp2.subVectors(b, a); const d = tmp2.length(); o.position.copy(a).lerp(b, .5); o.scale.set(r, Math.max(.01, d), r); o.quaternion.setFromUnitVectors(Y, tmp2.normalize()); }
  const fx = []; function effect(life, make, stepIt) { const o = make(); fx.push({ o, t: 0, life, step: stepIt }); }
  const drop = o => { scene.remove(o); o.traverse(x => { x.geometry?.dispose(); x.material?.dispose?.(); }); };
  const wave = (x, y, z, r, color, life = .45) => effect(life, () => { const m = new T.Mesh(new T.RingGeometry(.8, 1, 56), flat(color, .9)); m.rotation.x = -Math.PI / 2; m.position.set(x, y + .08, z); scene.add(m); return m; }, (m, k) => { m.scale.setScalar(r * (1 - (1 - k) ** 3)); m.material.opacity = .9 * (1 - k); });
  function slash(f, color) {
    const r = attackOf(f).range * size(f) * .95;
    effect(.17, () => { const m = new T.Mesh(new T.RingGeometry(r * .5, r, 28, 1, Math.PI / 2 - 1.15, 2.3), flat(color, .8)), g = group(scene); g.add(m); m.rotation.x = -Math.PI / 2; m.scale.y = -1; g.position.set(f.x, f.y + .9, f.z); g.rotation.y = f.yaw; return Object.assign(g, { m }); }, (g, k) => { g.m.material.opacity = .8 * (1 - k); g.scale.setScalar(.82 + .22 * k); });
  }

  let m, bots, me = 0, playing = false, acc = 0, time = 0, shake = 0, seed = 1, w = 0, h = 0, ratio = 0, sharp = 1.75, mean = 1 / 60, slowFor = 0, floats = [], feed = [], pick = 0, level = 'leicht', slowmo = 0;
  const eye = V(0, 20, 16), look = V(0, 0, 0), keys = new Set(), input = { wx: 0, wz: 0, attack: false, ability: 0, ult: 0, jump: 0, dodgeL: 0, dodgeR: 0 };
  // first person: where the player looks, and how far the camera is inside the fighter (0 above, 1 inside)
  const view = { yaw: 0, pitch: 0, looked: -9 }, fpEye = V(), fpLook = V(), above = new T.Quaternion(), inside = new T.Quaternion();
  let dive = 0, bob = 0, roll = 0, fov = 72, hurt = 0, hit = 0;
  const first = () => playing && dive >= 1;
  const turnView = (dx, dy) => { view.yaw -= dx; view.pitch = clamp(view.pitch - dy, -1.25, 1.15); };
  const look2 = f => { view.yaw = Math.atan2(-f.x, -f.z); view.pitch = -.04; };

  function start(play, skin = pick, lv = level) {
    pick = skin; level = lv; playing = play; me = 0; seed = Math.floor(Math.random() * 1e6);
    const order = [skin, ...[0, 1, 2, 3].filter(i => i !== skin)];
    m = createBrawl({ players: order.map((s, i) => ({ name: NAMES[s], skin: s, weapon: KIT[s], bot: !play || i > 0 })), mode: 'ffa', end: 'time', time: 60, events: false, perks: false, seed, health: 1.4, respawn: 1.8, ults: 1.7 });
    bots = order.map((_, i) => createBot(play ? level : 'mittel', seed + i * 7));
    if (play && level === 'leicht') m.fighters[0].hp = m.fighters[0].max = Math.round(m.fighters[0].max * 1.4); // a head start for newcomers
    corpses.length = 0; gore.clear(); floats = []; feed = []; for (const e of fx) drop(e.o); fx.length = 0; acc = 0; shake = 0;
    Object.assign(input, { wx: 0, wz: 0, attack: false, ability: 0, ult: 0, jump: 0, dodgeL: 0, dodgeR: 0 }); keys.clear();
    // no waiting at the gates: everyone is already inside
    m.fighters.forEach((f, i) => { const a = i * Math.PI / 2 + .35; f.x = Math.sin(a) * 8.6; f.z = Math.cos(a) * 8.6; f.yaw = a + Math.PI; }); m.t = play ? .35 : 3.3;
    look2(m.fighters[0]); dive = bob = roll = hurt = hit = 0; fov = 72; hands.reset();
    aimCam(1e3); emit();
  }
  const rankOf = () => m.fighters.map((f, i) => ({ i, name: f.name, skin: f.skin, k: f.kills, d: f.deaths, me: playing && i === me })).sort((a, b) => b.k - a.k);
  let last = '';
  function emit() {
    const f = m.fighters[me], s = { playing, phase: m.phase, count: m.phase === 'intro' ? Math.ceil(3.4 - m.t) : 0, left: Math.ceil(m.clock), over: m.over > 0, rank: rankOf(), hp: f.hp / full(f), alive: f.alive, ready: 1 - clamp(f.cd / MOVES[f.skin].cd), ult: f.ult / 100, busy: !!f.ch, skin: f.skin, won: m.phase === 'end' ? m.result.winners.includes(me) : null, draw: m.phase === 'end' && !m.result.winners.length };
    const key = JSON.stringify([s.playing, s.phase, s.count, s.left, s.over, s.rank, s.alive, Math.round(s.ready * 40), Math.round(s.ult * 50), s.skin]); if (key !== last) { last = key; onState(s); }
  }

  // ---- what the player presses ----
  const nearest = f => enemies(m, f).map(o => [Math.hypot(o.x - f.x, o.z - f.z) + (o.hp / full(o)) * 1.5, o]).sort((a, b) => a[0] - b[0])[0]?.[1];
  function player(f, dt) {
    const axis = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0), on = k => (input[k] > 0 ? (input[k]--, true) : false);
    let side = axis('right', 'left') + input.wx, ahead = axis('forward', 'back') - input.wz; const n = Math.hypot(side, ahead); if (n > 1) { side /= n; ahead /= n; }
    turnView(axis('lookRight', 'lookLeft') * 2.4 * dt, axis('lookDown', 'lookUp') * 1.3 * dt);
    const foe = nearest(f), far = foe ? Math.hypot(foe.x - f.x, foe.z - f.z) : 99, reach = attackOf(f).range, off = foe ? turn(Math.atan2(foe.x - f.x, foe.z - f.z) - view.yaw) : 9;
    // One thumb is enough on a phone: without looking around, the view turns towards the closest opponent
    if (touch() && foe && time - view.looked > .7 && !here.hidden(f, foe)) { const k = 1 - Math.exp(-(Math.abs(off) > .5 ? 2.6 : 4.5) * dt); view.yaw += off * k; view.pitch += (clamp(Math.atan2(foe.y + 1.15 - f.y - EYE, Math.max(1, far)), -.6, .6) - view.pitch) * k; }
    return { move: [side, ahead], yaw: view.yaw, pitch: Math.atan2(EYE - HAND + Math.sin(view.pitch) * FAR, Math.cos(view.pitch) * FAR), sprint: n > .8 && ahead > .3 && !input.attack, attack: input.attack || touch() && far < reach * .92 && Math.abs(off) < .45, ability: on('ability'), ult: on('ult'), jump: on('jump'), dodge: on('dodgeL') ? -1 : on('dodgeR') ? 1 : 0 };
  }

  // ---- events to effects ----
  const near = p => clamp(1 - tmp2.copy(p).sub(look).length() / 16), bump = (x, p) => { if (!calm) shake = Math.min(.9, shake + x * (p ? near(p) : 1)); };
  function onEvent(e) {
    const f = m.fighters[e.who], at = f ? actors[e.who].chest : tmp.set(e.x ?? 0, e.y ?? 0, e.z ?? 0);
    if (e.type === 'attack') { const a = WEAPONS[f.weapon]; if (e.who === me && first() && a.atk.kind !== 'melee' && !a.atk.loop) hands.jolt(); if (!(e.who === me && first()) && !a.atk.loop && a.atk.kind === 'melee') gore.later(a.atk.wind * .75, () => slash(f, 0xecebe6)); }
    else if (e.type === 'ult') { wave(f.x, f.y, f.z, 3.2, 0xecebe6, .5); if (!(e.who === me && first())) gore.puff(at, 22, { ramp: [0xffffff, 0xd9c08a, 0xecebe6], speed: 6, size: .2, life: .5, drag: 4 }); bump(.3, at); say(f, WEAPONS[f.weapon].ult.name + '!', 1.2); }
    else if (e.type === 'ability' && playing && e.who === me) say(f, WEAPONS[f.weapon].abi.name, .8);
    else if (e.type === 'ray') { const p = actors[e.who].muzzle.clone(), q = V(f.x + e.x * e.d, f.y + muzzle(f) + e.y * e.d, f.z + e.z * e.d); effect(.18, beam, (g, k) => between(g, p, q, .15 * (1 - k))); gore.puff(q, 6, { ramp: [0xffffff, 0x9fe6df, 0x7fd6cf], speed: 2.5, size: .16, life: .22 }); }
    else if (e.type === 'dodge' || e.type === 'land') gore.puff(tmp.set(f.x, f.y + .1, f.z), 6, { ramp: DUST, speed: 1.6, flat: .2, size: .2, life: .4 });
    else if (e.type === 'hit') {
      const a = m.fighters[e.by], k = clamp(e.dmg / 45, .12, 1.5), dx = a ? f.x - a.x : rand(), dz = a ? f.z - a.z : rand(), d = Math.hypot(dx, dz) || 1;
      if (playing && e.who === me) hurt = Math.min(1, hurt + .25 + k * .4); if (playing && e.by === me && e.who !== me) hit = 1;
      if (!(e.who === me && first())) gore.spray(at, Math.ceil(3 + k * 20), 2.8 + k * 2.4, { x: dx / d * .9, z: dz / d * .9, y: .6, spread: .65, size: 1.5 });
      const old = floats.find(o => o.who === e.who && o.t < .35 && o.n); if (old) { old.n += e.dmg; old.t = Math.min(old.t, .12); } else floats.push({ who: e.who, x: f.x, y: f.y + 2.5, z: f.z, n: e.dmg, t: 0, life: .8, mine: playing && e.by === me, on: playing && e.who === me, off: rand(.3) });
      if (playing && (e.who === me || e.by === me)) bump(e.who === me ? .1 + k * .3 : k * .14);
    }
    else if (e.type === 'kill') {
      const a = m.fighters[e.by]; corpses[e.who] = { how: 'drop', t: 0, lost: 0, f: { ...f } }; const c = at.clone();
      gore.chunk('weapon', f.weapon, c, 3, { x: a ? (f.x - a.x) : 0, z: a ? (f.z - a.z) : 0, y: 5 }); gore.spray(c, 70, 6, { y: 1, size: 2 }); wave(f.x, f.y, f.z, 2.6, 0xecebe6, .5); bump(.45, c);
      feed.unshift({ a: a?.name, b: f.name, t: 0, me: playing && (e.by === me || e.who === me) }); feed.length = Math.min(3, feed.length);
      if (playing && e.by === me && !calm) slowmo = .22;
    }
    else if (e.type === 'spawn') { f.x *= .62; f.z *= .62; if (playing && e.who === me) { look2(f); hands.reset(); } gore.puff(tmp.set(f.x, .4, f.z), 14, { ramp: DUST, speed: 2.4, flat: .4, size: .35, life: .6 }); }
    else if (e.type === 'boom') {
      const p = V(e.x, e.y, e.z);
      if (e.kind === 'wave' || e.kind === 'quake') { gore.puff(p.clone().setY(e.y + .15), e.kind === 'quake' ? 46 : 22, { ramp: DUST, speed: e.r * 1.9, flat: .25, size: .42, life: .6, drag: 3, rise: 1 }); bump(e.kind === 'quake' ? .8 : .4, p); }
      else { gore.puff(p.clone().setY(e.y + .5), 26, { ramp: e.kind === 'hole' ? [0xecebe6, 0x8fb3c4, 0x5e7a88] : FIRE, speed: e.r * 2.3, size: e.r * .2, life: .5, drag: 4.5, rise: 1.5 }); gore.puff(p, 10, { ramp: [0x4a4d4f, 0x35383a, 0x5e6264], speed: 3, size: .55, life: 1, rise: 2 }); bump(e.r > 4 ? .85 : .4, p); }
      wave(e.x, e.y, e.z, e.r, e.kind === 'duck' ? 0xe0a35c : 0xecebe6);
    }
    else if (e.type === 'end') { for (const i of m.result.winners) { const q = m.fighters[i]; if (!q.alive) { q.alive = true; q.hp = full(q); q.x *= .8; q.z *= .8; q.vx = q.vz = 0; corpses[i] = null; } } const u = m.fighters[m.result.winners[0]]; if (u) for (let i = 0; i < 4; i++) gore.spray(tmp.set(u.x, u.y + 2, u.z), 60, 6, { y: 1.3, size: 2.2 }); }
  }
  const say = (f, text, life) => { if (Math.hypot(f.x - look.x, f.z - look.z) < 15) floats.push({ who: f.id, text, x: f.x, y: f.y + 3.3, z: f.z, t: 0, life, mine: playing && f.id === me, off: 0 }); };

  function things(dt) {
    for (const p of pools.values()) p.used = 0;
    const thrown = new Set(), rate = n => Math.random() < n * dt;
    for (const s of m.shots) {
      const o = pooled(s.kind, () => weapon(scene, indexOf(s.kind))), spin = time * 17 + s.id, yaw = Math.atan2(s.vx, s.vz); o.position.set(s.x, s.y, s.z);
      if (s.kind === 'axe') { o.rotation.set(0, yaw, 0); o.rotateX(spin * 1.2); o.rotateY(-Math.PI / 2); thrown.add(s.by); if (rate(30)) gore.puff(o.position, 1, { ramp: [0xffffff, 0xecebe6, 0xc9b79a], speed: .3, size: .12, life: .3 }); }
      else { o.scale.setScalar(1.35); o.rotation.set(Math.sin(spin) * .3, yaw, 0, 'YXZ'); if (rate(22)) gore.puff(o.position, 1, { ramp: SMOKE, speed: .3, size: .12, life: .35 }); }
    }
    for (const s of m.strikes) { const o = pooled('disc', disc), k = clamp(s.t / s.time); o.position.set(s.x, .02, s.z); o.scale.set(s.r, 1, s.r); o.grow.scale.setScalar(Math.max(.01, k)); const b = pooled('giant', () => giantDuck(scene)); b.position.set(s.x, (s.time - s.t) * 24 + .4, s.z); b.rotation.y = time * 2; }
    for (const z of m.zones) if (z.kind === 'hole') { const o = pooled('hole', hole), k = clamp(Math.min(z.t * 5, (z.time - z.t) * 6)); o.position.set(z.x, .9, z.z); o.scale.setScalar(Math.max(.01, k * (1 + .05 * Math.sin(time * 30)))); o.arms.forEach((a, i) => { a.rotation.z = time * (9 - i * 1.7); a.position.y = -i * .2; }); if (rate(45)) { const a = Math.random() * TAU; gore.puff(tmp.set(z.x + Math.sin(a) * 4.6, .4, z.z + Math.cos(a) * 4.6), 1, { ramp: [0xecebe6, 0x8fb3c4, 0xc9b79a], x: -Math.sin(a) * 9, z: -Math.cos(a) * 9, speed: .5, size: .13, life: .5, drag: 0, grow: false }); } }
    m.fighters.forEach((f, i) => {
      if (!f.alive) return; const a = actors[i], w = WEAPONS[f.weapon].id;
      if (w === 'saw' && (f.act?.kind === 'atk' || f.ch) && rate(40)) gore.puff(a.muzzle, 1, { ramp: [0xfff3d0, 0xe8c67a, 0xffffff], speed: 3.4, size: .09, life: .28, rise: -9, grow: false });
      if (f.sprint && !f.air && rate(9)) gore.puff(tmp.set(f.x, f.y + .06, f.z), 1, { ramp: DUST, speed: .6, flat: .3, size: .16, life: .4 });
      if (f.ch?.kind === 'beam' && f.ch.d) { const d = f.ch, q = V(f.x + d.x * d.d, f.y + muzzle(f) + d.y * d.d, f.z + d.z * d.d); between(pooled('beam', beam), a.muzzle, q, (i === me && first() ? .12 : .34) + .05 * Math.sin(time * 50)); gore.puff(q, 1, { ramp: [0xffffff, 0x9fe6df, 0x7fd6cf], speed: 4, size: .26, life: .25 }); }
      if (f.ch?.kind === 'spin') { const o = pooled('spin', () => { const r = new T.Mesh(new T.RingGeometry(2.2, 2.9, 48, 1, 0, 4.6), flat(0xecebe6, .35)); r.rotation.x = -Math.PI / 2; scene.add(r); return r; }); o.position.set(f.x, f.y + .9, f.z); o.rotation.z = -time * 19; }
      if (f.ch?.kind === 'rush' && rate(40)) gore.puff(tmp.set(f.x, f.y + .5, f.z), 1, { ramp: DUST, speed: .8, size: .3, life: .35 });
    });
    for (const p of pools.values()) for (let i = p.used; i < p.list.length; i++) p.list[i].visible = false;
    return thrown;
  }

  function aimCam(dt) {
    const f = m.fighters[me], tall = cam.aspect < 1.15, end = m.phase === 'end', star = end ? m.fighters[m.result.winners[0] ?? me] : f;
    let x, z; if (end) { x = star.x; z = star.z; }
    else if (playing) { let n = 1.6, sx = f.x * n, sz = f.z * n; for (const o of enemies(m, f)) { const q = clamp(1.5 - Math.hypot(o.x - f.x, o.z - f.z) / 14) * .9; sx += o.x * q; sz += o.z * q; n += q; } x = sx / n * .94; z = sz / n * .94 - .4; const lim = tall ? 2.6 : 5; x = clamp(x, f.x - lim, f.x + lim); z = clamp(z, f.z - 3, f.z + 3); }
    else { const l = m.fighters.filter(o => o.alive); x = l.reduce((a, o) => a + o.x, 0) / (l.length || 1); z = l.reduce((a, o) => a + o.z, 0) / (l.length || 1); }
    const zoom = end ? 13 : playing ? (tall ? 27 : 22) + clamp(((nearest(f) ? Math.hypot(nearest(f).x - f.x, nearest(f).z - f.z) : 12) - 7) / 7) * 5 : (tall ? 36 : 28), k = 1 - Math.exp(-(end ? 3 : 5) * dt);
    look.lerp(tmp.set(clamp(x, -12, 12), .9, clamp(z, -11, 9.5)), k); dist += (zoom - dist) * (1 - Math.exp(-2.5 * dt));
    eye.set(look.x, look.y + Math.sin(.93) * dist, look.z + Math.cos(.93) * dist);
  }
  let dist = 28;

  // Eyes of the player's fighter: steps, leaning and field of view follow the real game
  function insideCam(f, dt) {
    const v = f.air ? 0 : Math.hypot(f.vx, f.vz), sy = Math.sin(view.yaw), cy = Math.cos(view.yaw), cp = Math.cos(view.pitch), soft = calm ? 0 : 1; bob += v * dt * 1.75;
    fpEye.set(f.x + sy * .12, f.y + EYE * size(f) + Math.abs(Math.cos(bob)) * .045 * clamp(v / 5) * soft, f.z + cy * .12);
    fpLook.set(fpEye.x + sy * cp, fpEye.y + Math.sin(view.pitch), fpEye.z + cy * cp);
    const lean = clamp((-f.vx * cy + f.vz * sy) / 8, -1, 1) * -.025 + (f.act?.kind === 'dodge' ? .12 * Math.sin(clamp(f.act.t / f.act.time) * Math.PI) : 0); roll += (lean * soft - roll) * (1 - Math.exp(-16 * dt));
    fov += ((f.sprint ? 80 : 72) + (f.ch?.kind === 'rush' ? 12 : 0) - fov) * (1 - Math.exp(-8 * dt));
  }
  // Blends the view from above with the view from inside
  function setCam(f, dt) {
    const want = playing && f.alive && m.phase !== 'end' && (m.phase !== 'intro' || m.t > .55);
    dive = calm ? Number(want) : clamp(dive + dt * (want ? (m.phase === 'intro' ? 1 / 1.5 : 2) : -1.5)); const k = dive * dive * (3 - 2 * dive);
    cam.position.copy(eye); cam.lookAt(look); cam.fov = 30; cam.near = dive ? .08 : 1;
    if (dive) {
      if (f.alive) insideCam(f, dt);
      above.copy(cam.quaternion); cam.position.copy(fpEye); cam.lookAt(fpLook); inside.copy(cam.quaternion);
      cam.position.lerpVectors(eye, fpEye, k); cam.quaternion.slerpQuaternions(above, inside, k); cam.fov = 30 + (fov + (cam.aspect < 1 ? 10 : 0) - 30) * k; if (dive >= 1) cam.rotateZ(roll);
    }
    shake *= Math.exp(-6 * dt); if (shake > .005) { const s = shake * (dive >= 1 ? .11 : .3); cam.position.x += rand(s); cam.position.y += rand(s); }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  function resize() {
    const W = canvas.clientWidth, H = canvas.clientHeight, q = Math.min(devicePixelRatio || 1, sharp); if (!W || W === w && H === h && q === ratio) return; w = W; h = H; ratio = q;
    renderer.setPixelRatio(q); renderer.setSize(W, H, false); res.value.set(W, H); cam.aspect = W / H; const d = Math.min(2, devicePixelRatio || 1); overlay.width = W * d; overlay.height = H * d; g2.setTransform(d, 0, 0, d, 0, 0);
  }
  const project = (x, y, z) => { const p = tmp.set(x, y, z).project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h, p.z < 1]; };

  function hud(dt) {
    const g = g2; g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const font = (n, b = 600) => g.font = `${b} ${n}px "Schibsted Grotesk",sans-serif`, text = (s, x, y, c) => { g.lineWidth = 4; g.strokeStyle = '#141516cc'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
    m.fighters.forEach((f, i) => {
      const mine = playing && i === me, in1 = first(); if (!f.alive || mine && in1) return; let [x, y, ahead] = project(f.x, f.y + (in1 ? 2.45 : 2.95) * size(f), f.z);
      if (in1) { // tags only for opponents in sight, arrows at the sides for the others
        const p = m.fighters[me], a = turn(Math.atan2(f.x - p.x, f.z - p.z) - view.yaw); y = Math.max(24, y);
        if (!ahead || x < 24 || x > w - 24) { const s = a > 0 ? -1 : 1; g.save(); g.translate(w / 2 + s * (w / 2 - 22), h * .45 + (i - 2) * 26); g.scale(s, 1); g.fillStyle = '#' + RING[f.skin].toString(16).padStart(6, '0'); g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, 8); g.lineTo(-7, -8); g.fill(); g.restore(); return; }
        if (here.hidden(p, f)) return;
      }
      if (y < 24 && y > -75) y = 24; const out = !in1 && (x < 24 || x > w - 24 || y < 10 || y > h - 10);
      if (out) { if (!playing || mine) return; const [cx, cy] = [w / 2, h / 2], a = Math.atan2(y - cy, x - cx), k = Math.min((w / 2 - 26) / Math.abs(Math.cos(a)), (h / 2 - 26) / Math.abs(Math.sin(a))); g.save(); g.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); g.rotate(a); g.fillStyle = '#' + RING[f.skin].toString(16).padStart(6, '0'); g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, 8); g.lineTo(-7, -8); g.fill(); g.restore(); return; }
      const bw = mine ? 66 : 54, bh = mine ? 8 : 6, p = clamp(f.hp / full(f)); g.fillStyle = '#141516d9'; g.beginPath(); g.roundRect(x - bw / 2 - 2, y - 2, bw + 4, bh + 4, 4); g.fill(); g.fillStyle = p < .35 ? '#d9967f' : mine ? '#ecebe6' : '#a9aba6'; g.beginPath(); g.roundRect(x - bw / 2, y, Math.max(2, bw * p), bh, 2); g.fill();
      font(14); text(mine ? 'You' : f.name, x, y - 7, mine ? '#ecebe6' : '#c9cac5');
    });
    floats = floats.filter(o => (o.t += dt) < o.life); for (const o of floats) { const k = o.t / o.life, [x, y, ahead] = project(o.x + o.off, o.y + k * 1.1, o.z); if (!ahead || first() && (o.on || o.text && o.who === me)) continue; g.globalAlpha = 1 - k * k * k; if (o.text) { font(16); text(o.text, x, y - 20, o.mine ? '#ecebe6' : '#c9cac5'); } else if (o.n >= 1) { font(o.mine ? 24 : 17, 700); text(Math.round(o.n), x + 46, y + 4, o.on ? '#d9967f' : o.mine ? '#ecebe6' : '#a9aba6'); } g.globalAlpha = 1; }
    feed = feed.filter(o => (o.t += dt) < 4); g.textAlign = 'right'; font(15, 500); feed.forEach((o, i) => { g.globalAlpha = clamp(4 - o.t); text(o.a ? `${o.a} knocked out ${o.b}` : `${o.b} is out`, w - 18, 30 + i * 22, o.me ? '#ecebe6' : '#a9aba6'); g.globalAlpha = 1; }); g.textAlign = 'center';
    hurt = Math.max(0, hurt - dt * 1.6); hit = Math.max(0, hit - dt * 5);
    if (hurt > .01) { const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.hypot(w, h) * .55); v.addColorStop(0, '#d9967f00'); v.addColorStop(1, '#d9967f'); g.globalAlpha = hurt * .6; g.fillStyle = v; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    if (first()) {
      const f = m.fighters[me], p = clamp(f.hp / full(f)), x = w / 2, y = h / 2, bw = Math.min(260, w * .5), cross = (c, t) => { g.strokeStyle = c; g.lineWidth = t; g.lineCap = 'round'; g.beginPath(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * 6, y + b * 6); g.lineTo(x + a * 12, y + b * 12); } g.stroke(); };
      cross('#141516aa', 5); cross('#ecebe6', 2);
      if (hit) { g.globalAlpha = hit; g.strokeStyle = '#ecebe6'; g.lineWidth = 3; g.beginPath(); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.moveTo(x + a * 9, y + b * 9); g.lineTo(x + a * 17, y + b * 17); } g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = '#141516d9'; g.beginPath(); g.roundRect(x - bw / 2 - 3, h - 27, bw + 6, 14, 6); g.fill(); g.fillStyle = p < .35 ? '#d9967f' : '#ecebe6'; g.beginPath(); g.roundRect(x - bw / 2, h - 24, Math.max(3, bw * p), 8, 3); g.fill();
    }
    if (playing && m.phase === 'intro') { font(Math.min(120, w * .2), 700); text(Math.max(1, Math.ceil(3.4 - m.t)), w / 2, h * .3, '#ecebe6'); }
    if (playing && !m.fighters[me].alive && m.phase === 'fight') { font(20); text('Back in ' + Math.max(1, Math.ceil(m.fighters[me].wait)), w / 2, h / 2 + 70, '#ecebe6'); }
    if (stick) { g.strokeStyle = '#ecebe699'; g.lineWidth = 2; g.beginPath(); g.arc(stick.x, stick.y, 46, 0, TAU); g.stroke(); g.fillStyle = '#ecebe6cc'; g.beginPath(); g.arc(stick.x + input.wx * 46, stick.y + input.wz * 46, 20, 0, TAU); g.fill(); }
  }
  let stick = null;

  function frame(real, still = false) {
    resize(); if (!w) return; const dt = Math.min(.05, real); prepare();
    if (!still) { mean += (dt - mean) * .05; slowFor = mean > .024 ? slowFor + dt : 0; if (slowFor > 1.5 && sharp > .8) { sharp = Math.max(.8, Math.min(sharp, ratio) - .25); slowFor = 0; } }
    slowmo = Math.max(0, slowmo - dt); const pace = slowmo ? .35 : 1; acc = Math.min(.1, acc + dt * pace);
    while (acc >= 1 / 60) {
      acc -= 1 / 60; const before = m.phase;
      const ins = m.fighters.map((f, i) => playing && i === me ? (f.alive ? player(f, 1 / 60) : { move: [0, 0] }) : bots[i](m, i, 1 / 60));
      if (m.phase === 'intro') { const keep = m.fighters.map(f => [f.x, f.z, f.yaw]); step(m, {}, 1 / 60).forEach(onEvent); m.fighters.forEach((f, i) => { [f.x, f.z, f.yaw] = keep[i]; f.vx = f.vz = 0; }); if (playing) m.fighters[me].yaw = view.yaw; }
      else step(m, ins, 1 / 60).forEach(onEvent);
      for (const f of m.fighters) f.lost = f.bleed = 0;   // the mini leaves out losing limbs
      if (!playing && m.phase === 'end') { start(false); return; }
      if (before !== m.phase) emit();
    }
    const d = dt * pace; time += d;
    const thrown = things(d);
    actors.forEach((a, i) => {
      const f = m.fighters[i], c = f.alive ? (corpses[i] = null) : corpses[i]; if (c && (c.t += d) > 1.5) { gore.puff(tmp.set(c.f.x, c.f.y + .4, c.f.z), 16, { ramp: SMOKE, speed: 2, size: .45, life: .5 }); corpses[i] = null; }
      a.update({ ...f, cheer: m.phase === 'end' && m.result.winners.includes(i) }, d, time, { exact: playing && i === me, blink: !calm, corpse: corpses[i], unarmed: thrown.has(i) });
      const k = marks[i], mine = playing && i === me; k.g.visible = f.alive; k.g.position.set(f.x, BLOCKS.reduce((y, b) => b.h < 2 && f.y >= b.h - .3 && Math.hypot(f.x - b.x, f.z - b.z) < b.r ? Math.max(y, b.h) : y, 0) + .03, f.z); k.g.scale.setScalar(mine ? 1.12 : 1); k.ring.material.color.set(mine ? 0xffffff : RING[f.skin]); k.ring.material.opacity = mine ? 1 : .7;
    });
    const f = m.fighters[me]; aimCam(still ? 1e3 : d); setCam(f, d); const in1 = first();
    if (playing && dive > .82) actors[me].holder.visible = marks[me].g.visible = false;
    if (in1) { hands.update({ ...f, pitch: view.pitch, unarmed: thrown.has(me) }, d, time, cam.aspect); hands.worldMuzzle(cam, actors[me].muzzle); }
    for (let i = fx.length; i--;) { const e = fx[i]; e.t += d; const k = e.t / e.life; if (k >= 1) { drop(e.o); fx.splice(i, 1); } else e.step(e.o, k); }
    gore.update(d); renderer.render(scene, cam); if (in1) hands.render(renderer); hud(dt); emit();
  }

  // Shaders compile in the background, then the portraits are drawn one at a time, so the page can still scroll
  const pause = () => new Promise(resolve => setTimeout(resolve, 20));
  async function warmUp(done) {
    await pause(); resize(); prepare(); await renderer.compileAsync(scene, cam); await pause();
    for (const f of m.fighters) { hands.update(f, 0, 0, 1.5); await renderer.compileAsync(hands.scene, cam); await pause(); } hands.reset();
    const it = photos(renderer, [0, 1, 2, 3].map(id => s => { const hd = makeHead(s, id, BOXERS[id]); hd.pivot.position.set(0, 0, 0); hd.pivot.rotation.set(.08, -.3, 0); hd.surprised.visible = false; for (const e of hd.eyes) { e.cross.visible = false; e.brow.rotation.z = e.k * .3; } fitIcon(hd.pivot, .035); }), [0, 1, 2, 3], done);
    while (!it.next().done) await pause(); w = 0; await pause();
  }
  start(false);
  return { frame, start, warmUp, input, keys, get state() { return m; }, get me() { return me; }, get playing() { return playing; }, setStick: s => { stick = s; }, look: (dx, dy) => { if (first()) { turnView(dx, dy); view.looked = time; } }, view, get first() { return first(); }, renderer, project, info: () => ({ mean, ratio, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }) };
}

// Neutral arena in the page's greys, with the obstacles where the rules expect them
function arena(scene) {
  const flat = c => new T.MeshBasicMaterial({ color: c }), disc = (r, c, y, x = 0, z = 0, from = 0) => { const o = new T.Mesh(from ? new T.RingGeometry(from, r, 96) : new T.CircleGeometry(r, 96), flat(c)); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); scene.add(o); return o; };
  disc(60, 0x141516, -.9); disc(R + .5, 0x34383a, 0); disc(R - .7, 0x3d4143, .004); disc(9.1, 0x505557, .008, 0, 0, 8.9); disc(8.9, 0x424648, .006);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, o = new T.Mesh(new T.PlaneGeometry(.12, 5), flat(0x4a4e50)); o.rotation.set(-Math.PI / 2, 0, a); o.position.set(Math.sin(a) * 12.6, .01, Math.cos(a) * 12.6); scene.add(o); }
  const drum = (x, z, r, h, top, side, rim) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 56), [shaded(side), flat(top), flat(top)]); o.position.set(x, h / 2, z); scene.add(o); disc(r, rim, h + .004, x, z, r - .12); const sh = new T.Mesh(new T.CircleGeometry(r * 1.12, 40), new T.MeshBasicMaterial({ color: 0x0b0c0d, transparent: true, opacity: .35, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x + .28, .016, z + .2); scene.add(sh); };
  for (const b of BLOCKS) if (b.r > 3) { drum(b.x, b.z, b.r, b.h, 0x5d6264, 0x2b2e30, 0xc9b79a); disc(1.5, 0xc9b79a, b.h + .006, 0, 0, 1.4); } else if (b.h > 2) drum(b.x, b.z, b.r, 2.5, 0x7b8082, 0x44494b, 0xa9aba6); else drum(b.x, b.z, b.r, b.h, 0x8a7a66, 0x54493d, 0xb7a48b);
  const wall = new T.Mesh(new T.CylinderGeometry(R + .5, R + .5, 1.1, 96, 1, true), new T.MeshBasicMaterial({ color: 0x232628, side: T.BackSide })); wall.position.y = .55; scene.add(wall); disc(R + 1, 0x5d6264, 1.1, 0, 0, R + .5); stands(scene, disc); const outer = new T.Mesh(new T.CylinderGeometry(R + 1, R + 1, 2, 96, 1, true), flat(0x232628)); outer.position.y = .1; scene.add(outer);
}
// One spectator: shoulders, head and two ears in a single geometry
function spectator() {
  const at = [], tone = [];
  for (const [r, x, y, sx, sy, shade] of [[.5, 0, .1, 1, .8, .62], [.33, 0, .78, 1, .95, 1], [.13, -.24, 1.05, 1, 1.1, .85], [.13, .24, 1.05, 1, 1.1, .85]]) {
    const g = new T.SphereGeometry(r, r > .2 ? 14 : 8, r > .2 ? 10 : 6).toNonIndexed().scale(sx, sy, .8).translate(x, y, 0), p = g.attributes.position.array;
    for (let i = 0; i < p.length; i++) { at.push(p[i]); tone.push(shade); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('color', new T.Float32BufferAttribute(tone, 3)); return g;
}
// Rows of spectators, so there is something behind the wall in first person
function stands(scene, disc) {
  const rows = 4, per = 74, crowd = new T.InstancedMesh(spectator(), new T.MeshBasicMaterial({ vertexColors: true }), rows * per), at = new T.Object3D(), tint = new T.Color(), tones = [0x4b5052, 0x575c5e, 0x3f4446, 0x6a6256, 0x55604f, 0x645049]; let n = 0;
  for (let i = 0; i < rows; i++) {
    const r = R + 1 + i * 1.9, y = 1.1 + i * 1.15, riser = new T.Mesh(new T.CylinderGeometry(r + 1.9, r + 1.9, 1.15, 96, 1, true), new T.MeshBasicMaterial({ color: [0x2a2d2f, 0x25282a, 0x202325, 0x1b1d1f][i], side: T.BackSide })); riser.position.y = y + .575; scene.add(riser); disc(r + 1.9, [0x303436, 0x2b2e30, 0x25282a, 0x1f2224][i], y, 0, 0, r);
    for (let j = 0; j < per; j++) { const a = (j + (i % 2) / 2 + Math.sin(j * 7.3 + i) * .18) / per * TAU; at.position.set(Math.sin(a) * (r + 1), y + .1 + Math.sin(j * 3.7 + i * 2) * .09, Math.cos(a) * (r + 1)); at.rotation.y = a; at.updateMatrix(); crowd.setMatrixAt(n, at.matrix); crowd.setColorAt(n++, tint.setHex(tones[(j * 5 + i * 3 + (j >> 2)) % tones.length]).multiplyScalar(1 - i * .13)); }
  }
  scene.add(crowd);
}
// side walls: lighter on the left where the light comes from
const shaded = c => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(c).convertLinearToSRGB() } }, vertexShader: 'varying vec3 n; void main(){ n=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; varying vec3 n; void main(){ gl_FragColor=vec4(c*(1.+.35*smoothstep(-.2,.2,-n.x*.8+n.z*.3)),1.); }' });
