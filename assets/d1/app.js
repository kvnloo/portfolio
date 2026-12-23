import { LOOPS_MANIFEST, getAllLoopNodes } from "../shared/loops-manifest.js";
import { clamp, zoomAt, cameraForRect, interpolateFlight, lodForScale } from "../shared/camera.js";
import { evalOrbitalsClosedForm, checkBloomGate, simulateAgonServe, summarizeFrameTimes } from "../shared/kernels.js";
import { CURATED_PROMPTS, buildPersonalizedPlan } from "../shared/infotheory.js";

const viewport = document.getElementById("viewport");
const world = document.getElementById("world");
const perfReadout = document.getElementById("perf-readout");

const ALL_NODES = getAllLoopNodes();
const NODE_BY_ID = new Map(ALL_NODES.map((n) => [n.id, n]));

const state = {
  plainForced: false,
  cam: { x: 0, y: 0, s: 1 },
  flight: null,
  focusedRegion: null,
  focusedCardId: null,
  tourIdx: -1,
  atlasLens: "loop",
  selectedNodeId: "dash",
  activeStages: {},
  liveFps: 60,
  routingMode: "shipped",
  orbStalled: false,
  orbStallStart: 0,
  orbT0: performance.now(),
  agonSabotage: null,
  ossTrailKey: "hermes",
  plan: null,
  askedQueries: new Set(),
  personalStops: [],
  personalIdx: -1,
};

// ---------------------------------------------------------------------------
// 0. Hairline Live Frame-Pacing Readout (quietly stolen from D2)
// ---------------------------------------------------------------------------
const frameDeltas = [];
let prevFrame = performance.now();
let lastPerfPaint = 0;

function updatePerfHeader() {
  const s = state.cam.s;
  const lod = lodForScale(s);
  perfReadout.textContent = `${state.liveFps} FPS · ${Math.round(s * 100)}% · LOD ${lod}`;
}

function tickPacing(now) {
  const dt = now - prevFrame;
  prevFrame = now;
  if (dt > 0 && dt < 200) {
    frameDeltas.push(dt);
    if (frameDeltas.length > 120) frameDeltas.shift();
  }
  if (now - lastPerfPaint > 400 && frameDeltas.length >= 10) {
    lastPerfPaint = now;
    state.liveFps = summarizeFrameTimes(frameDeltas).fps || 60;
    updatePerfHeader();
  }
  requestAnimationFrame(tickPacing);
}
requestAnimationFrame(tickPacing);

// ---------------------------------------------------------------------------
// 1. Render the 4 Synergistic Feedback Loops + Commit-Weighted Trees + Native Micro-Proofs
// ---------------------------------------------------------------------------
function renderProbeHtml(loop) {
  if (loop.liveProbe === "routing-discipline") {
    return `
      <div class="micro-probe lod-layer-4" data-probe="routing">
        <div class="probe-head">
          <span class="mono-kicker">LIVE PROOF · MODEL DISCIPLINE (z0intelligence#42)</span>
          <div class="probe-pills">
            <button class="p-btn active" data-route="shipped">Local 4B + Floor (Shipped)</button>
            <button class="p-btn" data-route="rejected">144M Fast (Rejected)</button>
          </div>
        </div>
        <div class="probe-body" id="probe-routing-body"></div>
      </div>`;
  }
  if (loop.liveProbe === "orbitals-clay") {
    return `
      <div class="micro-probe lod-layer-4" data-probe="orbitals">
        <div class="probe-head">
          <span class="mono-kicker">LIVE PROOF · CLOSED-FORM θ(t) + BLOOM GATE</span>
          <div class="probe-pills">
            <button class="p-btn" id="btn-mini-stall">Stall Coast: OFF</button>
            <span class="p-btn" id="mini-bloom-pill">BLOOM ≤0.087</span>
          </div>
        </div>
        <div class="probe-body" style="padding:4px 8px">
          <canvas class="probe-canvas" id="mini-orbitals" width="520" height="68"></canvas>
        </div>
      </div>`;
  }
  if (loop.liveProbe === "agon-sabotage") {
    return `
      <div class="micro-probe lod-layer-4" data-probe="agon">
        <div class="probe-head">
          <span class="mono-kicker">LIVE PROOF · NEGATIVE CONTROL (NEVER SELF-CERTIFY)</span>
          <div class="probe-pills">
            <button class="p-btn active" data-mini-sab="none">Clean 5/5</button>
            <button class="p-btn" data-mini-sab="flip-gravity">Sabotage Gravity</button>
          </div>
        </div>
        <div class="probe-body" style="padding:6px 10px">
          <canvas class="probe-canvas" id="mini-agon" width="520" height="68"></canvas>
          <div id="mini-agon-status" style="margin-top:4px"></div>
        </div>
      </div>`;
  }
  return `
    <div class="micro-probe lod-layer-4" data-probe="oss">
      <div class="probe-head">
        <span class="mono-kicker">LIVE PROOF · VERIFIED UPSTREAM TRAILS</span>
        <div class="probe-pills">
          <button class="p-btn active" data-trail="hermes">Hermes (58)</button>
          <button class="p-btn" data-trail="graphics">ThreeRT (30)</button>
          <button class="p-btn" data-trail="stack">o8 / noctalia / openfuse (60)</button>
        </div>
      </div>
      <div class="probe-body" id="probe-oss-body"></div>
    </div>`;
}

