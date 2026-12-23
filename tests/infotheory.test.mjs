import test from "node:test";
import assert from "node:assert/strict";
import { shannonEntropy, klDivergence, inferVisitorPosterior, buildPersonalizedPlan } from "../assets/shared/infotheory.js";
import { runDreamClimb } from "./dream-climb.mjs";

test("Shannon entropy and KL-divergence obey information-theory invariants", () => {
  const uniform6 = [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6];
  const hMax = shannonEntropy(uniform6);
  assert.ok(Math.abs(hMax - Math.log2(6)) < 1e-6);

  const peaked = [0.95, 0.01, 0.01, 0.01, 0.01, 0.01];
  const hPeaked = shannonEntropy(peaked);
  assert.ok(hPeaked < 0.5, `Expected low entropy for peaked posterior, got ${hPeaked}`);

  const kl = klDivergence(peaked, uniform6);
  assert.ok(kl > 1.8, `Expected high KL divergence for peaked posterior, got ${kl}`);
  assert.equal(klDivergence(uniform6, uniform6), 0);
});

test("Bayesian posterior separates all 6 visitor personas with positive information gain", () => {
  const cases = [
    ["Why did you reject your 9x-faster 144M model? Show me real rigor", "rigor"],
    ["How does Limitless connect telemetry, Dash, z0live, and .files?", "limitless"],
    ["How does Glide and radial-atlas escape chat boxes?", "flow"],
    ["Show me Quackles 201 MP, fframestudio films, and blind critics", "worlds"],
    ["What did you merge upstream in Hermes and the 52 repos?", "oss"],
    ["How do the four feedback loops connect at the architecture level?", "architecture"],
  ];

  for (const [query, expectedIntent] of cases) {
    const plan = buildPersonalizedPlan(query);
    assert.equal(plan.dominant.id, expectedIntent, `Query "${query}" routed to ${plan.dominant.id}, expected ${expectedIntent}`);
    assert.ok(plan.infoGain > 0.65 && plan.infoGain < 2.45, `Expected realistic calibrated entropy drop (0.65..2.45 bits) for "${query}", got ${plan.infoGain}`);
    assert.ok(plan.dominant.prob >= 0.45 && plan.dominant.prob <= 0.94, `Expected honest calibrated confidence (45..94%), got ${(plan.dominant.prob * 100).toFixed(1)}%`);
    assert.equal(plan.recommendedStops.length, 3);
    assert.equal(plan.nextQuestions.length, 2);
  }
});

test("Fake Dream Loop R0->R3 catches R1 copy bloat and climbs sharply to R3 winner", () => {
  const { results } = runDreamClimb();
  assert.equal(results.length, 4);
  const [r0, r1, r2, r3] = results;

  // Honest scientific catch: R1 added better architecture but regressed on word bloat (260w vs 85w ceiling)
  assert.ok(r1.wordCount > r0.wordCount, "R1 truthfully captured the opening-desk word-bloat regression");
  assert.ok(r1.slopPenalty > 0, "Harsh copy critic caught buzzwords and UI manual copy in R1");

  // R2 and R3 climb sharply past both R0 and R1
  assert.ok(r2.composite > Math.max(r0.composite, r1.composite), `R2 (${r2.composite}) must beat R0 (${r0.composite}) and R1 (${r1.composite})`);
  assert.ok(r3.composite > r2.composite, `R3 (${r3.composite}) must strictly beat R2 (${r2.composite})`);

  assert.equal(r3.slopPenalty, 0, `R3 winner must have 0 slop penalties, got: ${r3.findings.join("; ")}`);
  assert.ok(r3.wordCount <= 85, `R3 opening desk must be <= 85 words, got ${r3.wordCount}`);
  assert.ok(r3.meanDeltaHBits >= 1.1, `R3 must achieve >=1.1 bits mean Turn-1 entropy reduction, got ${r3.meanDeltaHBits}`);
  assert.ok(r3.composite >= 8.2, `R3 must clear 8.2/10 composite bar, got ${r3.composite}`);
});
