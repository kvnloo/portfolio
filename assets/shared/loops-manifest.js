// Canonical Synergistic Feedback Loops Manifest (Kevin Rajan / kvnloo)
// Organizes Kevin's 11-year body of work as 4 compounding closed loops rather than isolated repos.
// Inside each loop, repositories are ordered strictly as a commit-weighted & depth-weighted tree:
//   Trunk (heaviest multi-month daily drivers) -> Branches (supporting engines/plugins)
//   -> Roots (2015-2024 pre-AI foundations) -> Sprouts (clearly tagged 48h swarm experiments).

export const LOOPS_MANIFEST = {
  version: "2026-12-06-loops",
  owner: {
    name: "Kevin Rajan",
    handle: "kvnloo",
    xHandle: "@_kvnloo",
    backgroundLine:
      "Systems engineering, personal AI infrastructure, spatial interfaces, 3D graphics & open source",
    curiosityAnchor: {
      primary: "58",
      primaryUnit: "commits landed on Hermes main",
      secondary: "198",
      secondaryUnit: "merged PRs across 52 repos",
      hook: "one operator running 4 compounding feedback loops",
    },
  },

  // Cross-loop synergy connections (how the 4 loops amplify one another)
  synergies: [
    { from: "limitless-loop", to: "flow-ui-loop", label: "Voice & phone state drives ephemeral surfaces" },
    { from: "flow-ui-loop", to: "limitless-loop", label: "Corrections & S-Pen markup tighten personal routing" },
    { from: "taste-world-loop", to: "flow-ui-loop", label: "Blind-critic taste raises UI & motion fidelity" },
    { from: "oss-loop", to: "limitless-loop", label: "Upstream Hermes / OMP / Wayland fixes harden daily stack" },
    { from: "limitless-loop", to: "oss-loop", label: "Real 24/7 fleet failures surface root-cause upstream PRs" },
  ],

  loops: [
    {
      id: "limitless-loop",
      code: "LOOP 01",
      title: "The Limitless Loop",
      subtitle: "Human State ↔ Personal AI OS",
      color: "#e6cd96",
      headlineProof: "82 active days · 9×-faster 144M model rejected (41.7% vs 95.1%)",
      thesis:
        "The loop wrapping Hermes, Dash, z0live, z0intelligence, .files, and biometrics: wearables and session telemetry sense human state, z0 routes routine work off frontier models, Dash/z0live/Glide keep me in flow, and self-healing ops turn every failure into a guardrail.",
      // 4 stages forming the closed feedback ring
      cycle: [
        { step: "01 Sense", detail: "Local wearables & session telemetry" },
        { step: "02 Route", detail: "z0intelligence & Kerdoios offload frontier models" },
        { step: "03 Steer", detail: "Dash phone, z0live voice, .files flow OS" },
        { step: "04 Heal", detail: "z0evals & passd close the loop" },
      ],
      // Tree sorted strictly descending by real commit weight inside each tier
      tree: [
        { id: "dash", name: "dash", commits: 2920, days: 41, role: "Phone cockpit over Tailscale + Skia pen + self-editing Turbo loop", tier: "trunk", stage: "03 Steer", authorship: "Original", url: "https://github.com/kvnloo/dash" },
        { id: "z0intelligence", name: "z0intelligence", commits: 1891, days: 58, role: "Control plane enforcing evidence ≠ claim ≠ authority ≠ action", tier: "trunk", stage: "02 Route", authorship: "Original", url: "https://github.com/kvnloo/z0intelligence" },
        { id: "dotfiles", name: ".files", commits: 1538, days: 80, role: "10-yr flow OS (2016→2026): focus-safe virtual displays, Liquid Glass, k3s", tier: "trunk", stage: "03 Steer", authorship: "Original", url: "https://github.com/kvnloo/.files" },
        { id: "z0live", name: "z0live", commits: 1199, days: 37, role: "Duplex voice + multi-stream conductor (0.57s vs 0.67s)", tier: "trunk", stage: "03 Steer", authorship: "Original", url: "https://github.com/kvnloo/z0live" },
        { id: "limitless", name: "limitless + noop", commits: 834, days: 40, role: "Offline-first wearable & telemetry loop (7 merged upstream)", tier: "branch", stage: "01 Sense", authorship: "Original + Fork+", url: "https://github.com/kvnloo/limitless" },
        { id: "z0evals", name: "z0evals + kerdoios + z0", commits: 695, days: 38, role: "Frozen eval evidence (kept negative results) + compute placement plugin", tier: "branch", stage: "04 Heal", authorship: "Original", url: "https://github.com/kvnloo/z0evals" },
        { id: "aodl", name: "aodl + evolution-lab", commits: 254, days: 28, role: "Fail-closed orchestration IR + Pareto/MAP-Elites genome search", tier: "branch", stage: "02 Route", authorship: "Original", url: "https://github.com/kvnloo/aodl" },
        { id: "passd", name: "passd", commits: 5, days: 2, role: "Zero-trust secret leasing boundary so agents use secrets without reading them", tier: "branch", stage: "04 Heal", authorship: "Original", url: "https://github.com/kvnloo/passd" },
        { id: "roots-l1", name: "Systems Foundations (2016–2024)", commits: 0, days: 0, role: "Long-running dotfiles automation, local-first tooling, and reproducible systems benchmarks", tier: "root", stage: "01 Sense", authorship: "Foundation", url: "https://github.com/kvnloo/.files" },
      ],
      // Native quiet interactive proof that wakes inside this loop at LOD 3/4
      liveProbe: "routing-discipline",
    },

    {
      id: "flow-ui-loop",
      code: "LOOP 02",
      title: "The Flow-Interface Loop",
      subtitle: "Dual-UI, Group Flow & Spatial Human Bandwidth",
      color: "#69d1a5",
      headlineProof: "58d Glide/Tern · 7 live Radial Atlas domains · ≤180ms Dash motion",
      thesis:
        "Chat boxes bottleneck human bandwidth. This loop pairs predictable deterministic UI (what you need to find and trust) with ephemeral UI that materializes mid-turn, captures direct gestures or corrections, and dissolves cleanly back into memory.",
      cycle: [
        { step: "01 Predict", detail: "Native Glide/Tern & Dash deterministic frame" },
        { step: "02 Surface", detail: "Ephemeral cards, Ripple multiplayer, Radial Atlas" },
        { step: "03 Direct", detail: "Talk, draw with S-Pen, zoom LOD, point & steer" },
        { step: "04 Remember", detail: "Local glide corrections & taste refs compound" },
      ],
      tree: [
        { id: "glide", name: "glide (Hermes in Tern)", commits: 1016, days: 58, role: "Native TUI/desktop workspace, local corrections memory, OpenSeadragon zoom, Hackathon entry", tier: "trunk", stage: "01 Predict", authorship: "Fork+ (1k+ commits)", url: "https://github.com/kvnloo/glide" },
        { id: "radial-atlas", name: "radial-atlas / atlas-engine", commits: 237, days: 17, role: "Reusable 4-ring spatial engine powering Sound, Taste, Film, Company, Memory, TV & Cookbook", tier: "trunk", stage: "02 Surface", authorship: "Original", url: "https://github.com/kvnloo/radial-atlas" },
        { id: "ephemeral-ui", name: "ephemeral-ui", commits: 136, days: 36, role: "50+ card.v0 interactive widgets rendered unchanged across Tern, Dash & Web with eui:intent", tier: "trunk", stage: "02 Surface", authorship: "Original", url: "https://ephemeralui.vercel.app" },
        { id: "ripple", name: "ripple", commits: 102, days: 18, role: "Continuous-zoom dock ↔ Loro-CRDT multiplayer canvas with stylus object masks", tier: "branch", stage: "03 Direct", authorship: "Original", url: "https://github.com/kvnloo/ripple" },
        { id: "taste-atlas", name: "taste-skill / taste-atlas", commits: 115, days: 22, role: "4-level visual rhetoric taxonomy (97 procedural SVGs) + reference lens", tier: "branch", stage: "04 Remember", authorship: "Fork+ Extension", url: "https://github.com/kvnloo/taste-skill" },
        { id: "roots-l2", name: "Interface Foundations (2017–2024)", commits: 0, days: 0, role: "Real-time AudioEngine DSP/EQ UI, early radial visualizations, and attention-first interaction prototypes", tier: "root", stage: "01 Predict", authorship: "Foundation", url: "https://github.com/kvnloo/AudioEngine" },
        { id: "orbitals-sprout", name: "orbitals (lanes-kit)", commits: 31, days: 5, role: "Closed-form clay physics θ(t) + ≤0.087 pixel-readback bloom gate (5-day z0live spinout)", tier: "sprout", stage: "02 Surface", authorship: "5d Spinout", url: "https://kvnloo.github.io/orbitals/demo/" },
      ],
      liveProbe: "orbitals-clay",
    },

    {
      id: "taste-world-loop",
      code: "LOOP 03",
      title: "The Falsifiable Taste & World Loop",
      subtitle: "Code-Authored 3D, Cinema & Blind Visual Critics",
      color: "#7ab0ff",
      headlineProof: "201 MP deep zoom · 9.0 blind film bar · 0 self-certified visuals",
      thesis:
        "Treating visual taste and physical simulation as falsifiable engineering: author scenes and films deterministically in code, render on a virtual clock, pit distinct structural directions against swapped-order blind critics + null pairs, and lock what wins.",
      cycle: [
        { step: "01 Author", detail: "Blender Cycles, Three.js, fframes code-as-truth" },
        { step: "02 Render", detail: "Virtual clock bfcap & 201 MP DZI tile pyramids" },
        { step: "03 Critique", detail: "Dream-Loop blind A/B + null pair + optical gates" },
        { step: "04 Lock", detail: "LOCKS.md surgical diffs raise next-round baseline" },
      ],
      tree: [
        { id: "quackles", name: "quackles (201 MP Study)", commits: 787, days: 36, role: "Blender Cycles mobile scroll study + 201 MP DZI WebP pyramid; invented tiled blind critics", tier: "trunk", stage: "02 Render", authorship: "Original", url: "https://kvnloo.github.io/quackles/" },
        { id: "fframestudio", name: "fframestudio", commits: 471, days: 37, role: "Local film studio over fframes Rust/Skia + films-as-code (Omarchy 9.0, MONUMENT 4K60)", tier: "trunk", stage: "01 Author", authorship: "Original", url: "https://github.com/kvnloo/fframestudio" },
        { id: "ace-twins", name: "ace + garden-room + blueprint", commits: 442, days: 36, role: "Autonomous campus twin + 3D voice/AR houseplant planner", tier: "trunk", stage: "01 Author", authorship: "Original", url: "https://github.com/kvnloo/garden-room" },
        { id: "civ-avatar", name: "AvatarCastingAbilitiesThreeJS", commits: 397, days: 35, role: "Real-time WebGL/Three.js interactive ability casting & camera physics prototype", tier: "branch", stage: "01 Author", authorship: "Original + Fork+", url: "https://github.com/kvnloo/AvatarCastingAbilitiesThreeJS" },
        { id: "gev-lookc", name: "gods-eye-view (Look C) + smartcity", commits: 201, days: 37, role: "Wintercats painterly City Builder (81% pixel shift, 20/20 blind seats) + nested 3D city twin", tier: "branch", stage: "03 Critique", authorship: "Fork+ (9 merged)", url: "https://github.com/kvnloo/gods-eye-view" },
        { id: "dream-loop", name: "dream-loop v2", commits: 77, days: 24, role: "5-domain visual critique hub: optical blowout, −14 LUFS, ≥3/255 delta & swapped blind A/B", tier: "branch", stage: "03 Critique", authorship: "Fork+ (77 commits)", url: "https://github.com/kvnloo/dream-loop" },
        { id: "roots-l3", name: "Graphics Foundations", commits: 0, days: 0, role: "Real-time graphics, deterministic simulation, and procedural WebGL/Blender rendering experiments", tier: "root", stage: "01 Author", authorship: "Foundation", url: "https://github.com/kvnloo/cod" },
        { id: "agon-sprout", name: "agon + cod", commits: 60, days: 5, role: "Zero-asset browser FPS (cod) & 700ns Rust physics with sabotage proofs", tier: "sprout", stage: "03 Critique", authorship: "Rapid R&D Sprouts", url: "https://kvnloo.github.io/cod/play/" },
      ],
      liveProbe: "agon-sabotage",
    },

    {
      id: "oss-loop",
      code: "LOOP 04",
      title: "The Open-Source Compounding Loop",
      subtitle: "Live in Open Tools, Fix Root Causes, Publish Trails",
      color: "#f0b865",
      headlineProof: "58 commits on Hermes main · 198 merged PRs across 52 repos",
      thesis:
        "Use open tools every day until real friction shows up, map problem families with evidence, land root fixes upstream with low ego (closing my own PR when another fix is cleaner), and turn repositories into living public memory.",
      cycle: [
        { step: "01 Daily Use", detail: "Run Hermes, OMP, Wayland, 3D & BLE tools live" },
        { step: "02 Map & Test", detail: "Backlog graph, fix atoms & controlled A/Bs" },
        { step: "03 Land Upstream", detail: "58 Hermes main commits · 198 PRs across 52 repos" },
        { step: "04 Publish Trail", detail: "Boplog, /kvn & gh-contrib-archive as evidence" },
      ],
      tree: [
        { id: "boplog", name: "boplog + gh-contrib-archive", commits: 875, days: 58, role: "Public commit ledger & verified-manifest contract ('high activity never implies promotion')", tier: "trunk", stage: "04 Publish Trail", authorship: "Original", url: "https://kvnloo.github.io/boplog/" },
        { id: "hermes-research", name: "hermes-rlm + sol-pi-hermes", commits: 609, days: 26, role: "Matched A/B harness research (RLM -58% tokens; honest SoL-Pi cache-hit tradeoff)", tier: "trunk", stage: "02 Map & Test", authorship: "Original", url: "https://github.com/kvnloo/hermes-rlm" },
        { id: "hermes-core", name: "NousResearch/hermes-agent", commits: 58, days: 58, role: "58 code-credited commits (71 incl. reviews) on main: compaction, VACUUM leases, Wayland, unknown ≠ failure", tier: "trunk", stage: "03 Land Upstream", authorship: "Upstream Contributor", url: "https://github.com/NousResearch/hermes-agent" },
        { id: "oss-factory", name: "verified-oss-loop + hermes-maintainer", commits: 229, days: 58, role: "Claim-leased contribution protocol, SQLite FTS5 backlog graph & fail-closed AI-policy preflight", tier: "branch", stage: "02 Map & Test", authorship: "Original", url: "https://github.com/kvnloo/verified-oss-loop" },
        { id: "upstream-52", name: "52 External Merged Repos", commits: 198, days: 52, role: "ThreeRT (30), o8 (21), noctalia (20), CopilotKit/openfuse (19), oh-my-pi (14), GEV (9), cua (7), noop (7), OpenMC/OpenROAD/OSD", tier: "branch", stage: "03 Land Upstream", authorship: "Upstream Merged", url: "https://github.com/kvnloo" },
        { id: "kvn-kb", name: "kvn (/kvn living KB)", commits: 42, days: 20, role: "Public voice/opinions/tools skill + zero-setup Q&A + BYO-Hermes loopback ACP bridge", tier: "branch", stage: "04 Publish Trail", authorship: "Original", url: "https://github.com/kvnloo/kvn" },
        { id: "roots-l4", name: "Open-Source Foundations", commits: 0, days: 0, role: "Public build-in-public commit ledgers, upstream bug-hunting protocols, and reproducible eval harnesses", tier: "root", stage: "01 Daily Use", authorship: "Foundation", url: "https://kvnloo.github.io/boplog/" },
      ],
      liveProbe: "oss-trails",
    },
  ],

  qaPresets: [
    {
      q: "Why pitch feedback loops instead of a list of repos?",
      a: "Looking at repositories in isolation looks scattered. In practice they are 4 closed feedback loops that feed each other: Limitless wraps Hermes/Dash/z0/telemetry to optimize local routing and flow; Flow-Interface escapes chat boxes with deterministic + ephemeral UI; Falsifiable Taste turns 3D & cinema into blind-critic iterations; and Open-Source Compounding feeds root fixes back into the 52 external tools I depend on.",
      sources: ["kvnloo/boplog"],
    },
    {
      q: "Wait — how do the commit-weighted trees distinguish real depth from overnight AI builds?",
      a: "Every loop tree orders repositories from highest commit count and multi-week active days at the trunk (Dash 2,920, z0intelligence 1,891, .files 1,538, z0live 1,199, Glide 1,016, Quackles 787) down to supporting branches, long-running foundations, and clearly labeled rapid sprouts (like Agon or Orbitals) — never inflating a 1-day prototype as a multi-month flagship.",
      sources: ["kvnloo/boplog"],
    },
    {
      q: "Why did you reject your own 9×-faster 144M model?",
      a: "In z0intelligence, our local 144M decision model cut latency from 268 ms to 29 ms, but accuracy fell from 95.1% to 41.7%. Keeping it default-off is my favorite proof of engineering discipline: cheap and wrong isn't efficient, and I'd rather ship reliable behavior than add complexity for a benchmark win.",
      sources: ["kvnloo/z0intelligence"],
    },
    {
      q: "How do the four loops connect at the architecture level?",
      a: "Each loop shares a common local-first spine: real daily usage inside open tools (.files, Hermes, Dash, Glide) surfaces real failure modes, z0evals and blind critics test fixes against negative controls, and verified improvements land upstream across 52 external repositories.",
      sources: ["kvnloo/boplog", "kvnloo/z0evals"],
    },
  ],
};

export function getAllLoopNodes() {
  const out = [];
  for (const loop of LOOPS_MANIFEST.loops) {
    for (const item of loop.tree) {
      out.push({
        ...item,
        loopId: loop.id,
        loopTitle: loop.title,
        loopCode: loop.code,
        loopColor: loop.color,
      });
    }
  }
  return out;
}