function renderLoops() {
  const grid = document.getElementById("loops-grid");
  grid.innerHTML = LOOPS_MANIFEST.loops
    .map((loop) => {
      const maxCommits = Math.max(1, ...loop.tree.map((t) => t.commits));
      const stagesHtml = loop.cycle
        .map(
          (st) => `
          <button class="stage-chip" data-loop="${loop.id}" data-stage="${st.step}">
            <strong>${st.step}</strong>
            <span>${st.detail}</span>
          </button>`
        )
        .join("");

      const treeHtml = loop.tree
        .map((item) => {
          const pct = item.commits > 0 ? Math.max(8, Math.round((Math.sqrt(item.commits) / Math.sqrt(maxCommits)) * 100)) : 0;
          const glyph = item.tier === "trunk" ? "┃" : item.tier === "branch" ? "├" : item.tier === "root" ? "╧" : "◌";
          const rootSpan = (item.name.match(/\(([^)]+)\)/) || [, "2007–24"])[1].replace(/20(\d\d)–20(\d\d)/, "20$1–$2");
          const weightText =
            item.tier === "root"
              ? `<strong>${rootSpan}</strong>pre-AI`
              : `<strong>${item.commits.toLocaleString()}c</strong>${item.days}d`;
          return `
            <div class="tree-row tier-${item.tier}" data-node-id="${item.id}" data-stage="${item.stage}">
              <span class="tree-glyph" aria-hidden="true">${glyph}</span>
              <div class="tree-main">
                <div class="tree-top">
                  <a class="tree-name" href="${item.url}" target="_blank" rel="noopener">${item.name}</a>
                  <span class="tier-pill ${item.tier}">${item.tier}</span>
                  <span class="tier-pill">${item.stage}</span>
                </div>
                <span class="tree-role">${item.role}</span>
                ${pct > 0 ? `<div class="tree-bar"><i style="width:${pct}%"></i></div>` : ""}
              </div>
              <div class="tree-weight">${weightText}</div>
            </div>`;
        })
        .join("");

      return `
        <article class="loop-card" id="loop-${loop.id}" data-loop-id="${loop.id}" style="--loop-color:${loop.color}">
          <div class="lc-head">
            <span class="lc-code">${loop.code}</span>
            <span class="lc-fit-badge" data-fit-for="${loop.id}" hidden></span>
            <span class="lc-proof">${loop.headlineProof}</span>
          </div>
          <h2 class="lc-title">${loop.title}</h2>
          <p class="lc-sub">${loop.subtitle}</p>
          <p class="lc-thesis lod-layer-2">${loop.thesis}</p>

          <div class="cycle-ring">
            <div class="cycle-stages">${stagesHtml}</div>
            <svg class="cycle-track-svg" viewBox="0 0 520 22" aria-hidden="true">
              <path class="flow-line" d="M 16 11 L 504 11" stroke="${loop.color}" stroke-width="1.4" fill="none" opacity="0.65" />
              <path d="M 504 11 C 514 11, 514 19, 496 19 L 24 19 C 8 19, 8 11, 16 11" stroke="${loop.color}" stroke-width="1" fill="none" opacity="0.32" stroke-dasharray="3 3" />
              <polygon points="500,8 507,11 500,14" fill="${loop.color}" />
              <polygon points="20,8 13,11 20,14" fill="${loop.color}" opacity="0.6" />
            </svg>
          </div>

          <div class="tree-block lod-layer-3">
            <div class="tree-head">
              <span class="mono-kicker">COMMIT-WEIGHTED TREE · TRUNK → BRANCHES → ROOTS</span>
              <span class="mono-kicker" style="opacity:0.7">filter by stage</span>
            </div>
            ${treeHtml}
          </div>

          ${renderProbeHtml(loop)}
        </article>`;
    })
    .join("");

  // Card focus click
  grid.querySelectorAll(".loop-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      focusElement(card.id);
    });
  });

  // Stage filter chips inside each loop
  grid.querySelectorAll(".stage-chip").forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      const loopId = chip.dataset.loop;
      const stage = chip.dataset.stage;
      const prev = state.activeStages[loopId];
      state.activeStages[loopId] = prev === stage ? null : stage;
      const card = document.getElementById(`loop-${loopId}`);
      card.querySelectorAll(".stage-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.stage === state.activeStages[loopId]);
      });
      card.querySelectorAll(".tree-row").forEach((row) => {
        const active = state.activeStages[loopId];
        row.classList.toggle("dimmed", Boolean(active && row.dataset.stage !== active));
      });
    });
  });

  wireNativeProbes();
  drawSynergyThreads();
}

// Draw cross-loop synergy wires dynamically in the exact gutters of the 2×2 grid
function drawSynergyThreads() {
  const svg = document.getElementById("synergy-svg");
  const grid = document.getElementById("loops-grid");
  if (!svg || !grid) return;
  const c1 = document.getElementById("loop-limitless-loop");
  const c2 = document.getElementById("loop-flow-ui-loop");
  const c3 = document.getElementById("loop-taste-world-loop");
  const c4 = document.getElementById("loop-oss-loop");
  if (!c1 || !c2 || !c3 || !c4) return;

  const W = grid.offsetWidth;
  const H = grid.offsetHeight;
  if (W < 400 || H < 400) return;

  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const x1R = c1.offsetLeft + c1.offsetWidth;
  const x2L = c2.offsetLeft;
  const gx = (x1R + x2L) / 2;

  const r1Bot = Math.max(c1.offsetTop + c1.offsetHeight, c2.offsetTop + c2.offsetHeight);
  const r2Top = Math.min(c3.offsetTop, c4.offsetTop);
  const gy = (r1Bot + r2Top) / 2;

  const yTopA = c1.offsetTop + 178;
  const yTopB = c1.offsetTop + 204;
  const yBotA = c3.offsetTop + 178;
  const yBotB = c3.offsetTop + 204;

  const xCol1 = c1.offsetLeft + c1.offsetWidth * 0.5;
  const xCol2 = c2.offsetLeft + c2.offsetWidth * 0.5;

  svg.innerHTML = `
    <defs>
      <marker id="arr-gold" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill="#e6cd96" />
      </marker>
      <marker id="arr-green" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill="#69d1a5" />
      </marker>
      <marker id="arr-blue" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill="#7ab0ff" />
      </marker>
      <marker id="arr-amber" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill="#f0b865" />
      </marker>
    </defs>

    <!-- Row 1 horizontal bi-directional synergy: Limitless <-> Flow-Interface -->
    <line class="flow-line" x1="${x1R + 4}" y1="${yTopA}" x2="${x2L - 6}" y2="${yTopA}" stroke="#e6cd96" stroke-width="1.6" opacity="0.78" marker-end="url(#arr-gold)" />
    <line class="flow-line" x1="${x2L - 4}" y1="${yTopB}" x2="${x1R + 6}" y2="${yTopB}" stroke="#69d1a5" stroke-width="1.6" opacity="0.72" marker-end="url(#arr-green)" />

    <!-- Row 2 horizontal bi-directional synergy: Taste & World <-> Open-Source -->
    <line class="flow-line" x1="${x1R + 4}" y1="${yBotA}" x2="${x2L - 6}" y2="${yBotA}" stroke="#7ab0ff" stroke-width="1.6" opacity="0.75" marker-end="url(#arr-blue)" />
    <line class="flow-line" x1="${x2L - 4}" y1="${yBotB}" x2="${x1R + 6}" y2="${yBotB}" stroke="#f0b865" stroke-width="1.6" opacity="0.72" marker-end="url(#arr-amber)" />

    <!-- Left vertical synergy: Limitless <-> Taste & World -->
    <line class="flow-line" x1="${xCol1 - 12}" y1="${c1.offsetTop + c1.offsetHeight + 4}" x2="${xCol1 - 12}" y2="${c3.offsetTop - 6}" stroke="#e6cd96" stroke-width="1.5" opacity="0.7" marker-end="url(#arr-gold)" />
    <line class="flow-line" x1="${xCol1 + 12}" y1="${c3.offsetTop - 4}" x2="${xCol1 + 12}" y2="${c1.offsetTop + c1.offsetHeight + 6}" stroke="#7ab0ff" stroke-width="1.5" opacity="0.7" marker-end="url(#arr-blue)" />

    <!-- Right vertical synergy: Flow-Interface <-> Open-Source -->
    <line class="flow-line" x1="${xCol2 - 12}" y1="${c2.offsetTop + c2.offsetHeight + 4}" x2="${xCol2 - 12}" y2="${c4.offsetTop - 6}" stroke="#69d1a5" stroke-width="1.5" opacity="0.7" marker-end="url(#arr-green)" />
    <line class="flow-line" x1="${xCol2 + 12}" y1="${c4.offsetTop - 4}" x2="${xCol2 + 12}" y2="${c2.offsetTop + c2.offsetHeight + 6}" stroke="#f0b865" stroke-width="1.5" opacity="0.7" marker-end="url(#arr-amber)" />

    <!-- Central cross-gutter META nexus (strictly inside the 48×44 gutter intersection) -->
    <line x1="${gx - 22}" y1="${gy}" x2="${gx + 22}" y2="${gy}" stroke="rgba(230,205,150,0.28)" stroke-width="1" />
    <line x1="${gx}" y1="${gy - 20}" x2="${gx}" y2="${gy + 20}" stroke="rgba(230,205,150,0.28)" stroke-width="1" />
    <circle cx="${gx}" cy="${gy}" r="17" fill="#131512" stroke="rgba(230,205,150,0.52)" stroke-width="1.3" />
    <text x="${gx}" y="${gy - 1.5}" text-anchor="middle" fill="#e6cd96" font-family="IBM Plex Mono, monospace" font-size="7.5" font-weight="500">META</text>
    <text x="${gx}" y="${gy + 7.5}" text-anchor="middle" fill="#9a958b" font-family="IBM Plex Mono, monospace" font-size="6.8">LOOP</text>
  `;
}

