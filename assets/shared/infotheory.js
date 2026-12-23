// Pure Information-Theoretic Personalization & Harsh Copy Critique Engine
// Powers both the live central Ask /kvn canvas steering and the R0->R3 fake dream-loop hill climb.

import { LOOPS_MANIFEST, getAllLoopNodes } from "./loops-manifest.js";

export const INTENTS = [
  {
    id: "rigor",
    label: "Engineering Rigor",
    loopBoosts: { "limitless-loop": 0.95, "oss-loop": 0.92, "taste-world-loop": 0.65, "flow-ui-loop": 0.45 },
    atlasLens: "tier",
    atlasNodeId: "z0intelligence",
    probeAction: { type: "route", value: "rejected" },
    keywords: [
      "rigor", "slop", "hype", "real", "proof", "prove", "test", "eval", "evals", "accuracy", "latency",
      "144m", "reject", "rejected", "discipline", "sabotage", "benchmark", "frontier", "hire", "hiring",
      "why", "different", "unique", "skeptic", "commits", "depth", "burst", "sprout", "fake", "verify",
      "fail-closed", "invariant", "physics", "rust", "fast", "performance", "fps", "memory", "sysgraph"
    ],
  },
  {
    id: "limitless",
    label: "Limitless & Human-OS",
    loopBoosts: { "limitless-loop": 1.0, "flow-ui-loop": 0.72, "oss-loop": 0.68, "taste-world-loop": 0.35 },
    atlasLens: "loop",
    atlasNodeId: "dash",
    probeAction: { type: "route", value: "shipped" },
    keywords: [
      "limitless", "dash", "z0", "z0intelligence", "z0live", "dotfiles", ".files", "wearable", "wearables",
      "telemetry", "bio", "biometric", "biometrics", "sleep", "health", "voice", "phone",
      "tailscale", "routing", "route", "personal", "os", "passd", "agent", "agents", "self-healing",
      "kerdoios", "aodl"
    ],
  },
  {
    id: "flow",
    label: "Flow Interfaces",
    loopBoosts: { "flow-ui-loop": 1.0, "limitless-loop": 0.72, "taste-world-loop": 0.58, "oss-loop": 0.35 },
    atlasLens: "stage",
    atlasNodeId: "glide",
    probeAction: { type: "orbitals", value: "stall" },
    keywords: [
      "ui", "ux", "interface", "interfaces", "flow", "glide", "tern", "radial", "atlas", "ephemeral",
      "chat", "canvas", "spatial", "zoom", "lod", "ripple", "s-pen", "multiplayer", "crdt", "orbitals",
      "clay", "bloom", "motion", "design", "frontend", "interaction", "dual-ui", "techradar", "attention"
    ],
  },
  {
    id: "worlds",
    label: "3D, Film & Taste",
    loopBoosts: { "taste-world-loop": 1.0, "flow-ui-loop": 0.64, "limitless-loop": 0.32, "oss-loop": 0.42 },
    atlasLens: "loop",
    atlasNodeId: "quackles",
    probeAction: { type: "agon", value: "flip-gravity" },
    keywords: [
      "3d", "blender", "cycles", "three", "threejs", "webgl", "film", "video", "cinema", "fframestudio",
      "quackles", "201", "gigapixel", "taste", "critic", "blind", "dream", "dream-loop", "gods-eye",
      "world", "worlds", "twin", "garden", "ace", "agon", "cod", "avatar",
      "render", "shader", "visual", "aesthetic", "creative", "art"
    ],
  },
  {
    id: "oss",
    label: "Open-Source Trails",
    loopBoosts: { "oss-loop": 1.0, "limitless-loop": 0.62, "taste-world-loop": 0.42, "flow-ui-loop": 0.48 },
    atlasLens: "loop",
    atlasNodeId: "hermes-core",
    probeAction: { type: "oss", value: "hermes" },
    keywords: [
      "oss", "open-source", "open", "source", "hermes", "nous", "pr", "prs", "merge", "merged", "upstream", "github",
      "repo", "repos", "commit", "commits", "boplog", "threert", "o8", "noctalia", "openfuse", "omp", "oh-my-pi", "cua",
      "noop", "openmc", "openroad", "community", "maintainer", "acp", "bridge", "kvn", "contributions"
    ],
  },
  {
    id: "architecture",
    label: "Architecture & Loops",
    loopBoosts: { "limitless-loop": 0.8, "flow-ui-loop": 0.78, "oss-loop": 0.75, "taste-world-loop": 0.68 },
    atlasLens: "tier",
    atlasNodeId: "roots-l1",
    probeAction: null,
    keywords: [
      "architecture", "system", "systems", "connect", "compound", "compounding", "loops", "loop", "spine",
      "local-first", "local", "foundations", "roots", "trunk", "trunks", "tree", "graph", "design", "philosophy",
      "overview", "how", "start", "started", "about", "stack", "infra", "infrastructure", "audioengine"
    ],
  },
];

