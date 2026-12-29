import { garage, mods, cup, award, standings, upgrade } from './cup.js';
import { carImage } from './car.js';
import { race, tick, tracks, step, curve } from './race.js';
import { resize, draw } from './scene.js';
const $ = (id) => document.getElementById(id),
  c = $('road').getContext('2d'),
  box = $('sheet');
let id = 0,
  r,
  state = 'ready',
  hold = {},
  before,
  countdown,
  prev = 0,
  acc = 0,
  message = 0;
let sound = true,
  audio,
  engine,
  amp;
function format(t) {
  const cs = Math.round(t * 100);
  return Math.floor(cs / 6000) + ':' + ((cs % 6000) / 100).toFixed(2).padStart(5, '0');
}
const read = (i) => {
  try {
    return Number(localStorage.getItem('sunset.best.' + i));
  } catch {
    return 0;
  }
};
let car = 0,
  series = null,
  ghostOn = true;
try {
  const n = Number(localStorage.getItem('sprint.car'));
  if (Number.isInteger(n) && garage[n]) car = n;
  ghostOn = localStorage.getItem('sprint.ghost') !== 'off';
} catch {}
const ghostKey = () => 'sprint.ghost.' + id;
function bestGhost() {
  try {
    const samples = JSON.parse(localStorage.getItem(ghostKey()));
    if (!Array.isArray(samples) || samples.length > 5000) return [];
    return samples.every(
      (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && Math.abs(p[1]) <= 1,
    )
      ? samples
      : [];
  } catch {
    return [];
  }
}
function motor() {
  if (!sound || !window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    engine = audio.createOscillator();
    amp = audio.createGain();
    engine.type = 'triangle';
    amp.gain.value = 0;
    engine.connect(amp);
    amp.connect(audio.destination);
    engine.start();
  }
  if (audio.state === 'suspended') audio.resume();
}
function tone(freq, end, duration) {
  if (!audio || !sound) return;
  const at = audio.currentTime,
    o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(end, at + duration);
  g.gain.value = 0.115;
  g.gain.exponentialRampToValueAtTime(0.001, at + duration);
  o.connect(g);
  g.connect(audio.destination);
  o.start();
  o.stop(at + duration);
}
function select(n, keep = false) {
  if (!keep) series = null;
  box.close();
  id = (n + tracks.length) % tracks.length;
  r = race(id, car, series?.upgrades, !!series);
  $('garage').innerHTML = '<small>车库</small>' + garage[car].name;
  if (ghostOn && !series) r.ghost = bestGhost();
  state = 'ready';
  hold = {};
  message = 0;
  for (let query of ['#title', '#track', '#cover', 'footer']) document.querySelector(query).hidden = false;
  $('dash').hidden = $('rank').hidden = $('stop').hidden = true;
  $('name').textContent = r.track.name;
  $('length').textContent = '0' + (id + 1) + '　/　' + (r.track.length / 1000).toFixed(1) + ' KM';
  resize(c.canvas, id);
  draw(c, r, 0);
}
function start() {
  if (state !== 'ready') select(id, true);
  motor();
  state = 'count';
  countdown = 2.2;
  acc = 0;
  hold = {};
  message = 0;
  for (let query of ['#title', '#track', '#cover', 'footer']) document.querySelector(query).hidden = true;
  $('dash').hidden = $('rank').hidden = $('stop').hidden = false;
  $('message').textContent = '';
  hud();
}
function say(msg) {
  message = 1.1;
  $('message').textContent = msg;
}
function hud() {
  $('skills').textContent = [
    series ? '锦标赛 ' + (id + 1) + '/3' : '',
    r.drafting ? '尾流充能' : '',
    r.chain ? '完美门 ×' + r.chain : '',
    r.ghost.length ? '影车挑战' : '',
  ]
    .filter(Boolean)
    .join('　');
  $('position').textContent = r.place;
  $('speed').textContent = Math.round(r.speed * 3.6);
  $('distance').textContent = (r.z / 1000).toFixed(2) + ' / ' + (r.track.length / 1000).toFixed(1) + ' KM';
  $('clock').textContent = format(r.time);
  $('tank').style.width = r.boost + '%';
  $('done').style.width = (100 * r.z) / r.track.length + '%';
  $('message').className = state === 'count' ? 'count' : '';
}
function modal(title, info, buttons) {
  box.innerHTML = '<h2>' + title + '</h2>' + info;
  for (const [name, fn, cls] of buttons) {
    const b = document.createElement('button');
    b.className = cls || '';
    b.innerHTML = name;
    b.onclick = () => {
      box.close();
      fn();
    };
    box.append(b);
  }
  box.showModal();
  hold = {};
}
function finish() {
  state = 'finish';
  if (series) {
    award(series, r);
    const table = standings(series),
      rank = table.findIndex((s) => !s.i) + 1,
      last = id === tracks.length - 1;
    const rows = table
      .map(
        (s, i) =>
          '<div class="row ' +
          (!s.i ? 'me' : '') +
          '"><span>' +
          (i + 1) +
          '　' +
          s.name +
          '</span><span>本站第 ' +
          s.places.at(-1) +
          ' 名</span><b>' +
          s.score +
          ' 分</b></div>',
      )
      .join('');
    if (last)
      try {
        const old = Number(localStorage.getItem('sprint.cup')) || 0;
        localStorage.setItem('sprint.cup', Math.max(old, series.scores[0].score));
      } catch {}
    tone(350, 960, 0.7);
    modal(
      last
        ? rank === 1
          ? '赛季总冠军'
          : '赛季总榜 · 第 ' + rank + ' 名'
        : '第 ' + (id + 1) + ' 站 · 积分榜',
      '<p>' + r.track.name + '　' + format(r.time) + '　穿门 ' + r.perfect + ' 次</p>' + rows,
      last
        ? [
            ['再战一季', newCup, 'hot'],
            ['返回首页', () => select(0)],
          ]
        : [
            ['进站改装', pit, 'hot'],
            ['退出锦标赛', () => select(id)],
          ],
    );
    return;
  }
  const best = read(id),
    record = !best || r.time < best;
  if (record)
    try {
      localStorage.setItem('sunset.best.' + id, r.time);
      localStorage.setItem(ghostKey(), JSON.stringify(r.split));
    } catch {}
  tone(350, 960, 0.7);
  modal(
    r.place === 1 ? '冠军冲线' : '第 ' + r.place + ' 名冲线',
    '<p>' +
      r.track.name +
      '　' +
      format(r.time) +
      '<br>极速 ' +
      Math.round(r.top * 3.6) +
      ' km/h　氮气补给 ' +
      r.pickups +
      ' 次<br>穿门 ' +
      r.perfect +
      ' 次 · 最高连击 ' +
      r.bestChain +
      ' · 碰撞 ' +
      r.hits +
      ' 次<br>' +
      (record ? '刷新个人纪录' : '最佳成绩 ' + format(best)) +
      '</p>',
    [
      ['再跑一次', start, 'hot'],
      ['下一条赛道', () => select(id + 1)],
      ['返回首页', () => select(id)],
    ],
  );
}
function resume() {
  state = before;
  prev = performance.now();
}
function pause(help = false) {
  if (box.open || state === 'finish') return;
  before = state;
  state = 'pause';
  const manual =
    '<p>自动油门，超越五台对手抢先冲线。<br>按 A / D 或左右方向键转向，S 刹车。<br>长按空格使用氮气，收集蓝色闪电补充。<br>弯道会向外侧推车，提前转向或减速。<br>黄门连穿可延长冲刺，撞车或漏门会断连。<br>在对手车后 4.5 至 28 米内跟车积攒氮气。<br>手机使用屏幕按钮，按 P 或 Esc 暂停。</p>';
  const opts = [[before === 'ready' ? '知道了' : '继续比赛', resume, 'hot']];
  if (before !== 'ready') opts.push(['重新开始', start], ['返回首页', () => select(id)]);
  modal(help ? '驾驶指南' : '比赛暂停', manual, opts);
}
box.oncancel = (e) => {
  e.preventDefault();
  box.close();
  if (state === 'pause') resume();
  else select(id);
};
$('prev').onclick = () => select(id - 1);
$('next').onclick = () => select(id + 1);
$('select').onclick = () => {
  before = state;
  state = 'pause';
  const choices = tracks.map((tr, i) => [
    tr.name + '<small>' + (read(i) ? format(read(i)) : '暂无纪录') + '</small>',
    () => select(i),
    'option',
  ]);
  modal('赛道选择', '', choices.concat([['返回', resume]]));
};
function visitGarage() {
  state = 'garage';
  modal(
    '车库 · 选择座驾',
    '<p>不同底盘影响起步、转弯和氮气续航。</p>',
    garage
      .map((m, i) => [
        '<canvas width="220" height="112"></canvas><span>' +
          m.name +
          (i === car ? ' ✓' : '') +
          '<small>' +
          m.desc +
          '<br>极速 ' +
          Math.round(m.top * 3.6) +
          ' · 氮气 ' +
          Math.round(m.boost * 3.6) +
          ' km/h</small></span>',
        () => {
          car = i;
          try {
            localStorage.setItem('sprint.car', car);
          } catch {}
          select(id);
        },
        'option ride' + (i === car ? ' chosen' : ''),
      ])
      .concat([
        [
          '最佳影车 · ' + (ghostOn ? '已开启' : '已关闭'),
          () => {
            ghostOn = !ghostOn;
            try {
              localStorage.setItem('sprint.ghost', ghostOn ? 'on' : 'off');
            } catch {}
            select(id);
            visitGarage();
          },
        ],
        ['返回', () => select(id)],
      ]),
  );
  box
    .querySelectorAll('canvas')
    .forEach((canvas, i) => canvas.getContext('2d').drawImage(carImage(garage[i].skin), 0, 0, 220, 112));
}
function newCup() {
  series = cup(car);
  select(0, true);
  start();
}
function pit() {
  state = 'pit';
  modal(
    '维修站 · 选择改装',
    '<p>每项限选一次，生效至本赛季结束。<br>下一站　' + tracks[id + 1].name + '</p>',
    mods
      .filter((m) => !series.upgrades.includes(m.code))
      .map((m) => [
        '<b>' + m.name + '</b><small>' + m.effect + '</small>',
        () => {
          upgrade(series, m.code);
          select(id + 1, true);
          start();
        },
        'option spec',
      ]),
  );
}
$('garage').onclick = visitGarage;
$('champ').onclick = () => {
  state = 'cup';
  let best = 0;
  try {
    best = Number(localStorage.getItem('sprint.cup')) || 0;
  } catch {}
  modal(
    '落日锦标赛',
    '<p>驾驶 ' +
      garage[car].name +
      '，连续完成三场比赛。<br>按名次获得 10 / 7 / 5 / 3 / 2 / 1 分。<br>两站之间选择一次改装。<br>同分时以最近一站的名次决定胜负。<br>退出或刷新将结束本次赛季。</p><p>个人最高积分　' +
      best +
      ' / 30</p>',
    [
      ['开始赛季', newCup, 'hot'],
      ['返回', () => select(id)],
    ],
  );
};
$('start').onclick = start;
$('stop').onclick = () => pause();
$('instructions').onclick = () => pause(true);
$('volume').onclick = () => {
  sound = !sound;
  $('volume')
    .querySelector('use')
    .setAttribute('href', sound ? '#sound' : '#mute');
  if (sound) {
    motor();
    tone(450, 690, 0.17);
  }
};
const map = {
  KeyA: 'left',
  KeyD: 'right',
  KeyS: 'brake',
  ArrowDown: 'brake',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Space: 'boost',
  ShiftLeft: 'boost',
};
addEventListener('keydown', (e) => {
  if (box.open) return;
  if (e.code in map || e.code === 'Enter') e.preventDefault();
  if (state === 'ready') {
    if (e.repeat) return;
    if (e.code === 'Enter' || e.code === 'Space') start();
    if (e.code === 'ArrowLeft') select(id - 1);
    if (e.code === 'ArrowRight') select(id + 1);
    return;
  }
  if (['Escape', 'KeyP'].includes(e.code) && !e.repeat) pause();
  if (map[e.code]) hold[map[e.code]] = true;
});
addEventListener('keyup', (e) => {
  if (map[e.code]) hold[map[e.code]] = false;
});
for (let action of new Set(Object.values(map))) {
  const b = $(action);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    hold[action] = true;
  };
  b.onlostpointercapture = b.onpointercancel = b.onpointerup = () => (hold[action] = false);
}
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => {
  if (['live', 'count'].includes(state)) pause();
});
addEventListener('resize', () => {
  resize(c.canvas, id);
  draw(c, r, performance.now() / 1000);
});
function frame(now) {
  const elapsed = Math.min(0.1, (now - prev) / 1000);
  prev = now;
  if (state === 'count') {
    countdown -= elapsed;
    const n = String(Math.ceil(countdown / 0.75));
    if (countdown <= 0) {
      state = 'live';
      tone(685, 980, 0.45);
      say('出发！');
    } else if (n !== $('message').textContent) {
      $('message').textContent = n;
      tone(420, 420, 0.16);
    }
  }
  if (state === 'live') {
    let perfect = r.perfect,
      pickup = r.pickups,
      hit = r.hits;
    acc += elapsed;
    while (acc >= step && !r.done) {
      tick(r, hold);
      acc -= step;
    }
    if (r.pickups > pickup) {
      say('氮气补给');
      tone(550, 1200, 0.27);
    }
    if (r.perfect > perfect) {
      say('穿门加速 ×' + r.chain);
      tone(750, 1450, 0.24);
    }
    if (r.hits > hit) {
      say('碰撞减速');
      tone(130, 28, 0.28);
    }
    message -= elapsed;
    if (message <= 0) {
      const bend = curve(r.track, r.z + 60);
      $('message').textContent = Math.abs(bend) > 0.67 ? (bend > 0 ? '右弯  ››' : '‹‹  左弯') : '';
    }
    if (r.done) finish();
  }
  if (amp) {
    amp.gain.setTargetAtTime(state === 'live' && sound ? 0.066 : 0, audio.currentTime, 0.03);
    engine.frequency.setTargetAtTime(52 + r.speed * 1.64 + (r.boosting ? 44 : 0), audio.currentTime, 0.05);
  }
  if (state === 'live' || state === 'count' || state === 'finish') {
    hud();
    draw(c, r, now / 1000);
  }
  requestAnimationFrame(frame);
}
select(0);
if (new URLSearchParams(location.search).get('mode') === 'cup') $('champ').click();
requestAnimationFrame(frame);