// ---------------------------------------------------------------------------
// 2. Wire the 4 Native In-Card Live Micro-Proofs
// ---------------------------------------------------------------------------
function renderRoutingProbe() {
  const body = document.getElementById("probe-routing-body");
  if (!body) return;
  if (state.routingMode === "shipped") {
    body.innerHTML = `<span style="color:#69d1a5">SHIPPED · Local 4B + 0.95 confidence floor</span> — latency 268 ms · accuracy <strong>95.1%</strong>. Escalates cleanly to frontier models when uncertain.`;
  } else {
    body.innerHTML = `<span style="color:#ff6b5f">KEPT DEFAULT-OFF · 144M Julia-1</span> — 9× faster (<strong>29 ms</strong>), but accuracy collapsed to <strong>41.7%</strong>. Cheap and wrong isn't efficient.`;
  }
}

const OSS_TRAILS = {
  hermes: `<span style="color:#e6cd96">NousResearch/hermes-agent</span> — 58 code-credited commits (71 incl. reviews) landed on main across compaction anchoring (#92703), state.db VACUUM progress leases (#111092), Wayland fullscreen, and 'unknown ≠ failure' ambiguity guards.`,
  graphics: `<span style="color:#7ab0ff">meshy-dev/ThreeRT</span> — 30 maintainer-merged PRs bringing three.js scene-graph API parity (Quaternion, Matrix4, Sphere, graph ops) to a Rust + wgpu hardware path tracer.`,
  stack: `<span style="color:#69d1a5">o8 (21) · noctalia (20) · CopilotKit/openfuse (19)</span> — plus oh-my-pi (14), gods-eye-view (9), trycua/cua (7), ryanbr/noop (7), OpenMC (3), OpenSeadragon (3), OpenROAD (2).`,
};

function renderOssTrail() {
  const body = document.getElementById("probe-oss-body");
  if (body) body.innerHTML = OSS_TRAILS[state.ossTrailKey] || OSS_TRAILS.hermes;
}

function renderMiniAgon() {
  const c = document.getElementById("mini-agon");
  if (!c) return;
  const ctx = c.getContext("2d");
  const res = simulateAgonServe({ hz: 1000, topspinRpm: 2400, sabotage: state.agonSabotage });
  const w = c.width;
  const h = c.height;
  ctx.clearRect(0, 0, w, h);

  const sx = (x) => 16 + (x / 25) * (w - 32);
  const sy = (y) => h - 14 - (Math.max(-0.2, Math.min(3.5, y)) / 3.5) * (h - 22);

  // Court + net
  ctx.strokeStyle = "rgba(236,232,223,0.22)";
  ctx.beginPath(); ctx.moveTo(sx(0), sy(0)); ctx.lineTo(sx(24.5), sy(0)); ctx.stroke();
  ctx.strokeStyle = "#ece8df";
  ctx.beginPath(); ctx.moveTo(sx(11.885), sy(0)); ctx.lineTo(sx(11.885), sy(0.914)); ctx.stroke();

  // Trajectory
  ctx.beginPath();
  res.samples.forEach((p, i) => (i === 0 ? ctx.moveTo(sx(p.x), sy(p.y)) : ctx.lineTo(sx(p.x), sy(p.y))));
  ctx.strokeStyle = res.allPass ? "#7ab0ff" : "#ff6b5f";
  ctx.lineWidth = 2;
  ctx.stroke();

  const status = document.getElementById("mini-agon-status");
  if (status) {
    status.innerHTML = res.allPass
      ? `<span style="color:#69d1a5">5/5 INVARIANTS PASS</span> · Q32.32 bounce ${res.bounceX}m · Hermite gain ${res.interpGainMm}mm`
      : `<span style="color:#ff6b5f">SABOTAGE CAUGHT (FAIL CLOSED)</span> · Gravity flip broke service-box &amp; sign invariants`;
  }
}

