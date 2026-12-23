import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { LOOPS_MANIFEST, getAllLoopNodes } from "../assets/shared/loops-manifest.js";

test("loops manifest enforces descending commit order inside trunk/branch tiers and strict hygiene", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const publicBundle = [
    fs.readFileSync(path.join(root, "index.html"), "utf8"),
    fs.readFileSync(path.join(root, "assets/shared/loops-manifest.js"), "utf8"),
    fs.readFileSync(path.join(root, "assets/shared/infotheory.js"), "utf8"),
    fs.readFileSync(path.join(root, "assets/d1/app.js"), "utf8"),
  ].join("\n");

  const forbidden = [
    /fly-brain-spectacles/i,
    /84\.8%/,
    /claude-flow/i,
    /\b(Naperville|Chicago|Chicagoland|Prenosis|BCBS|Fargate|Synchrony|Slalom|Outlier|Fermilab|UIUC|HackIllinois|CodePath|LaValle|PLTW)\b/i,
    /\b(water-powered|mechanic|TouchPad|sabbatical|Million Dollar|WHOOP|Oura|Muse EEG)\b/i,
    /\b(z0live-tv|hermes-room|launch-videos|civ-gamification|holotile-twin|shutter-sprout|aio-health)\b/i,
    /"(aio|shutter|home)"/i,
  ];
  for (const re of forbidden) {
    assert.doesNotMatch(publicBundle, re, `Public portfolio bundle leaked forbidden pattern ${re}`);
  }

  assert.equal(LOOPS_MANIFEST.loops.length, 4);
  const loopIds = new Set(LOOPS_MANIFEST.loops.map((l) => l.id));

  for (const s of LOOPS_MANIFEST.synergies) {
    assert.ok(loopIds.has(s.from), `Unknown synergy source ${s.from}`);
    assert.ok(loopIds.has(s.to), `Unknown synergy target ${s.to}`);
  }

  for (const loop of LOOPS_MANIFEST.loops) {
    assert.equal(loop.cycle.length, 4, `${loop.id} must have 4 closed-loop stages`);
    const trunks = loop.tree.filter((n) => n.tier === "trunk");
    assert.ok(trunks.length >= 3, `${loop.id} needs >=3 heavy trunk nodes`);
    for (let i = 1; i < trunks.length; i++) {
      assert.ok(
        trunks[i - 1].commits >= trunks[i].commits,
        `${loop.id} trunk commits not descending: ${trunks[i - 1].name} (${trunks[i - 1].commits}) < ${trunks[i].name} (${trunks[i].commits})`
      );
    }
    assert.ok(loop.tree.some((n) => n.tier === "root"), `${loop.id} must expose its foundations`);
  }

  const all = getAllLoopNodes();
  assert.ok(all.length >= 30, `Expected rich loop tree (>=30 nodes), got ${all.length}`);
});
