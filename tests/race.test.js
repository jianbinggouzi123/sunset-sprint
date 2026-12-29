import { test } from 'node:test';
import assert from 'node:assert/strict';
import { race, tick, curve, tracks } from '../src/race.js';
for (const [id, track] of tracks.entries()) {
  test(track.name + '保持车道并用氮气可以夺冠', () => {
    const r = race(id);
    for (let i = 0; i < 18000 && !r.done; i++) {
      const x = r.x + r.steer * 0.08 - curve(r.track, r.z) * 0.075;
      tick(r, { left: x > 0.02, right: x < -0.02, boost: r.boost > 3 });
      assert.ok(r.boost >= 0 && r.boost <= 100 && Math.abs(r.x) <= 0.87);
    }
    assert.ok(r.done && r.place === 1 && r.pickups > 0 && r.top > 80);
    const atFinish = structuredClone(r);
    tick(r, {});
    assert.deepEqual(r, atFinish);
  });
  test(track.name + '无人操控时发生碰撞仍可驶离护栏', () => {
    const r = race(id);
    for (let i = 0; i < 30000 && !r.done; i++) tick(r, {});
    assert.ok(r.hits > 0 && r.done && r.place > 1);
  });
}
test('同一补给只收集一次', () => {
  const r = race();
  r.z = 75;
  r.speed = 1;
  tick(r, {});
  assert.equal(r.pickups, 1);
  tick(r, {});
  assert.equal(r.pickups, 1);
});

import { cup, award, standings, upgrade, tuned } from '../src/cup.js';
test('尾流有距离与横向限制，持续跟车比自然恢复更快', () => {
  const r = race();
  r.speed = 40;
  r.opponents = [{ ...r.opponents[0], lane: 0, x: 0, z: 14 }];
  tick(r, {});
  assert.ok(r.drafting && r.boost > 65.05);
  r.opponents[0].x = 0.6;
  tick(r, {});
  assert.ok(!r.drafting);
  r.opponents[0].z = r.z + 2;
  r.opponents[0].x = 0;
  tick(r, {});
  assert.ok(!r.drafting && r.hits === 1);
});
test('连续穿门延长冲刺，漏门清空连击', () => {
  const r = race();
  r.opponents = [];
  r.speed = 61;
  r.gates = [
    { x: 0, z: 0.1 },
    { x: 0, z: 0.9 },
    { x: 0.6, z: 1.3 },
  ];
  tick(r, {});
  const duration = r.launch;
  tick(r, {});
  assert.ok(r.launch > duration);
  tick(r, {});
  assert.deepEqual([r.chain, r.bestChain, r.perfect], [0, 2, 2]);
});
test('积分赛只结算一次，站间改装不能重复，三种车均可完赛夺冠', () => {
  for (let car = 0; car < 3; car++) {
    const series = cup(car);
    for (let i = 0; i < 3; i++) {
      const r = race(i, car, series.upgrades, true);
      assert.equal(award(series, r), false);
      for (let j = 0; j < 21000 && !r.done; j++) {
        const x = r.x + r.steer * 0.08 - curve(r.track, r.z) * 0.075;
        tick(r, { left: x > 0.02, right: x < -0.02, boost: r.boost > 3 });
      }
      assert.ok(award(series, r));
      assert.ok(!award(series, r));
      if (i < 2) {
        assert.ok(upgrade(series, ['engine', 'tyre'][i]));
        assert.ok(!upgrade(series, 'engine'));
      }
    }
    assert.equal(standings(series)[0].i, 0);
    assert.equal(
      series.scores.reduce((t, d) => t + d.score, 0),
      84,
    );
    assert.ok(tuned(car, series.upgrades).grip < tuned(car).grip);
  }
});
