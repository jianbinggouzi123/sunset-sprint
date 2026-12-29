import { curve, clamp, tracks } from './race.js';
import { carImage } from './car.js';
const cars = Array.from({ length: 6 }, (_, i) => carImage(i));
const tau = Math.PI * 2;
function gradient(c, y, Y, ...colors) {
  const g = c.createLinearGradient(0, y, 0, Y);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function poly(c, col, ...coords) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
  c.closePath();
  c.fill();
}
function palm() {
  const img = document.createElement('canvas');
  img.width = 380;
  img.height = 500;
  const c = img.getContext('2d');
  c.translate(186, 495);
  const pal = '#180f36';
  c.fillStyle = pal;
  c.fill(new Path2D('M-18 0Q-20 -167 12 -345L22 -345Q0 -165 18 0Z'));
  c.translate(16, -341);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate(-1.44 + i * 0.49 + 0.08 * side);
      const k = 0.76 + Math.sin(i * 0.7) * 0.26;
      c.scale(k, k);
      c.fillStyle = i % 2 ? pal : '#20113f';
      c.fill(
        new Path2D(
          'M0 0 Q56 -77 130 -36L155 -18L132 -22L165 -5L184 23Q159 2 125 -2L134 10L112 -5L92 -6L105 8L81 -6L68 -4L83 10L57 -6L42 -4L50 6L31 -2Z',
        ),
      );
      c.restore();
    }
    c.restore();
  }
  return img;
}
const tree = palm();
let w, h, road, sky, Y, ratio, theme;
function makeSky() {
  const img = document.createElement('canvas');
  img.width = w * ratio;
  img.height = (Y + 4) * ratio;
  const c = img.getContext('2d');
  c.scale(ratio, ratio);
  const rect = (x, y, width, height, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, width, height);
  };
  let seed = 747;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const center = w / 2,
    R = Math.min(Y * 0.35, w * 0.236),
    sy = Y - R * 0.98;
  rect(0, 0, w, Y + 6, gradient(c, 0, Y, '#261454', '#6e2ea0', '#eb558b', '#ff895e', '#ffce76'));
  for (let i = 0; i < 165; i++) rect(w * rand(), rand() * Y * 0.52, 1.1, 1.1, '#ffdfff99');
  for (let i = 0; i < 35; i++) {
    const x = w * rand(),
      y = Y * (0.23 + 0.54 * rand()),
      L = rand() * w * 0.22;
    poly(
      c,
      '#ffb58442',
      x,
      y,
      x + L * 0.26,
      y - 2 - rand() * 4,
      x + L,
      y - 2,
      x + L * 0.45,
      y + 1,
      x - L * 0.47,
      y + 1,
    );
  }
  c.save();
  c.translate(center, sy);
  const glow = c.createRadialGradient(0, 0, R * 0.7, 0, 0, R * 2.35);
  glow.addColorStop(0, '#ffcf61df');
  glow.addColorStop(1, '#ff7d3700');
  rect(-3 * R, -3 * R, 6 * R, 6 * R, glow);
  c.beginPath();
  c.arc(0, 0, R, 0, tau);
  c.clip();
  const col = gradient(c, -R, R, '#fffeca', '#ffed6e', '#ff9b58', '#ff4f87');
  rect(-R, -R, 2 * R, R * 0.95, col);
  for (let i = 0; i < 8; i++) rect(-R, (-0.03 + i * 0.144) * R, 2 * R, (0.125 - i * 0.011) * R, col);
  c.restore();
  for (let l = 0; l < 3; l++) {
    let last = Y;
    const k = Math.max(24, w * 0.036);
    for (let x = -k; x < w + k; x += k) {
      const y = Y - Y * (0.06 + 0.33 * rand()) * (1 - l * 0.18) * (0.34 + Math.abs(x - center) / center);
      poly(c, ['#bb4977', '#723878', '#442163'][l], x - k - 1, Y + 5, x - k - 1, last, x, y, x, Y + 5);
      poly(c, '#ff997c39', x - k, last, x, y, x - k * 0.31, y + 20);
      last = y;
    }
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -10; x < w; ) {
      const bw = Y * (0.033 + rand() * 0.104),
        d = Math.abs(x - center) / center;
      const bh = Y * (0.042 + (0.12 + rand() ** 2 * 0.46) * d) * (1 - layer * 0.18);
      const y = Y - bh,
        col = layer ? '#1d1743' : '#512669';
      rect(x, y, bw, bh + 5, col);
      if (rand() > 0.47) rect(x + bw * 0.2, y - bw * 0.22, bw * 0.58, bw * 0.34, col);
      if (rand() > 0.55) {
        rect(x + bw / 2, y - bw, bw * 0.045, bw * 1.1, col);
        rect(x + bw / 2, y - bw, 2, 2, '#ff636a');
      }
      rect(x + (x > center ? 0 : bw - 2.5), y, 2.5, bh, rand() > 0.5 ? '#ef50a0' : '#975cf5');
      for (let a = x + 4; a < x + bw - 4; a += 5)
        for (let b = y + 6; b < Y; b += 7)
          if (rand() > 0.6) rect(a, b, 3, 2, rand() > 0.5 ? '#efa875' : '#ba68ce');
      x += bw + rand() * 7;
    }
  }
  return img;
}
export function resize(canvas, id) {
  w = innerWidth;
  h = innerHeight;
  Y = h * (w < h ? 0.39 : 0.41);
  ratio = Math.min(2, devicePixelRatio, Math.sqrt(2250000 / (w * h)));
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  road = Math.min(h * 0.86, w * (h > w ? 0.76 : 0.51));
  theme = id;
  sky = makeSky();
  if (id) {
    const ctx = sky.getContext('2d');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = 'hue-rotate(' + tracks[id].hue + 'deg)';
    ctx.drawImage(sky, 0, 0);
    ctx.restore();
  }
}
export function draw(c, r, time) {
  if (theme !== r.id) resize(c.canvas, r.id);
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  const turn = curve(r.track, r.z),
    height = h * (w < h ? 0.365 : 0.39);
  if (r.shaking) c.translate(Math.cos(time * 138) * r.shaking * 12, Math.sin(time * 117) * r.shaking * 11);
  c.drawImage(sky, 0, 0, w, Y + 4);
  c.fillStyle = gradient(c, Y, h, '#e57491', '#492165', '#251742', '#130d2f');
  c.fillRect(0, Y + 3, w, h);
  const project = (z, x = 0) => {
    const p = 13 / (13 + z);
    const bend = turn * clamp(z / 65, 0, 1.22) * (1 - p) * 0.79;
    return { x: w / 2 + road * (bend + (x - r.x * 0.72) * p), y: Y + height * p, p, b: p * road };
  };
  const seg = (a, b, l, u, color) =>
    poly(
      c,
      color,
      a.x + a.b * l,
      a.y,
      a.x + a.b * u,
      a.y,
      b.x + b.b * u,
      b.y + 0.7,
      b.x + b.b * l,
      b.y + 0.7,
    );
  const base = Math.floor(r.z / 3.7);
  const asphalt = gradient(c, Y, h, '#b87099', '#614576', '#34305c', '#262346', '#1d1937');
  const sheen = c.createLinearGradient(w * 0.25, 0, w * 0.75, 0);
  sheen.addColorStop(0, '#ffa08a00');
  sheen.addColorStop(0.5, '#ffa98d48');
  sheen.addColorStop(1, '#ffa08a00');
  const items = [];
  for (let i = base + 107; i >= base - 2; i--) {
    const z = i * 3.7 - r.z;
    const a = project(z + 3.7),
      b = project(Math.max(z, -4.72));
    const stripe = i % 2 === 0;
    if (b.y < a.y) continue;
    seg(a, b, -1.08, 1.08, stripe ? '#ec4c83' : '#fff0cb');
    seg(a, b, -1, 1, asphalt);
    seg(a, b, -0.97, 0.97, sheen);
    if (stripe) seg(a, b, -1, 1, '#ae8df608');
    for (let side of [-1, 1]) {
      for (const line of [0.935, 0.96]) seg(a, b, line * side, (line + 0.013) * side, '#fee5d7');
      if (((i % 4) + 4) % 4 < 2) seg(a, b, 0.314 * side, 0.342 * side, '#fbebee');
      if (i % 3 === 0) seg(a, b, 1.19 * side, 3.5 * side, '#ef58d925');
      const f = side * 1.23;
      const edge = (m, n, col) =>
        poly(
          c,
          col,
          a.x + f * a.b,
          a.y - a.b * m,
          a.x + f * a.b,
          a.y - a.b * n,
          b.x + f * b.b,
          b.y - b.b * n + 1,
          b.x + f * b.b,
          b.y - b.b * m + 1,
        );
      edge(0.021, 0.114, '#241735');
      edge(0.088, 0.11, '#ff6397');
      edge(0.017, 0.035, '#d04491');
      edge(0.11, 0.119, '#ffd7a1');
      if (i % 2 === 0) edge(0.04, 0.084, '#543064');
      if (i % 4 === 0) items.push({ z, x: side * 1.6, type: 'tree', side });
      if ((i + 1) % 7 === 0 && Math.abs(turn) > 0.19 && side * turn < 0)
        items.push({ z, x: side * 1.172, type: 'board', side });
    }
  }
  // 计时门的发光路面和两侧标杆共用同一投影。
  for (const gate of r.gates) {
    const z = gate.z - r.z;
    if (gate.used || z > 240) continue;
    const x = gate.x;
    for (let j = 0; j < 4; j++) {
      const a = project(z + 1 + j * 1.4, x),
        b = project(z + j * 1.4, x);
      seg(a, b, -0.242, 0.242, '#ffcf3b8c');
      poly(
        c,
        '#fff4a0',
        a.x,
        a.y,
        b.x + b.b * 0.17,
        b.y,
        b.x + b.b * 0.09,
        b.y,
        a.x,
        a.y + 0.45 * (b.y - a.y),
        b.x - b.b * 0.09,
        b.y,
        b.x - b.b * 0.17,
        b.y,
      );
    }
    items.push({ x, z, type: 'gate' });
  }
  const finish = r.track.length - r.z;
  if (finish < 250) {
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 3; j++)
        seg(
          project(finish + j * 1.3 + 1.3),
          project(finish + j * 1.3),
          i / 6 - 1,
          (i + 1) / 6 - 1,
          (i + j) % 2 ? '#ffffe9' : '#171525',
        );
  }
  if (r.z < 5)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 2; j++) {
        const z = 0.85 - r.z + j * 1.15;
        seg(
          project(z + 1.15),
          project(z),
          i / 6 - 1,
          (i + 1) / 6 - 1,
          (i + j) % 2 ? '#ffe6df99' : '#201631b0',
        );
      }
  for (const o of r.opponents) items.push({ type: 'car', id: o.id + 1, x: o.x, z: o.z - r.z });
  for (const n of r.cells) if (!n.got) items.push({ type: 'cell', x: n.x, z: n.z - r.z });
  if (r.ghost.length) {
    const j = Math.floor((r.frames - 1) / 12),
      a = r.ghost[j],
      b = r.ghost[j + 1];
    if (a && b) {
      const t = ((r.frames - 1) % 12) / 12;
      const z = a[0] + (b[0] - a[0]) * t - r.z;
      if (z > 3) items.push({ z, x: a[1] + (b[1] - a[1]) * t, type: 'ghost' });
    }
  }
  items.push({ type: 'car', id: 0, x: r.x, z: 0 });
  function vehicle(p, id) {
    let size = p.b * 0.412;
    if (!id) {
      c.translate(p.x, p.y);
      c.rotate(0.022 * r.steer);
      c.transform(1, 0, 0.14 * r.steer, 1, 0, 0);
      if (r.boosting || r.launch > 0)
        for (const sign of [-1, 1]) {
          const x = size * 0.31 * sign,
            y = -size * 0.077,
            L = size * (0.18 + 0.06 * Math.sin(time * 66));
          c.shadowBlur = 18;
          c.shadowColor = '#1afbff';
          poly(c, '#44ceff', x - size * 0.064, y, x + size * 0.064, y, x, y + L);
          poly(c, '#ebffff', x - size * 0.04, y, x + size * 0.04, y, x, y + L * 0.78);
          c.shadowBlur = 0;
        }
    } else c.translate(p.x, p.y);
    const skin = id === 0 ? r.model.skin : id === r.model.skin ? 0 : id;
    c.drawImage(cars[skin], -size * 0.5, (-size * 225) / 440, size, (size * 235) / 440);
  }
  for (const item of items.sort((a, b) => b.z - a.z)) {
    if (item.z < -4.8 || item.z > 370) continue;
    const p = project(item.z, item.x);
    if (p.x < -p.b || p.x > w + p.b) continue;
    c.save();
    if (item.type === 'gate') {
      c.translate(p.x, p.y);
      c.scale(p.b, p.b);
      for (const sign of [-1, 1]) {
        c.fillStyle = '#32192f';
        c.fillRect(sign * 0.245 - 0.015, -0.18, 0.03, 0.18);
        c.fillStyle = '#ffdf49';
        c.fillRect(sign * 0.245 - 0.012, -0.18, 0.024, 0.13);
        c.fillStyle = '#fffed0';
        c.fillRect(sign * 0.245 - 0.012, -0.18, 0.024, 0.04);
      }
    } else if (item.type === 'ghost') {
      c.globalAlpha = 0.31;
      c.translate(p.x, p.y);
      c.drawImage(cars[3], -p.b * 0.206, -p.b * 0.21, p.b * 0.412, p.b * 0.22);
    } else if (item.type === 'tree') {
      c.translate(p.x, p.y);
      c.scale(item.side, 1);
      c.drawImage(tree, -p.b * 0.51, -p.b * 1.4, p.b * 1.064, p.b * 1.4);
    } else if (item.type === 'car') {
      c.globalAlpha = clamp(1 + item.z / 4.8, 0, 1);
      vehicle(p, item.id);
    } else if (item.type === 'board') {
      c.translate(p.x, p.y);
      c.scale(-item.side * p.b, p.b);
      c.fillStyle = '#130e2f';
      c.fillRect(-0.136, -0.39, 0.27, 0.23);
      for (let x of [-0.104, -0.006])
        poly(
          c,
          '#ffed72',
          x,
          -0.364,
          x + 0.062,
          -0.364,
          x + 0.135,
          -0.275,
          x + 0.062,
          -0.186,
          x,
          -0.186,
          x + 0.072,
          -0.275,
        );
    } else {
      c.translate(p.x, p.y - p.b * (0.11 + Math.cos(time * 3) * 0.018));
      c.scale(p.b * 0.106, p.b * 0.106);
      c.shadowColor = '#38eeff';
      c.shadowBlur = 8;
      poly(c, '#2adfff', 0, -1, 0.78, 0, 0, 1, -0.78, 0);
      poly(c, '#074a91', 0, -0.84, 0.64, 0, 0, 0.84, -0.64, 0);
      poly(c, '#fff', 0.16, -0.61, -0.36, 0.1, -0.05, 0.1, -0.18, 0.62, 0.4, -0.13, 0.08, -0.13);
    }
    c.restore();
  }
  if (r.id && r.speed > 0) {
    c.beginPath();
    c.strokeStyle = r.id === 1 ? '#d5d9ff36' : '#ecfff991';
    c.lineWidth = r.id === 1 ? 1.25 : 2.2;
    for (let i = 0; i < 125; i++) {
      const x = w * ((i * 0.618 + time * 0.022) % 1),
        y = h * ((i * 0.372 + time * (r.id === 1 ? 1.42 : 0.29)) % 1);
      c.moveTo(x, y);
      c.lineTo(x + (r.id === 1 ? -6 : 1), y + (r.id === 1 ? 15 : 2));
    }
    c.stroke();
  }
  if (r.boosting || r.launch > 0) {
    c.strokeStyle = '#9deaff7c';
    c.lineWidth = 1.8;
    for (let i = 0; i < 34; i++) {
      const x = (i % 2 ? 1 : -1) * w * (0.4 + ((i * 69) % 20) * 0.014),
        y = h * (((i * 47) % 121) / 100 - 0.36);
      const f = ((time * 2.1 + i * 0.233) % 1) * 0.64 + 0.56;
      c.beginPath();
      c.moveTo(w / 2 + x * f, Y + y * f);
      c.lineTo(w / 2 + x * (f + 0.17), Y + y * (f + 0.17));
      c.stroke();
    }
  }
}
