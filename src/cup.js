export const garage = [
  {
    name: '赤焰 GT',
    skin: 0,
    top: 66,
    boost: 92,
    accel: 14,
    grip: 1,
    drain: 21,
    desc: '均衡底盘 · 适合初次参赛',
  },
  {
    name: '冰隼 RS',
    skin: 1,
    top: 63,
    boost: 87,
    accel: 17,
    grip: 0.71,
    drain: 16,
    desc: '弯道稳定 · 氮气更耐用',
  },
  {
    name: '雷鸣 XR',
    skin: 2,
    top: 70,
    boost: 103,
    accel: 12,
    grip: 1.23,
    drain: 28,
    desc: '直线极速 · 更容易推向弯外',
  },
];
export const mods = [
  { name: '热熔胎', effect: '弯道外推力降低 24%', code: 'tyre' },
  { name: '增压器', effect: '普通与氮气极速均提高 14 km/h', code: 'engine' },
  { name: '回收系统', effect: '氮气消耗降低 25%，满氮起跑', code: 'tank' },
];
export function tuned(car, upgrades = []) {
  const model = { ...garage[car] };
  for (const part of upgrades) {
    if (part === 'tyre') model.grip *= 0.76;
    if (part === 'engine') {
      model.top += 4;
      model.boost += 4;
    }
    if (part === 'tank') model.drain *= 0.75;
  }
  return model;
}
export const names = ['你', '夏川', '阿澈', '蓝鲸', '雨燕', '洛克'];
export const points = [10, 7, 5, 3, 2, 1];
export function cup(car) {
  return {
    car,
    history: [],
    upgrades: [],
    scores: names.map((name, i) => ({ name, i, score: 0, places: [] })),
  };
}
export function award(series, r) {
  if (!r.done || r.id !== series.history.length || r.car !== series.car) return false;
  const order = [{ index: 0, z: r.z }, ...r.opponents.map((o) => ({ index: o.id + 1, z: o.z }))].sort(
    (a, b) => b.z - a.z,
  );
  order.forEach(({ index }, i) => {
    const driver = series.scores[index];
    driver.score += points[i];
    driver.places.push(i + 1);
  });
  series.history.push({ time: r.time, place: r.place });
  return true;
}
export function standings(series) {
  return [...series.scores].sort((a, b) => b.score - a.score || a.places.at(-1) - b.places.at(-1));
}
export function upgrade(series, code) {
  if (
    series.history.length > 2 ||
    series.upgrades.length + 1 !== series.history.length ||
    series.upgrades.includes(code) ||
    !mods.some((m) => m.code === code)
  )
    return false;
  series.upgrades.push(code);
  return true;
}
