// Initial vertical velocity is positive upwards. Infinity represents no future impact.
export function landingTime(height: number, up: number, g: number) {
  if (g === 0) return up < 0 ? -height / up : Infinity;
  const speed = Math.sqrt(up * up + 2 * g * height);
  return up < 0 ? (2 * height) / (speed - up) : (speed + up) / g;
}

export function projectileEnd({
  y0,
  v,
  angle,
  g,
}: {
  y0: number;
  v: number;
  angle: number;
  g: number;
}) {
  return landingTime(y0, v * Math.sin((angle * Math.PI) / 180), g);
}

export function trajectoryScale(
  model: { x0: number; y0: number; v: number; angle: number; g: number; t: number },
  center: number,
  ground: number
) {
  const up = model.v * Math.sin((model.angle * Math.PI) / 180);
  const horizontal = model.v * Math.cos((model.angle * Math.PI) / 180);
  const duration = projectileEnd(model);
  const horizon = Number.isFinite(duration) ? duration : Math.max(model.t, 4);
  const far = model.x0 + horizontal * horizon;
  const peak = model.y0 + (model.g > 0 ? (up * up) / (2 * model.g) : up * horizon);
  return Math.min(
    10,
    (center - 68) / Math.max(50, Math.abs(model.x0), Math.abs(far)),
    (ground - 55) / Math.max(1, peak)
  );
}

export function recordSample<T extends { t: number }>(points: T[], sample: T) {
  const last = points.at(-1);
  if (last?.t === sample.t) return [...points.slice(0, -1), sample];
  // Thin long-running series, preserving the start and the most recent sample.
  const history = points.length < 1800 ? points : points.filter((_, i) => i % 2 === 0);
  return [...history, sample];
}
