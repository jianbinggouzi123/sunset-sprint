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
