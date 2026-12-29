import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  calculateAerodynamicDrag,
  calculateHorsepower,
  calculateTrail,
  sanitizeLocalData,
} from "../src/lib/riderData.js";
import { toolkitGroups, toolkitLinks } from "../src/toolkitLinks.js";

test("local browser data never retains a legacy plaintext password", () => {
  const legacy = { user: { username: "Rider", password: "unsafe" }, authenticated: true };
  assert.deepEqual(sanitizeLocalData(legacy), { user: { username: "Rider" }, authenticated: true });
  assert.equal(legacy.user.password, "unsafe");
});

test("engineering calculators validate inputs and return expected values", () => {
  assert.ok(Math.abs(calculateHorsepower(100, 7000) - 98.218) < 0.001);
  assert.equal(calculateHorsepower(-1, 7000), null);
  assert.ok(Math.abs(calculateTrail(25, 300, 40) - 516.3) < 1);
  assert.equal(calculateTrail(90, 300, 40), null);
  assert.deepEqual(calculateAerodynamicDrag(0, 0.45, 200), { force: 0, powerKw: 0, acceleration: 0 });
  assert.equal(calculateAerodynamicDrag(100, 0.45, 0), null);
});

test("toolkit groups cover every navigable section and anchor", async () => {
  const links = toolkitGroups.flatMap(([, items]) => items);
  assert.equal(links.length, toolkitLinks.length);
  assert.equal(new Set(links.map(([id]) => id)).size, links.length);
  assert.deepEqual(links.map(([id]) => id).sort(), toolkitLinks.map(([id]) => id).sort());

  const featureSource = await readFile(new URL("../src/Features.jsx", import.meta.url), "utf8");
  const anchors = [...featureSource.matchAll(/<Panel id="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(links.map(([id]) => id).sort(), anchors.sort());
});
