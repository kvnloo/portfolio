// Fake Dream Loop: R0 -> R1 -> R2 -> R3 Information-Theoretic + Harsh Copy Hill Climb
import { evaluatePortfolioRound, buildPersonalizedPlan } from "../assets/shared/infotheory.js";

export const DREAM_ROUNDS = [
  {
    roundId: "R0",
    title: "Static Repo Desk (Actual D1 v1)",
    askPlacement: "modal",
    canvasAdapts: false,
    eigFollowups: false,
    openingCopy: `
      kvnloo · 198 merged upstream PRs across 25+ OSS codebases
      Most days this is still a small room.
      I build personal AI infrastructure, deterministic simulation engines, and interfaces that feel like instruments.
      The bottleneck in AI right now is human bandwidth — how much intent, taste, and ground truth can move between a person and a machine per second without drowning in chat boxes or unverified claims. So I build small, falsifiable slices in public: closed-form orbital physics for multi-agent voice lanes, 700 ns fixed-point Rust physics backed by Bend proofs and intentional sabotage controls, a personal AI OS that tries to make frontier models do less, 201 MP zoom plates & zero-asset WebGL, and blind-critic code cinema.
      Every claim on this desk separates built from scratch from upstream contributions and public foundations. Zoom out to see how the last ten years connect, or click into any piece to inspect its live diagram and receipts.
      scroll / pinch to deepen detail
    `,
  },
  {
    roundId: "R1",
    title: "Feedback Loops + Modal Ask (D1 v2 before climb)",
    askPlacement: "modal",
    canvasAdapts: false,
    eigFollowups: false,
    openingCopy: `
      kvnloo · Systems, Interfaces & Open Source · 58 Hermes main commits · 198 merged PRs across 52 repos
      Most days this is still a small room.
      Looking at repositories one by one makes my work look scattered. In reality, everything I build belongs to four synergistic feedback loops — each organized as a commit-weighted tree from the daily drivers I live inside down to the long-running public foundations that started them.
      The Limitless Loop wraps Hermes, Dash, z0live, z0intelligence, .files, and local telemetry so human state and agent routing co-optimize.
      The Flow-Interface Loop escapes chat boxes with predictable deterministic surfaces paired with ephemeral UI and spatial canvases.
      The Falsifiable Taste & World Loop turns 3D, cinema, and twins into blind-critic iterations.
      The Open-Source Compounding Loop turns real daily failures into root fixes landed upstream across 52 communities.
      Every loop tree sorts strictly by real engineering weight (commits and active days at the trunk, foundations at the roots, and recent rapid sprouts labeled honestly as sprouts). Click any stage in a loop to trace which repos close it, or zoom out to see how the four loops feed each other.
    `,
  },
  {
    roundId: "R2",
    title: "Central Ask /kvn (Inline Chat, Static Canvas)",
    askPlacement: "inline-static",
    canvasAdapts: false,
    eigFollowups: false,
    openingCopy: `
      kvnloo · Systems, Interfaces & Open Source · 58 Hermes main commits · 198 merged PRs across 52 repos
      Most days this is still a small room.
      I build four closed feedback loops around Limitless, Flow Interfaces, 3D Worlds, and Open Source — organized from daily commit trunks down to public foundations.
      Ask /kvn anything about the architecture, rigor, or projects to get a grounded answer directly on the page. Click any chip below to try a sample question or zoom out to see the full map.
    `,
  },
  {
    roundId: "R3",
    title: "Entropy-Guided Ask /kvn + Harshly Audited Desk (Winner)",
    askPlacement: "central-steering",
    canvasAdapts: true,
    eigFollowups: true,
    openingCopy: `
      kvnloo · Systems, Interfaces & Open Source
      58 Hermes main commits · 198 merged PRs across 52 repos
      Most days this is still a small room.
      I build four closed feedback loops — personal AI systems, flow interfaces, code-authored 3D worlds, and open-source tools — all tested in public.
      Ask /kvn anything: rigor vs. hype · Limitless · 3D worlds · architecture.
    `,
  },
];

export function runDreamClimb() {
  const results = DREAM_ROUNDS.map((r) => evaluatePortfolioRound(r));
  const sampleQueries = [
    "Show me real engineering rigor, not AI hype",
    "How does Limitless wrap Hermes, Dash, z0, and telemetry?",
    "How do you build 3D worlds, films, and taste?",
    "How do the four feedback loops connect at the architecture level?",
  ];
  const plans = sampleQueries.map((q) => {
    const p = buildPersonalizedPlan(q);
    return {
      query: q,
      dominant: p.dominant.label,
      confidence: Number((p.dominant.prob * 100).toFixed(1)),
      priorH: p.priorEntropy,
      postH: p.posteriorEntropy,
      deltaH: p.infoGain,
      topStop: p.recommendedStops[0]?.label,
      atlasLens: p.atlasLens,
    };
  });
  return { results, plans };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(runDreamClimb(), null, 2));
}
