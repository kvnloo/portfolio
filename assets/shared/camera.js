// Pure unit-tested single-camera math.
// Zero DOM dependencies so Node tests can verify every invariant directly.

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// Critically damped easing (matching kvnloo/dash MOTION.md: zero overshoot, <= 180ms-feel curve)
export function criticalProgress(t) {
  const u = clamp(t, 0, 1);
  return (1 - (1 + 9 * u) * Math.exp(-9 * u)) / (1 - 10 * Math.exp(-9));
}

// Smooth cubic ease-in-out for longer camera flights
export function easeInOutCubic(t) {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

// Keep the world point under (screenX, screenY) pinned during wheel/pinch zoom
export function zoomAt(cam, factor, screenX, screenY, minS = 0.28, maxS = 2.6) {
  const nextS = clamp(cam.s * factor, minS, maxS);
  const ratio = nextS / cam.s;
  return {
    x: screenX - (screenX - cam.x) * ratio,
    y: screenY - (screenY - cam.y) * ratio,
    s: nextS,
  };
}

// Compute camera {x, y, s} that frames a world rectangle inside (viewW, viewH) with padding
export function cameraForRect(rect, viewW, viewH, pad = 44, maxScale = 1.45, minScale = 0.28) {
  const availW = Math.max(120, viewW - pad * 2);
  const availH = Math.max(120, viewH - pad * 2);
  const s = clamp(Math.min(availW / rect.w, availH / rect.h), minScale, maxScale);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return {
    x: viewW / 2 - cx * s,
    y: viewH / 2 - cy * s,
    s,
  };
}

// Flight interpolation on world view centers with a subtle van Wijk zoom-out dip
export function interpolateFlight(from, to, t, viewW, viewH) {
  const u = easeInOutCubic(t);
  const fromCx = (viewW / 2 - from.x) / from.s;
  const fromCy = (viewH / 2 - from.y) / from.s;
  const toCx = (viewW / 2 - to.x) / to.s;
  const toCy = (viewH / 2 - to.y) / to.s;

  const dist = Math.hypot(toCx - fromCx, toCy - fromCy);
  const logFrom = Math.log(from.s);
  const logTo = Math.log(to.s);
  const dipStrength = clamp(dist / 2200, 0, 0.34);
  const dip = Math.sin(Math.PI * u) * dipStrength;

  const s = Math.exp(logFrom + (logTo - logFrom) * u - dip);
  const cx = fromCx + (toCx - fromCx) * u;
  const cy = fromCy + (toCy - fromCy) * u;

  return {
    x: viewW / 2 - cx * s,
    y: viewH / 2 - cy * s,
    s,
  };
}

// Absolute-scale semantic LOD (never fit ratio — text unlocks when screen px hits ~10-11px)
export function lodForScale(s) {
  if (s < 0.52) return 1; // Overview / far map landmarks
  if (s < 0.88) return 2; // Narrative & summaries
  if (s < 1.22) return 3; // Architecture beats & details
  return 4;               // Receipts, micro-specs & full evidence
}