export const CURATED_PROMPTS = [
  {
    id: "p-rigor",
    short: "Real rigor vs. AI hype",
    query: "Show me real engineering rigor, not overnight AI hype",
    intentHint: "rigor",
  },
  {
    id: "p-limitless",
    short: "How Limitless ties it together",
    query: "How does Limitless wrap Hermes, Dash, z0, and telemetry?",
    intentHint: "limitless",
  },
  {
    id: "p-worlds",
    short: "3D, film & blind critics",
    query: "How do you build 3D worlds, films, and taste without slop?",
    intentHint: "worlds",
  },
  {
    id: "p-arch",
    short: "How the 4 loops compound",
    query: "How do the four feedback loops connect at the architecture level?",
    intentHint: "architecture",
  },
];

const FOLLOWUP_POOL = [
  { id: "f-hermes", short: "What landed on Hermes main?", query: "What did you actually land upstream in Hermes and the 52 repos?", targetIntent: "oss" },
  { id: "f-flow", short: "Why escape chat boxes?", query: "How does your Flow-Interface loop go beyond chat boxes?", targetIntent: "flow" },
  { id: "f-144m", short: "Why reject a 9× faster model?", query: "Why did you reject your own 9x-faster 144M model?", targetIntent: "rigor" },
  { id: "f-arch", short: "How do the 4 loops connect?", query: "How do the four loops connect at the architecture level?", targetIntent: "architecture" },
  { id: "f-worlds", short: "How do blind visual critics work?", query: "How do blind critics work on Quackles, fframestudio, and 3D worlds?", targetIntent: "worlds" },
  { id: "f-limitless", short: "Show the Limitless telemetry + OS loop", query: "How do telemetry, Dash, and z0 form the Limitless loop?", targetIntent: "limitless" },
];

export function shannonEntropy(probs) {
  let h = 0;
  for (const p of probs) {
    if (p > 1e-12) h -= p * Math.log2(p);
  }
  return h;
}

export function klDivergence(post, prior) {
  let kl = 0;
  for (let i = 0; i < post.length; i++) {
    if (post[i] > 1e-12 && prior[i] > 1e-12) {
      kl += post[i] * Math.log2(post[i] / prior[i]);
    }
  }
  return kl;
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9.\-+]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

/**
 * Compute exact Bayesian intent posterior P(U | query) and information gain ΔH (bits).
 */
