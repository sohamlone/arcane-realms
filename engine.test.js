import test from "node:test";
import assert from "node:assert/strict";
import {
  advance,
  empty,
  techniques,
  seals,
  recognize,
  poses,
  projectPalm,
} from "./engine.js";
test("synthetic landmarks for all seals, either hand order", () => {
  function hand(pose) {
    const points = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
    for (let i = 0; i < 4; i++) {
      points[6 + 4 * i].y = 0.3;
      points[8 + 4 * i].y = poses[pose][i] === "1" ? 0.45 : 0.21;
    }
    return points;
  }
  for (const [name, list] of Object.entries(seals))
    assert.equal(recognize(list.map(hand).reverse()).name, name);
});
for (const t of techniques)
  test(t.name + " casts on the last seal", () => {
    let s = empty;
    assert.equal(advance(s, t, { sign: "invalid" }, 1, 5), empty);
    t.steps.forEach((sign, i) => {
      s = advance(s, t, { sign }, i * 500, 5);
      assert.equal(s.active, i === t.steps.length - 1);
    });
  });
test("expired seals cannot finish the cast", () => {
  const t = techniques[0];
  const s = advance(empty, t, { sign: "Point" }, 100, 5);
  assert.equal(advance(s, t, { sign: "Palm" }, 5100, 5), empty);
});
test("palm tracks mirrored video with letterboxing and pillarboxing", () => {
  const hand = Array(21).fill({ x: 0.25, y: 0.25 });
  assert.deepEqual(projectPalm(hand, 4 / 3, 800, 480), {
    x: 560,
    y: 120,
    size: 0,
  });
  assert.deepEqual(projectPalm(hand, 4 / 3, 640, 600), {
    x: 480,
    y: 180,
    size: 0,
  });
});
import { throwDetector } from "./motion.js";
const sample = (x, pose = "Fist", depth = 0.14) => ({ x, y: 0.4, pose, depth });
function armed() {
  const update = throwDetector();
  for (let time = 0; time <= 350; time += 50) update(sample(0.4), time);
  return update;
}
test("fist and lateral release", () => {
  const update = armed();
  update(sample(0.49), 400);
  assert.equal(update(sample(0.61, "Palm"), 450).direction.x, 1);
});
test("forward release", () =>
  assert.equal(armed()(sample(0.4, "Palm", 0.21), 460).direction.x, 0));
test("no timer, drift, lost hand or reacquisition release", () => {
  const update = armed();
  for (let time = 400; time < 90000; time += 50)
    assert.ok(!update(sample(0.4 + 0.02 * Math.sin(time)), time).direction);
  assert.ok(!update(sample(0.4, "Palm"), 90000).direction);
  update(null, 90050);
  assert.ok(!update(sample(0.7, "Palm"), 90100).direction);
});
test("open hand alone never throws", () => {
  const update = throwDetector();
  for (let i = 0; i < 10; i++)
    assert.ok(!update(sample(i * 0.1, "Palm"), 50 * i).direction);
});
import { realms } from "./environment.js";
import { readFileSync } from "node:fs";
test("each technique has its own bundled WebP environment", () => {
  assert.equal(
    new Set(techniques.map((t) => realms[t.art])).size,
    techniques.length,
  );
  const files = techniques.map(({ art: id }) => {
    assert.ok(realms[id]);
    const image = readFileSync("public/realm-" + id + ".webp");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    return image.toString("base64");
  });
  assert.equal(new Set(files).size, techniques.length);
});