function tickMiniOrbitals(now) {
  const c = document.getElementById("mini-orbitals");
  if (c) {
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const w = c.width;
    const h = c.height;
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = "#0d0f0d";
    ctx.fillRect(0, 0, w, h);

    const tSec = (now - state.orbT0) / 1000;
    const lanes = evalOrbitalsClosedForm(tSec, { stalled: state.orbStalled, stallStart: state.orbStallStart });
    const px = ctx.getImageData(8, 8, 1, 1).data;
    const gate = checkBloomGate(px[0], px[1], px[2], 0.087);

    // Subtle track & center
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(230,205,150,0.8)"; ctx.fill();

    lanes.forEach((lane) => {
      const ox = cx + lane.x * 1.45;
      const oy = cy + lane.y * 0.36;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ox, oy);
      ctx.strokeStyle = `${lane.hue}44`; ctx.stroke();
      ctx.beginPath(); ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = lane.hue; ctx.fill();
    });

    const pill = document.getElementById("mini-bloom-pill");
    if (pill) pill.textContent = `BLOOM ${gate.luminance.toFixed(4)} ≤0.087 ${gate.pass ? "PASS" : "FAIL"}`;
  }
  requestAnimationFrame(tickMiniOrbitals);
}

function wireNativeProbes() {
  document.querySelectorAll("[data-route]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.routingMode = btn.dataset.route;
      document.querySelectorAll("[data-route]").forEach((b) => {
        b.classList.remove("active", "active-red");
        if (b === btn) b.classList.add(state.routingMode === "rejected" ? "active-red" : "active");
      });
      renderRoutingProbe();
    });
  });

  const stallBtn = document.getElementById("btn-mini-stall");
  if (stallBtn) {
    stallBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.orbStalled = !state.orbStalled;
      if (state.orbStalled) state.orbStallStart = (performance.now() - state.orbT0) / 1000;
      stallBtn.textContent = `Stall Coast: ${state.orbStalled ? "ON" : "OFF"}`;
      stallBtn.classList.toggle("active", state.orbStalled);
    });
  }

  document.querySelectorAll("[data-mini-sab]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.agonSabotage = btn.dataset.miniSab === "none" ? null : btn.dataset.miniSab;
      document.querySelectorAll("[data-mini-sab]").forEach((b) => {
        b.classList.remove("active", "active-red");
        if (b === btn) b.classList.add(state.agonSabotage ? "active-red" : "active");
      });
      renderMiniAgon();
    });
  });

  document.querySelectorAll("[data-trail]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.ossTrailKey = btn.dataset.trail;
      document.querySelectorAll("[data-trail]").forEach((b) => b.classList.toggle("active", b === btn));
      renderOssTrail();
    });
  });

  renderRoutingProbe();
  renderMiniAgon();
  renderOssTrail();
}

// ---------------------------------------------------------------------------
// 3. Single-Camera Spatial Engine
// ---------------------------------------------------------------------------
function isCanvasMode() {
  return !state.plainForced && window.innerWidth >= 900;
}

function syncLayoutMode() {
  const canvas = isCanvasMode();
  document.body.classList.toggle("mode-canvas", canvas);
  document.body.classList.toggle("mode-plain", !canvas);
  document.getElementById("btn-plain").textContent = state.plainForced ? "Spatial canvas" : "Plain page";
  if (canvas) applyCamera();
}

function applyCamera() {
  if (!isCanvasMode()) return;
  const { x, y, s } = state.cam;
  world.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  world.style.setProperty("--s", s.toFixed(4));
  const lod = lodForScale(s);
  document.body.classList.remove("lod-1", "lod-2", "lod-3", "lod-4");
  document.body.classList.add(`lod-${lod}`);
  updatePerfHeader();
}

function getWorldRect(el) {
  let x = 0, y = 0, cur = el;
  while (cur && cur !== world) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function flyToCamera(targetCam, durationMs = 540) {
  if (!isCanvasMode()) return;
  const from = { ...state.cam };
  const start = performance.now();
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  state.flight = { from, to: targetCam, start, durationMs, vw, vh };

  function step(now) {
    if (!state.flight) return;
    const t = clamp((now - state.flight.start) / state.flight.durationMs, 0, 1);
    state.cam = interpolateFlight(state.flight.from, state.flight.to, t, state.flight.vw, state.flight.vh);
    applyCamera();
    if (t < 1) requestAnimationFrame(step);
    else state.flight = null;
  }
  requestAnimationFrame(step);
}

function setFocus(regionName, cardId = null) {
  state.focusedRegion = regionName;
  state.focusedCardId = cardId;
  world.classList.toggle("has-focus", Boolean(regionName));
  document.querySelectorAll(".region").forEach((r) => r.classList.toggle("focused", r.dataset.region === regionName));
  document.querySelectorAll(".loop-card").forEach((c) => c.classList.toggle("focused-card", c.id === cardId));
  document.querySelectorAll(".rail-item[data-nav]").forEach((b) => {
    b.classList.toggle("active", b.dataset.nav === (regionName || "desk"));
  });
}

function focusOpeningDesk(instant = false) {
  const desk = document.getElementById("reg-desk");
  setFocus(null, null);
  document.querySelectorAll(".rail-item[data-nav]").forEach((b) => b.classList.toggle("active", b.dataset.nav === "desk"));
  if (!isCanvasMode()) {
    desk.scrollIntoView({ behavior: instant ? "auto" : "smooth", block: "start" });
    return;
  }
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  const r = getWorldRect(desk);
  const s = clamp(Math.min((vw * 0.54) / r.w, (vh - 140) / r.h), 0.72, 1.0);
  const target = {
    x: Math.max(36, vw * 0.055) - r.x * s,
    y: Math.max(66, (vh - r.h * s) / 2) - r.y * s,
    s,
  };
  if (instant) {
    state.cam = target;
    applyCamera();
  } else {
    flyToCamera(target);
  }
}

function focusWholeMap() {
  setFocus(null, null);
  if (!isCanvasMode()) return;
  const lRect = getWorldRect(document.getElementById("reg-loops"));
  const totalH = Math.max(1220, lRect.y + lRect.h + 120);
  const rect = { x: 40, y: 26, w: 3150, h: totalH };
  flyToCamera(cameraForRect(rect, viewport.clientWidth, viewport.clientHeight, 72, 0.9, 0.24), 620);
}

function focusElement(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reg = el.closest(".region");
  const regName = reg ? reg.dataset.region : null;
  const isCard = el.classList.contains("loop-card");
  setFocus(regName, isCard ? id : null);
  if (!isCanvasMode()) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const rect = getWorldRect(el);
  const maxS = isCard ? 1.06 : 0.98;
  flyToCamera(cameraForRect(rect, viewport.clientWidth, viewport.clientHeight, 70, maxS, 0.32), 560);
}

// Lazy pointer pan
let drag = null;
viewport.addEventListener("pointerdown", (e) => {
  if (!isCanvasMode()) return;
  if (e.target.closest("button, a, canvas, input, summary")) return;
  drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: state.cam.x, cy: state.cam.y, active: false };
});
viewport.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.sx;
  const dy = e.clientY - drag.sy;
  if (!drag.active && Math.hypot(dx, dy) > 4) {
    drag.active = true;
    state.flight = null;
    viewport.setPointerCapture(e.pointerId);
    viewport.classList.add("dragging");
  }
  if (drag.active) {
    state.cam.x = drag.cx + dx;
    state.cam.y = drag.cy + dy;
    applyCamera();
  }
});
function endDrag(e) {
  if (drag && e.pointerId === drag.id) {
    if (drag.active) viewport.releasePointerCapture(e.pointerId);
    viewport.classList.remove("dragging");
    drag = null;
  }
}
viewport.addEventListener("pointerup", endDrag);
viewport.addEventListener("pointercancel", endDrag);
viewport.addEventListener(
  "wheel",
  (e) => {
    if (!isCanvasMode()) return;
    e.preventDefault();
    state.flight = null;
    const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
    state.cam = zoomAt(state.cam, factor, e.clientX, e.clientY, 0.24, 2.2);
    applyCamera();
  },
  { passive: false }
);