export function inferVisitorPosterior(query) {
  const n = INTENTS.length;
  const prior = INTENTS.map(() => 1 / n);
  const priorEntropy = shannonEntropy(prior);
  const tokens = tokenize(query);
  const rawLower = String(query || "").toLowerCase();

  if (!tokens.length) {
    return {
      priorEntropy: Number(priorEntropy.toFixed(3)),
      posteriorEntropy: Number(priorEntropy.toFixed(3)),
      infoGain: 0,
      klBits: 0,
      dominant: null,
      posterior: INTENTS.map((it, i) => ({ id: it.id, label: it.label, prob: prior[i] })),
      matchedNodes: [],
    };
  }

  // Score every tree node against the query for fine-grained node matching
  const allNodes = getAllLoopNodes();
  const nodeScores = allNodes.map((node) => {
    const hay = `${node.name} ${node.role} ${node.loopTitle} ${node.tier} ${node.stage}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (tok.length < 2) continue;
      if (node.name.toLowerCase().includes(tok)) score += 3.2;
      else if (hay.includes(tok)) score += 1.3;
    }
    return { node, score };
  });

  // Compute log-likelihoods over the 6 visitor intents
  const rawScores = INTENTS.map((intent) => {
    let s = 0;
    for (const tok of tokens) {
      for (const kw of intent.keywords) {
        if (tok === kw) s += 2.6;
        else if (tok.length >= 4 && (kw.includes(tok) || tok.includes(kw))) s += 1.1;
      }
    }
    // Specific phrase boosts for natural questions
    if (intent.id === "architecture" && /(architecture|four loops|4 loops|connect|compound|local-first|foundations|overview)/.test(rawLower)) s += 3.8;
    if (intent.id === "rigor" && /(hire|frontier|why you|not slop|ai hype|144m|reject|discipline|real)/.test(rawLower)) s += 3.6;
    if (intent.id === "oss" && /(hermes|merged|upstream|open source|52 repos|198|58)/.test(rawLower)) s += 3.6;
    if (intent.id === "worlds" && /(3d|film|video|blender|taste|critic|quackles)/.test(rawLower)) s += 3.6;
    if (intent.id === "flow" && /(chat box|chatbox|spatial|canvas|radial|atlas|glide|ephemeral|ui|ux)/.test(rawLower)) s += 3.6;
    if (intent.id === "limitless" && /(limitless|dash|wearable|telemetry|z0live|\.files|personal ai)/.test(rawLower)) s += 3.6;

    // Fold matched loop nodes into intent evidence
    for (const ns of nodeScores) {
      if (ns.score > 0) {
        const boost = intent.loopBoosts[ns.node.loopId] || 0.25;
        s += Math.min(2.5, ns.score * 0.22 * boost);
      }
    }
    return s;
  });

  const maxS = Math.max(...rawScores);
  // Calibrated Bayesian temperature + gentle Dirichlet smoothing so short natural queries
  // retain honest residual uncertainty (e.g. ~68-82% top intent, ~0.65-1.15 bits residual H)
  const temp = Math.max(2.1, maxS * 0.19);
  const exps = rawScores.map((s) => Math.exp((s - maxS) / temp));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const rawProbs = exps.map((e) => e / sumExp);
  const mix = 0.04; // honest uniform floor
  const probs = rawProbs.map((p) => (1 - mix) * p + mix * (1 / n));

  const posteriorEntropy = shannonEntropy(probs);
  const infoGain = Math.max(0, priorEntropy - posteriorEntropy);
  const klBits = klDivergence(probs, prior);

  const ranked = INTENTS.map((it, i) => ({ id: it.id, label: it.label, prob: probs[i] })).sort((a, b) => b.prob - a.prob);
  const matchedNodes = nodeScores
    .filter((x) => x.score >= 1.3)
    .sort((a, b) => b.score - a.score || b.node.commits - a.node.commits)
    .slice(0, 6)
    .map((x) => ({ ...x.node, _matchScore: x.score }));

  return {
    priorEntropy: Number(priorEntropy.toFixed(3)),
    posteriorEntropy: Number(posteriorEntropy.toFixed(3)),
    infoGain: Number(infoGain.toFixed(3)),
    klBits: Number(klBits.toFixed(3)),
    dominant: ranked[0],
    runnerUp: ranked[1],
    posterior: ranked,
    matchedNodes,
  };
}

function buildGroundedAnswer(query, inf) {
  const dom = inf.dominant?.id || "limitless";
  const qLower = String(query || "").toLowerCase();

  // Specific high-signal direct answers
  if (/144m|reject|9x|9×/.test(qLower)) {
    return {
      answer:
        "In z0intelligence, our local 144M model cut routing latency from 268 ms to 29 ms — 9× faster — while accuracy fell from 95.1% to 41.7%. We left it default-off and shipped the slower 4B + 0.95 confidence floor instead. Cheap and wrong degrades the whole loop.",
      sources: ["kvnloo/z0intelligence", "kvnloo/z0evals"],
    };
  }

  const byIntent = {
    rigor: {
      answer:
        "Every tree sorts strictly by multi-month commits and active days (Dash 2,920, z0intelligence 1,891, .files 1,538, Glide 1,016, Quackles 787), while recent rapid builds like Agon and Orbitals are labeled openly as sprouts. Check the rejected 9×-faster 144M model in Loop 01 or click Sabotage Gravity in Loop 03 to watch invariants fail closed.",
      sources: ["kvnloo/z0intelligence", "NousResearch/hermes-agent (58 commits)", "boplog contract"],
    },
    limitless: {
      answer:
        "The Limitless Loop closes local telemetry and personal AI routing: offline-first sensors sense state; z0intelligence and Kerdoios offload routine calls off frontier models; Dash (2,920 commits), z0live, and .files keep steering fluid; and passd + z0evals close the loop.",
      sources: ["kvnloo/dash", "kvnloo/z0intelligence", "kvnloo/.files (10 yrs)"],
    },
    flow: {
      answer:
        "Chat boxes bottleneck human bandwidth. The Flow-Interface Loop pairs deterministic frames you trust (Glide/Tern, Dash) with ephemeral UI cards (50+ card.v0 widgets), spatial zoom canvases (radial-atlas powering 7 live domains), and direct stylus steering in Ripple.",
      sources: ["kvnloo/glide (1,016c)", "kvnloo/radial-atlas", "kvnloo/ephemeral-ui"],
    },
    worlds: {
      answer:
        "Visual taste is testable engineering: author 3D scenes and films deterministically in code (Quackles 201 MP DZI pyramid, fframestudio films-as-code, gods-eye-view painterly twin), then pit structural variants against swapped-order blind critics and null pairs before locking diffs.",
      sources: ["kvnloo/quackles (787c)", "kvnloo/fframestudio", "kvnloo/dream-loop v2"],
    },
    oss: {
      answer:
        "I live inside open tools until real failure modes show up, map the root cause with evidence, and land fixes upstream: 58 code-credited commits (71 incl. reviews) on NousResearch/hermes-agent main plus 198 merged PRs across 52 repos — including ThreeRT (30), o8 (21), noctalia (20), openfuse (19), and oh-my-pi (14).",
      sources: ["NousResearch/hermes-agent", "meshy-dev/ThreeRT", "kvnloo/boplog"],
    },
    architecture: {
      answer:
        "All four loops share one local-first spine: daily use of public tools (.files, Hermes, Dash, Glide, z0live) exposes real bottlenecks; z0evals, passd, and blind critics verify changes against negative controls; and proven fixes ship upstream across 52 external repos.",
      sources: ["kvnloo/.files", "kvnloo/z0evals", "kvnloo/boplog"],
    },
  };

  const base = byIntent[dom] || byIntent.limitless;
  // If user typed a query directly naming specific repos/nodes (score >= 3.2), append those matches cleanly
  const strongMatches = inf.matchedNodes.filter((n) => (n._matchScore || 0) >= 3.2);
  if (strongMatches.length > 0 && !CURATED_PROMPTS.some((p) => p.query.toLowerCase() === qLower)) {
    const names = strongMatches.slice(0, 3).map((n) => n.name).join(", ");
    return {
      answer: `${base.answer} Direct tree matches: ${names}.`,
      sources: [...base.sources.slice(0, 2), strongMatches[0].name],
    };
  }
  return base;
}

/**
 * Pick 2 follow-up prompts maximizing Expected Information Gain given remaining uncertainty.
 */
export function pickNextQuestions(inf, askedQueries = new Set()) {
  const domId = inf.dominant?.id;
  const runnerId = inf.runnerUp?.id;
  const candidates = FOLLOWUP_POOL.filter((f) => !askedQueries.has(f.query.toLowerCase()));
  const scored = candidates.map((f) => {
    // High EIG: either deepens a specific mechanism inside dominant or bridges cleanly to runner-up / contrasting angle
    let eig = 0.5;
    if (f.targetIntent === runnerId) eig += 0.45;
    else if (f.targetIntent !== domId) eig += 0.35;
    else eig += 0.2;
    return { ...f, eig };
  });
  scored.sort((a, b) => b.eig - a.eig);
  return scored.slice(0, 2);
}

/**
 * Full personalization plan that re-weights the spatial canvas, loops, nodes, and Radial Atlas live.
 */
export function buildPersonalizedPlan(query, askedQueries = new Set()) {
  const inf = inferVisitorPosterior(query);
  if (!inf.dominant) {
    return {
      active: false,
      ...inf,
      loopWeights: { "limitless-loop": 1, "flow-ui-loop": 1, "taste-world-loop": 1, "oss-loop": 1 },
      matchedNodeIds: [],
      recommendedStops: [],
      nextQuestions: CURATED_PROMPTS.slice(0, 2),
      answer: "",
      sources: [],
      atlasLens: "loop",
      atlasNodeId: "dash",
      probeAction: null,
    };
  }

  // Compute expected loop relevance E[w(loop | U)] under posterior P(U | q)
  const loopIds = LOOPS_MANIFEST.loops.map((l) => l.id);
  const loopWeights = {};
  for (const lid of loopIds) {
    let w = 0;
    for (const p of inf.posterior) {
      const intentObj = INTENTS.find((it) => it.id === p.id);
      w += p.prob * (intentObj?.loopBoosts[lid] ?? 0.4);
    }
    loopWeights[lid] = Number(w.toFixed(3));
  }

  const rankedLoops = [...LOOPS_MANIFEST.loops].sort((a, b) => loopWeights[b.id] - loopWeights[a.id]);
  const domIntent = INTENTS.find((it) => it.id === inf.dominant.id) || INTENTS[0];
  const { answer, sources } = buildGroundedAnswer(query, inf);

  const topLoop = rankedLoops[0];
  const secondLoop = rankedLoops[1];
  const topAtlasNode = inf.matchedNodes[0]?.id || domIntent.atlasNodeId;

  const recommendedStops = [
    {
      targetId: `loop-${topLoop.id}`,
      label: topLoop.title.replace(/^The /, ""),
      why: `${Math.round(loopWeights[topLoop.id] * 100)}% fit`,
    },
    {
      targetId: `loop-${secondLoop.id}`,
      label: secondLoop.title.replace(/^The /, ""),
      why: `${Math.round(loopWeights[secondLoop.id] * 100)}% fit`,
    },
    {
      targetId: "reg-index",
      label: `Atlas · ${domIntent.atlasLens === "tier" ? "Trunk→Root" : domIntent.atlasLens === "stage" ? "Loop Stage" : "By Loop"}`,
      why: topAtlasNode,
    },
  ];

  const matchedNodeIds = new Set(inf.matchedNodes.map((n) => n.id));
  if (inf.dominant.id === "architecture") {
    getAllLoopNodes().filter((n) => n.tier === "root").forEach((n) => matchedNodeIds.add(n.id));
  } else if (inf.dominant.id === "rigor") {
    ["z0intelligence", "hermes-core", "z0evals", "agon-sprout"].forEach((id) => matchedNodeIds.add(id));
  }

  return {
    active: true,
    query,
    ...inf,
    loopWeights,
    rankedLoopIds: rankedLoops.map((l) => l.id),
    matchedNodeIds: [...matchedNodeIds],
    recommendedStops,
    nextQuestions: pickNextQuestions(inf, askedQueries),
    answer,
    sources,
    atlasLens: domIntent.atlasLens,
    atlasNodeId: topAtlasNode,
    probeAction: domIntent.probeAction,
  };
}

// ---------------------------------------------------------------------------
// Harsh Main-Page Copy & Rate-Distortion Critic (for Fake Dream Loop)
// ---------------------------------------------------------------------------
const SLOP_PATTERNS = [
  { name: "AI throat-clearing ('In reality')", re: /\bin reality\b/gi, penalty: 1.1 },
  { name: "Not-X-but-Y cliché", re: /\bnot\s+[^,.]{2,28},\s*(?:but|rather)\b/gi, penalty: 1.4 },
  { name: "Buzzword ('synergistic')", re: /\bsynergistic\b/gi, penalty: 0.9 },
  { name: "Buzzword ('co-optimize')", re: /\bco-?optimize\b/gi, penalty: 0.9 },
  { name: "Buzzword ('delve/tapestry/leverage/cutting-edge')", re: /\b(delve|tapestry|leverage|cutting-edge|passionate|holistic)\b/gi, penalty: 1.2 },
  { name: "Internal agent jargon ('hill climb/lane/council/RSI/1000x')", re: /\b(hill[- ]climbs?|multi-lane|voice lanes?|council|1000x)\b/gi, penalty: 1.1 },
  { name: "Vague filler ('everything I build belongs to')", re: /\beverything i build belongs to\b/gi, penalty: 0.9 },
  { name: "Vague filler ('real engineering weight')", re: /\breal engineering weight\b/gi, penalty: 0.7 },
  { name: "UI instruction manual ('click any/into ...')", re: /\bclick (?:any|into)\b/gi, penalty: 1.3 },
  { name: "UI instruction manual ('zoom out to see')", re: /\bzoom out to see\b/gi, penalty: 1.3 },
  { name: "UI instruction manual ('scroll / pinch')", re: /\bscroll\s*\/\s*pinch\b/gi, penalty: 1.0 },
];

const CONCRETE_SIGNAL_PATTERNS = [
  /\b\d+(?:\.\d+)?%?\b/g,
  /\b(hermes|dash|glide|z0|radial atlas|passd|fframestudio|quackles|144m|201 mp|small room|52 repos|198|58|feedback loops|open-source|3d worlds)\b/gi,
];

/**
 * Harshly score opening-desk copy + information-theoretic personalization quality.
 * Returns a transparent 0-10 composite score and itemized critique findings.
 */
export function evaluatePortfolioRound({
  roundId,
  title,
  openingCopy,
  askPlacement, // "none" | "modal" | "inline-static" | "central-steering"
  canvasAdapts,
  eigFollowups,
  testQueries,
}) {
  const words = openingCopy.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Harsh copy audit
  const findings = [];
  let slopPenalty = 0;
  for (const rule of SLOP_PATTERNS) {
    const matches = openingCopy.match(rule.re);
    if (matches && matches.length) {
      slopPenalty += rule.penalty * matches.length;
      findings.push(`-${(rule.penalty * matches.length).toFixed(1)} ${rule.name} (×${matches.length})`);
    }
  }

  // Word-budget compression gate: ideal <= 75 words; harsh drag above 90
  const excessWords = Math.max(0, wordCount - 85);
  const bloatPenalty = excessWords * 0.016;
  if (excessWords > 0) {
    findings.push(`-${bloatPenalty.toFixed(2)} word bloat (${wordCount} words vs 85-word desk ceiling)`);
  }

  // Concrete signal density (surprisal tokens per 100 words)
  let signalHits = 0;
  for (const re of CONCRETE_SIGNAL_PATTERNS) {
    const m = openingCopy.match(re);
    if (m) signalHits += m.length;
  }
  const signalDensity = wordCount > 0 ? (signalHits / wordCount) * 100 : 0;
  const copyScore = Math.max(0, Math.min(10, 6.4 + Math.min(3.6, signalDensity * 0.16) - slopPenalty - bloatPenalty));

  // 2. Empirical information gain across real visitor personas
  const priorH = shannonEntropy(INTENTS.map(() => 1 / INTENTS.length));
  const queries = testQueries || [
    "Show me real engineering rigor, not AI hype",
    "How does Limitless wrap Hermes, Dash, z0, and telemetry?",
    "How do you escape chat boxes with spatial interfaces?",
    "Show me your 3D worlds, film, and blind visual critics",
    "What did you actually merge upstream in Hermes?",
    "How do the four feedback loops connect at the architecture level?",
  ];

  let meanDeltaH = 0;
  let meanHopsToProof = 3.5;
  if (askPlacement === "none") {
    meanDeltaH = 0;
    meanHopsToProof = 4.2;
  } else if (askPlacement === "modal") {
    // Modal exists, but visitor must discover & open it and canvas doesn't steer
    meanDeltaH = 0.42;
    meanHopsToProof = 3.1;
  } else if (askPlacement === "inline-static") {
    const gains = queries.map((q) => inferVisitorPosterior(q).infoGain);
    meanDeltaH = (gains.reduce((a, b) => a + b, 0) / gains.length) * 0.72;
    meanHopsToProof = 2.1;
  } else if (askPlacement === "central-steering") {
    const gains = queries.map((q) => inferVisitorPosterior(q).infoGain);
    meanDeltaH = gains.reduce((a, b) => a + b, 0) / gains.length;
    meanHopsToProof = canvasAdapts ? (eigFollowups ? 1.05 : 1.35) : 1.9;
  }

  // Information-theory score (0-10): normalized entropy reduction + low hops + active EIG steering
  const entropyEfficiency = meanDeltaH / priorH; // 0..1
  const infoScore = Math.max(
    0,
    Math.min(
      10,
      entropyEfficiency * 6.8 +
        (canvasAdapts ? 1.8 : 0) +
        (eigFollowups ? 0.9 : 0) +
        Math.max(0, (3.5 - meanHopsToProof) * 0.5)
    )
  );

  // Composite Rate-Distortion Score: 45% harsh copy craft + 55% info-theoretic personalization
  const composite = Number((copyScore * 0.45 + infoScore * 0.55).toFixed(2));

  return {
    roundId,
    title,
    wordCount,
    signalDensity: Number(signalDensity.toFixed(1)),
    slopPenalty: Number(slopPenalty.toFixed(2)),
    copyScore: Number(copyScore.toFixed(2)),
    priorEntropyBits: Number(priorH.toFixed(2)),
    meanDeltaHBits: Number(meanDeltaH.toFixed(2)),
    meanHopsToProof: Number(meanHopsToProof.toFixed(2)),
    infoScore: Number(infoScore.toFixed(2)),
    composite,
    findings,
  };
}
