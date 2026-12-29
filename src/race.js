import { tuned } from './cup.js';
export const tracks = [
  {
    name: '日落海岸',
    length: 3200,
    difficulty: 0,
    hue: 0,
    turns: [0, 0.55, -0.75, 0, 0.84, -0.38, 0.5, -0.85, 0, 0.65, -0.45, 0],
  },
  {
    name: '霓光城环',
    length: 4400,
    difficulty: 1,
    hue: 308,
    turns: [0, -0.78, 0.72, 1, -0.57, -0.9, 0.52, 0, -0.92, 0.95, -0.72, 0.67, 0.95, -0.88, 0],
  },
  {
    name: '极光天际',
    length: 5200,
    difficulty: 2,
    hue: 190,
    turns: [0, 0.8, -0.91, 0.84, -1, 0.75, -0.97, -0.6, 0.96, -0.94, 0.79, 0, 0.98, -1, 0.75, -0.89, 0.64, 0],
  },
];
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
export const step = 1 / 120;
export function curve(track, z) {
  const u = clamp(z / track.length, 0, 1) * (track.turns.length - 1),
    i = Math.floor(u);
  const t = u - i;
  return track.turns[i] + ((track.turns[i + 1] ?? 0) - track.turns[i]) * t * t * (3 - 2 * t);
}
export function race(id = 0, car = 0, upgrades = [], series = false) {
  const model = tuned(car, upgrades);
  const track = tracks[id];
  const opponents = [
    [-0.62, 9],
    [0.62, 14],
    [0.02, 27],
    [-0.61, 41],
    [0.63, 55],
  ].map(([x, z], i) => ({
    x,
    lane: x,
    z,
    id: i,
    speed: 0,
    top: 53.4 + i * 2.8 + id * 1.6 + (series ? 3 + Math.sin(i * 1.4 + id * 3) * 3.5 : 0),
    cool: 0,
  }));
  const cells = [];
  for (let z = 75, i = 0; z < track.length; z += 143, i++)
    cells.push({ x: [0, -0.6, 0.6, 0, 0.6, -0.6][(i + id) % 6], z });
  const gates = [];
  for (let z = 335, i = 0; z < track.length - 120; z += 372, i++)
    gates.push({ x: [-0.6, 0.6, 0, 0.6, -0.6, 0][(i * 5 + id) % 6], z, used: false });
  return {
    track,
    model,
    car,
    series,
    gates,
    chain: 0,
    bestChain: 0,
    perfect: 0,
    drafting: false,
    slip: 0,
    launch: 0,
    split: [],
    frames: 0,
    ghost: [],
    id,
    z: 0,
    x: 0,
    speed: 0,
    steer: 0,
    boost: upgrades.includes('tank') ? 100 : 65,
    time: 0,
    place: 6,
    opponents,
    cells,
    flash: 0,
    shaking: 0,
    drift: 0,
    hits: 0,
    pickups: 0,
    boosting: false,
    done: false,
    wall: 0,
    top: 0,
  };
}
export function tick(r, key) {
  if (r.done) return;
  const dt = step,
    drive = Number(!!key.right) - Number(!!key.left);
  r.time += dt;
  r.frames++;
  if (r.frames % 12 === 1) r.split.push([Math.round(r.z * 10) / 10, Math.round(r.x * 100) / 100]);
  r.launch = Math.max(0, r.launch - dt);
  r.drafting =
    r.speed >= 27 &&
    !key.brake &&
    r.opponents.some((o) => o.z - r.z > 4.5 && o.z - r.z < 28 && Math.abs(o.x - r.x) < 0.22);
  r.slip = clamp(r.slip + (r.drafting ? dt : -dt * 2), 0, 1);
  if (r.drafting) r.boost = Math.min(100, r.boost + dt * 7);
  const car = r.model;
  for (const prop of ['wall', 'flash', 'shaking']) r[prop] = Math.max(0, r[prop] - dt);
  r.boosting = !!key.boost && !key.brake && r.boost > 0 && r.speed > 10;
  if (r.boosting) r.boost = Math.max(0, r.boost - dt * car.drain);
  else if (!key.boost) r.boost = Math.min(100, r.boost + dt * 1.3);
  const target = key.brake ? 23 : r.boosting || r.launch > 0 ? car.boost : car.top + 5 * r.slip;
  r.speed += clamp(
    target - r.speed,
    -dt * (key.brake ? 37 : 15),
    dt * (r.boosting || r.launch > 0 ? 39 : car.accel),
  );
  r.steer += (drive - r.steer) * dt * 10;
  const turn = curve(r.track, r.z);
  r.drift = turn * (r.speed / 66) ** 2 * (0.57 + 0.1 * r.id) * car.grip;
  r.x += (r.steer * 1.53 - r.drift) * dt * Math.min(1, r.speed / 11);
  if (Math.abs(r.x) > 0.87) {
    r.x = Math.sign(r.x) * 0.87;
    if (!r.wall) {
      r.x *= 0.86;
      r.speed *= 0.68;
      r.shaking = 0.36;
      r.wall = 0.86;
      r.hits++;
      r.chain = 0;
    }
    r.speed = Math.max(0, r.speed - 9 * dt);
  }
  r.z += dt * r.speed;
  r.top = Math.max(r.speed, r.top);
  for (const o of r.opponents) {
    o.speed = Math.min(o.top, o.speed + dt * (11.4 + 0.22 * o.id));
    o.z += dt * o.speed;
    o.x = o.lane + 0.072 * Math.sin(r.time * 1.3 + o.id);
    o.cool -= dt;
    if (Math.abs(o.z - r.z) < 3.7 && Math.abs(o.x - r.x) < 0.36 && o.cool <= 0) {
      o.cool = 1.25;
      r.shaking = 0.48;
      r.hits++;
      r.chain = 0;
      r.x = clamp(o.x + (r.x < o.x ? -0.42 : 0.42), -0.85, 0.85);
      if (r.z <= o.z) r.speed *= 0.64;
      else o.speed *= 0.65;
    }
  }
  for (const item of r.cells) {
    if (!item.got && Math.abs(item.z - r.z) < 1.7 && Math.abs(item.x - r.x) < 0.29) {
      item.got = true;
      r.boost = Math.min(100, r.boost + 28);
      r.flash = 0.65;
      r.pickups++;
    }
  }
  for (const gate of r.gates) {
    if (gate.used || r.z < gate.z) continue;
    gate.used = true;
    if (Math.abs(r.x - gate.x) <= 0.245) {
      r.chain++;
      r.perfect++;
      r.bestChain = Math.max(r.bestChain, r.chain);
      r.launch = 0.58 + Math.min(4, r.chain) * 0.17;
      r.boost = Math.min(100, r.boost + 5);
    } else r.chain = 0;
  }
  r.place = 1 + r.opponents.filter((o) => o.z > r.z).length;
  if (r.z >= r.track.length) {
    r.z = r.track.length;
    r.done = true;
  }
}