// ---------------------------------------------------------------------------
// 4. Embedded Radial Atlas (By Feedback Loop / Tree Tier / Loop Stage)
// ---------------------------------------------------------------------------
const atlasCanvas = document.getElementById("atlas-canvas");
const aCtx = atlasCanvas.getContext("2d");

const TIER_COLORS = {
  trunk: "#e6cd96",
  branch: "#7ab0ff",
  root: "#69d1a5",
  sprout: "#f0b865",
};

const STAGE_TITLES = {
  "01": "01 SENSE/AUTHOR",
  "02": "02 ROUTE/RENDER",
  "03": "03 STEER/LAND",
  "04": "04 HEAL/PUBLISH",
};

const SHORT_NAMES = {
  "NousResearch/hermes-agent": "hermes-agent",
  "fframestudio": "fframestudio",
  "ace + garden-room + blueprint": "ace + garden",
  "boplog + gh-contrib-archive": "boplog",
  "hermes-rlm + sol-pi-hermes": "hermes-rlm",
  "glide (Hermes in Tern)": "glide",
  "radial-atlas / atlas-engine": "radial-atlas",
  "quackles (201 MP Study)": "quackles",
  "z0live": "z0live",
  "passd": "passd",
  "gods-eye-view (Look C) + smartcity": "gods-eye-view",
  "AvatarCastingAbilitiesThreeJS": "Avatar3D",
  "verified-oss-loop + hermes-maintainer": "verified-oss",
  "52 External Merged Repos": "52 upstream",
  "agon + cod": "agon + cod",
  "orbitals (lanes-kit)": "orbitals",
  "z0evals + kerdoios + z0": "z0evals",
  "aodl + evolution-lab": "aodl",
  "limitless + noop": "limitless",
  "ripple": "ripple",
  "taste-skill / taste-atlas": "taste-atlas",
  "kvn (/kvn living KB)": "/kvn",
};

function shortAtlasLabel(name) {
  if (SHORT_NAMES[name]) return SHORT_NAMES[name];
  if (name.startsWith("Pre-AI Roots")) return "pre-AI roots";
  return name.length > 16 ? `${name.slice(0, 15)}…` : name;
}

const atlasPts = new Map();
ALL_NODES.forEach((n) => atlasPts.set(n.id, { x: 300, y: 230, tx: 300, ty: 230, color: n.loopColor }));
let atlasBucketsMeta = [];

function bucketForLens(node, lens) {
  if (lens === "tier") return node.tier;
  if (lens === "stage") return node.stage.slice(0, 2); // 01, 02, 03, 04
  return node.loopCode;
}

function orderedKeysForLens(lens, buckets) {
  if (lens === "tier") return ["trunk", "branch", "root", "sprout"].filter((k) => buckets.has(k));
  if (lens === "stage") return ["01", "02", "03", "04"].filter((k) => buckets.has(k));
  return ["LOOP 01", "LOOP 02", "LOOP 03", "LOOP 04"].filter((k) => buckets.has(k));
}

function layoutAtlas(lens) {
  state.atlasLens = lens;
  const buckets = new Map();
  for (const n of ALL_NODES) {
    const k = bucketForLens(n, lens);
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(n);
  }
  const keys = orderedKeysForLens(lens, buckets);
  const cx = atlasCanvas.width / 2;
  const cy = atlasCanvas.height / 2;

  // Proportional wedge sharing (matching radial-atlas's share: "count")
  const gap = 0.24;
  const avail = Math.PI * 2 - keys.length * gap;
  const weights = keys.map((k) => Math.max(2.6, buckets.get(k).length));
  const totalW = weights.reduce((a, b) => a + b, 0);

  let cursor = lens === "tier" ? -Math.PI * 0.68 : -Math.PI / 2;
  atlasBucketsMeta = [];

  keys.forEach((k, gi) => {
    const items = buckets.get(k);
    const arcSpan = (weights[gi] / totalW) * avail;
    const startA = cursor + gap * 0.5;
    const endA = startA + arcSpan;
    cursor = endA + gap * 0.5;

    const pad = Math.min(0.11, arcSpan * 0.12);
    const usable = Math.max(0.05, arcSpan - pad * 2);
    const bucketColor =
      lens === "tier"
        ? TIER_COLORS[k]
        : lens === "loop"
          ? items[0]?.loopColor || "#e6cd96"
          : "#e6cd96";

    atlasBucketsMeta.push({
      key: k,
      label: lens === "stage" ? STAGE_TITLES[k] || k : `${String(k).toUpperCase()} · ${items.length}`,
      startA,
      endA,
      midA: (startA + endA) / 2,
      color: bucketColor,
    });

    items.forEach((node, idx) => {
      const frac = items.length === 1 ? 0.5 : idx / (items.length - 1);
      const a = startA + pad + frac * usable;
      // Compact radii leave generous clean callout columns on both left & right
      const baseRing = node.tier === "trunk" ? 124 : node.tier === "branch" ? 90 : node.tier === "sprout" ? 140 : 54;
      const stagger = items.length >= 9 ? (idx % 2 === 0 ? 6 : -6) : 0;
      const ring = baseRing + stagger;
      const p = atlasPts.get(node.id);
      p.tx = cx + Math.cos(a) * ring;
      p.ty = cy + Math.sin(a) * ring;
      p.color = lens === "tier" ? TIER_COLORS[node.tier] : node.loopColor;
      p.bucket = k;
      p.angle = a;
    });
  });

  document.querySelectorAll(".lens-btn").forEach((b) => b.classList.toggle("active", b.dataset.lens === lens));
}

function renderInspector(nodeId) {
  const n = NODE_BY_ID.get(nodeId) || ALL_NODES[0];
  state.selectedNodeId = n.id;
  document.getElementById("insp-loop-kicker").textContent = `${n.loopCode} · ${n.tier.toUpperCase()} · ${n.stage}`;
  document.getElementById("insp-title").textContent = n.name;
  document.getElementById("insp-metric").textContent =
    n.tier === "root" ? `Pre-AI Foundation · ${n.loopTitle}` : `${n.commits.toLocaleString()} commits · ${n.days} active days · ${n.authorship}`;
  document.getElementById("insp-note").textContent = n.role;
  document.getElementById("insp-url").href = n.url || "https://github.com/kvnloo";

  const siblings = ALL_NODES.filter((x) => x.loopId === n.loopId && x.id !== n.id).slice(0, 4);
  const ul = document.getElementById("insp-links");
  ul.innerHTML = siblings
    .map(
      (s) =>
        `<li><button data-pick="${s.id}"><strong>${s.name}</strong> <span style="color:#9a958b">(${s.tier} · ${s.stage})</span></button></li>`
    )
    .join("");
  ul.querySelectorAll("button[data-pick]").forEach((b) => b.addEventListener("click", () => renderInspector(b.dataset.pick)));
}

function drawAtlas() {
  const w = atlasCanvas.width;
  const h = atlasCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  aCtx.clearRect(0, 0, w, h);

  for (const p of atlasPts.values()) {
    p.x += (p.tx - p.x) * 0.14;
    p.y += (p.ty - p.y) * 0.14;
  }

  aCtx.strokeStyle = "rgba(236,232,223,0.075)";
  aCtx.lineWidth = 1;
  [54, 90, 124, 146].forEach((r) => {
    aCtx.beginPath(); aCtx.arc(cx, cy, r, 0, Math.PI * 2); aCtx.stroke();
  });

  // Colored sector arc brackets (labels drawn as clean dimension breaks after leaders)
  for (const bm of atlasBucketsMeta) {
    aCtx.beginPath();
    aCtx.arc(cx, cy, 150, bm.startA, bm.endA);
    aCtx.strokeStyle = `${bm.color}55`;
    aCtx.lineWidth = 1.6;
    aCtx.stroke();
  }

  // Connect selected node to its feedback-loop siblings
  const sel = NODE_BY_ID.get(state.selectedNodeId);
  const selPt = sel ? atlasPts.get(sel.id) : null;
  if (sel && selPt) {
    ALL_NODES.filter((x) => x.loopId === sel.loopId && x.id !== sel.id).forEach((sib) => {
      const sp = atlasPts.get(sib.id);
      aCtx.beginPath();
      aCtx.moveTo(selPt.x, selPt.y);
      aCtx.quadraticCurveTo(cx, cy, sp.x, sp.y);
      aCtx.strokeStyle = `${sel.loopColor}48`;
      aCtx.lineWidth = 1.25;
      aCtx.stroke();
    });
  }

  // Nodes + clean architectural callout columns (guaranteed zero dot overlap & zero edge clip)
  const labels = [];
  for (const n of ALL_NODES) {
    const p = atlasPts.get(n.id);
    const isSel = n.id === state.selectedNodeId;
    const sameLoop = sel && n.loopId === sel.loopId;
    const rad = isSel ? 7.2 : n.tier === "trunk" ? 5.2 : n.tier === "branch" ? 4.2 : 3.4;
    aCtx.beginPath();
    aCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
    aCtx.fillStyle = p.color;
    aCtx.globalAlpha = isSel || sameLoop ? 1 : 0.62;
    aCtx.fill();
    if (isSel) {
      aCtx.strokeStyle = "#ece8df";
      aCtx.lineWidth = 1.8;
      aCtx.stroke();
    }
    aCtx.globalAlpha = 1;
    if (isSel || n.tier === "trunk") {
      labels.push({
        n,
        text: shortAtlasLabel(n.name),
        px: p.x,
        py: p.y,
        y: p.y,
        right: p.x >= cx,
        isSel,
        color: p.color,
      });
    }
  }

  // Two-pass vertical de-collision + safe top/bottom clamps for left & right callout columns
  const colRightX = cx + 190;
  const colLeftX = cx - 190;
  const minGap = 15.5;
  for (const side of [true, false]) {
    const arr = labels.filter((l) => l.right === side).sort((a, b) => a.y - b.y);
    if (!arr.length) continue;
    arr[0].y = Math.max(24, arr[0].y);
    for (let i = 1; i < arr.length; i++) {
      if (arr[i].y - arr[i - 1].y < minGap) arr[i].y = arr[i - 1].y + minGap;
    }
    const maxY = h - 18;
    if (arr[arr.length - 1].y > maxY) {
      arr[arr.length - 1].y = maxY;
      for (let i = arr.length - 2; i >= 0; i--) {
        if (arr[i + 1].y - arr[i].y < minGap) arr[i].y = arr[i + 1].y - minGap;
      }
    }
  }

  for (const l of labels) {
    const tx = l.right ? colRightX : colLeftX;
    const elbowX = l.right ? tx - 8 : tx + 8;
    aCtx.beginPath();
    aCtx.moveTo(l.px, l.py);
    aCtx.lineTo(elbowX, l.y);
    aCtx.lineTo(tx + (l.right ? -2 : 2), l.y);
    aCtx.strokeStyle = l.isSel ? "rgba(236,232,223,0.52)" : "rgba(236,232,223,0.14)";
    aCtx.lineWidth = l.isSel ? 1.1 : 0.75;
    aCtx.stroke();

    aCtx.font = `${l.isSel ? "600 10.5px" : "400 9.5px"} "Instrument Sans", sans-serif`;
    aCtx.fillStyle = l.isSel ? "#ece8df" : "rgba(236,232,223,0.82)";
    aCtx.textAlign = l.right ? "left" : "right";
    aCtx.fillText(l.text, tx, l.y + 3.5);
  }

  // Sector arc dimension-break badges (opaque backdrop prevents leader lines crossing text)
  aCtx.font = '500 8.5px "IBM Plex Mono", monospace';
  aCtx.textAlign = "center";
  for (const bm of atlasBucketsMeta) {
    const lx = cx + Math.cos(bm.midA) * 150;
    const ly = cy + Math.sin(bm.midA) * 150;
    const tw = aCtx.measureText(bm.label).width + 10;
    aCtx.fillStyle = "#0d0f0d";
    aCtx.fillRect(lx - tw / 2, ly - 7, tw, 14);
    aCtx.fillStyle = `${bm.color}dd`;
    aCtx.fillText(bm.label, lx, ly + 3);
  }

  aCtx.beginPath(); aCtx.arc(cx, cy, 18, 0, Math.PI * 2);
  aCtx.fillStyle = "#141612"; aCtx.fill();
  aCtx.strokeStyle = "rgba(230,205,150,0.45)"; aCtx.stroke();
  aCtx.fillStyle = "#e6cd96";
  aCtx.font = '500 9.5px "IBM Plex Mono", monospace';
  aCtx.textAlign = "center";
  aCtx.fillText("loops", cx, cy + 3);

  requestAnimationFrame(drawAtlas);
}

atlasCanvas.addEventListener("click", (e) => {
  const rect = atlasCanvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * atlasCanvas.width;
  const sy = ((e.clientY - rect.top) / rect.height) * atlasCanvas.height;
  let best = null, bestD = 26;
  for (const n of ALL_NODES) {
    const p = atlasPts.get(n.id);
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d < bestD) { bestD = d; best = n.id; }
  }
  if (best) renderInspector(best);
});

// ---------------------------------------------------------------------------
// 5. Central Entropy-Guided Ask /kvn & Live Canvas Steering (R3 Winner)
// ---------------------------------------------------------------------------
function applyProbeAction(action) {
  if (!action) return;
  if (action.type === "route") {
    const btn = document.querySelector(`[data-route="${action.value}"]`);
    if (btn) btn.click();
  } else if (action.type === "agon") {
    const btn = document.querySelector(`[data-mini-sab="${action.value}"]`);
    if (btn) btn.click();
  } else if (action.type === "oss") {
    const btn = document.querySelector(`[data-trail="${action.value}"]`);
    if (btn) btn.click();
  } else if (action.type === "orbitals" && action.value === "stall" && !state.orbStalled) {
    const btn = document.getElementById("btn-mini-stall");
    if (btn) btn.click();
  }
}

function clearPersonalization() {
  state.plan = null;
  state.personalStops = [];
  state.personalIdx = -1;
  const resp = document.getElementById("central-response");
  if (resp) resp.hidden = true;
  const pill = document.getElementById("entropy-pill");
  if (pill) {
    pill.textContent = "H: 2.58b · prior";
    pill.classList.remove("active");
  }
  const inp = document.getElementById("central-ask-input");
  if (inp) inp.value = "";
  document.querySelectorAll(".spark-btn").forEach((b) => b.classList.remove("active"));
  document.querySelectorAll(".loop-card").forEach((c) => c.classList.remove("match-hot", "match-cool"));
  document.querySelectorAll(".lc-fit-badge").forEach((b) => { b.hidden = true; });
  document.querySelectorAll(".tree-row").forEach((r) => r.classList.remove("node-match"));
}

function runCentralAsk(query) {
  const clean = String(query || "").trim();
  if (!clean) return;
  state.askedQueries.add(clean.toLowerCase());
  const plan = buildPersonalizedPlan(clean, state.askedQueries);
  state.plan = plan;
  state.personalStops = plan.recommendedStops.map((s) => s.targetId);
  state.personalIdx = -1;

  const inp = document.getElementById("central-ask-input");
  if (inp) inp.value = clean;

  // Update entropy collapse pill
  const pill = document.getElementById("entropy-pill");
  if (pill) {
    pill.textContent = `H: ${plan.priorEntropy.toFixed(2)}→${plan.posteriorEntropy.toFixed(2)}b · ΔI +${plan.infoGain.toFixed(2)}b`;
    pill.classList.add("active");
  }

  // Render ephemeral card inside Desk
  const resp = document.getElementById("central-response");
  resp.hidden = false;
  document.getElementById("eph-intent").textContent = `${plan.dominant.label.toUpperCase()} · ${Math.round(plan.dominant.prob * 100)}% POSTERIOR`;
  document.getElementById("eph-answer").textContent = plan.answer;
  document.getElementById("eph-sources").innerHTML = plan.sources.map((s) => `<span class="ask-src">${s}</span>`).join("");

  // 6-bar Bayesian posterior spark
  document.getElementById("posterior-strip").innerHTML = plan.posterior
    .map(
      (p) => `
      <div class="post-cell" title="${p.label}: ${(p.prob * 100).toFixed(1)}%">
        <div class="post-bar"><i style="width:${Math.max(4, Math.round(p.prob * 100))}%"></i></div>
        <span class="post-lbl">${p.id} ${Math.round(p.prob * 100)}%</span>
      </div>`
    )
    .join("");

  // Personalized spatial stops
  const stopsEl = document.getElementById("eph-stops");
  stopsEl.innerHTML = plan.recommendedStops
    .map((s) => `<button class="stop-chip" type="button" data-go="${s.targetId}">${s.label} <em>${s.why}</em> →</button>`)
    .join("");
  stopsEl.querySelectorAll("[data-go]").forEach((b) => {
    b.addEventListener("click", () => focusElement(b.dataset.go));
  });

  // EIG next-question chips
  const nextEl = document.getElementById("eph-next-row");
  nextEl.innerHTML = plan.nextQuestions
    .map((nq) => `<button class="spark-btn" type="button" data-next-q="${nq.query.replace(/"/g, "&quot;")}">${nq.short}</button>`)
    .join("");
  nextEl.querySelectorAll("[data-next-q]").forEach((b) => {
    b.addEventListener("click", () => runCentralAsk(b.dataset.nextQ));
  });

  // Re-weight the 4 Feedback Loops + highlight matching tree nodes live
  const matchedSet = new Set(plan.matchedNodeIds);
  for (const loop of LOOPS_MANIFEST.loops) {
    const card = document.getElementById(`loop-${loop.id}`);
    const badge = document.querySelector(`[data-fit-for="${loop.id}"]`);
    const w = plan.loopWeights[loop.id] ?? 0.5;
    if (card) {
      card.classList.toggle("match-hot", w >= 0.72);
      card.classList.toggle("match-cool", w < 0.52);
    }
    if (badge) {
      badge.hidden = w < 0.65;
      badge.textContent = `${Math.round(w * 100)}% fit`;
    }
  }
  document.querySelectorAll(".tree-row[data-node-id]").forEach((row) => {
    row.classList.toggle("node-match", matchedSet.has(row.dataset.nodeId));
  });

  // Steer Region 03 (Radial Atlas) + matching micro-proof, then smoothly keep expanded desk above thumb rail
  layoutAtlas(plan.atlasLens);
  renderInspector(plan.atlasNodeId);
  applyProbeAction(plan.probeAction);
  if (isCanvasMode()) {
    requestAnimationFrame(() => focusOpeningDesk());
  }
}

function initAsk() {
  const sparks = document.getElementById("central-sparks");
  sparks.innerHTML = CURATED_PROMPTS.map(
    (p) => `<button class="spark-btn" type="button" data-spark="${p.query.replace(/"/g, "&quot;")}">${p.short}</button>`
  ).join("");
  sparks.querySelectorAll("[data-spark]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sparks.querySelectorAll(".spark-btn").forEach((b) => b.classList.toggle("active", b === btn));
      runCentralAsk(btn.dataset.spark);
    });
  });

  document.getElementById("central-ask-form").addEventListener("submit", (e) => {
    e.preventDefault();
    sparks.querySelectorAll(".spark-btn").forEach((b) => b.classList.remove("active"));
    runCentralAsk(document.getElementById("central-ask-input").value);
  });

  document.getElementById("btn-reset-ask").addEventListener("click", clearPersonalization);
  document.getElementById("btn-personal-tour").addEventListener("click", () => {
    if (!state.personalStops.length) return;
    state.personalIdx = (state.personalIdx + 1) % state.personalStops.length;
    focusElement(state.personalStops[state.personalIdx]);
  });

  const rootsBtn = document.getElementById("btn-toggle-roots");
  const rootsDrawer = document.getElementById("roots-drawer");
  rootsBtn.addEventListener("click", () => {
    rootsDrawer.hidden = !rootsDrawer.hidden;
    rootsBtn.textContent = rootsDrawer.hidden ? "2007–2024 Roots ▾" : "2007–2024 Roots ▴";
  });
}

document.getElementById("btn-rail-ask").addEventListener("click", () => {
  focusOpeningDesk();
  setTimeout(() => document.getElementById("central-ask-input")?.focus(), 260);
});

document.querySelectorAll("[data-fly]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const t = btn.dataset.fly;
    focusElement(t === "index" ? "reg-index" : t);
  });
});
document.querySelectorAll(".lens-btn").forEach((btn) => btn.addEventListener("click", () => layoutAtlas(btn.dataset.lens)));
document.querySelectorAll(".rail-item[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const nav = btn.dataset.nav;
    if (nav === "desk") focusOpeningDesk();
    else if (nav === "loops") focusElement("reg-loops");
    else if (nav === "index") focusElement("reg-index");
  });
});

document.getElementById("btn-home").addEventListener("click", () => focusOpeningDesk());
document.getElementById("btn-fit").addEventListener("click", () => focusWholeMap());
document.getElementById("btn-plain").addEventListener("click", () => {
  state.plainForced = !state.plainForced;
  syncLayoutMode();
  if (isCanvasMode()) focusOpeningDesk(true);
});

const TOUR_STOPS = ["reg-desk", "loop-limitless-loop", "loop-flow-ui-loop", "loop-taste-world-loop", "loop-oss-loop", "reg-index"];
document.getElementById("btn-tour").addEventListener("click", () => {
  state.tourIdx = (state.tourIdx + 1) % TOUR_STOPS.length;
  const s = TOUR_STOPS[state.tourIdx];
  if (s === "reg-desk") focusOpeningDesk();
  else focusElement(s);
});

document.getElementById("btn-zoom-in").addEventListener("click", () => {
  if (!isCanvasMode()) return;
  state.cam = zoomAt(state.cam, 1.24, viewport.clientWidth / 2, viewport.clientHeight / 2, 0.24, 2.2);
  applyCamera();
});
document.getElementById("btn-zoom-out").addEventListener("click", () => {
  if (!isCanvasMode()) return;
  state.cam = zoomAt(state.cam, 1 / 1.24, viewport.clientWidth / 2, viewport.clientHeight / 2, 0.24, 2.2);
  applyCamera();
});

window.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea")) {
    if (e.key === "Escape") e.target.blur();
    return;
  }
  if (e.key === "Escape") {
    focusOpeningDesk();
  } else if (e.key === "0") {
    focusWholeMap();
  } else if (e.key === "+" || e.key === "=") {
    document.getElementById("btn-zoom-in").click();
  } else if (e.key === "-") {
    document.getElementById("btn-zoom-out").click();
  } else if (e.key >= "1" && e.key <= "4") {
    const l = LOOPS_MANIFEST.loops[Number(e.key) - 1];
    if (l) focusElement(`loop-${l.id}`);
  }
});
window.addEventListener("resize", () => {
  syncLayoutMode();
  drawSynergyThreads();
});

window.__D1V2 = { state, focusElement, focusWholeMap, focusOpeningDesk, layoutAtlas, renderInspector, drawSynergyThreads, runCentralAsk, clearPersonalization };

// Sync dynamic node count labels
const deskIdxBtn = document.getElementById("desk-index-btn");
if (deskIdxBtn) deskIdxBtn.textContent = `Loop Graph (${ALL_NODES.length})`;
const atlasTitleEl = document.getElementById("atlas-title");
if (atlasTitleEl) atlasTitleEl.textContent = `${ALL_NODES.length} tree nodes across 4 feedback loops`;

// Boot
renderLoops();
initAsk();
layoutAtlas("loop");
renderInspector("dash");
drawAtlas();
requestAnimationFrame(tickMiniOrbitals);
syncLayoutMode();
if (isCanvasMode()) focusOpeningDesk(true);
requestAnimationFrame(() => drawSynergyThreads());
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => drawSynergyThreads());
}
if (typeof ResizeObserver !== "undefined") {
  const ro = new ResizeObserver(() => drawSynergyThreads());
  const gridEl = document.getElementById("loops-grid");
  if (gridEl) ro.observe(gridEl);
}
