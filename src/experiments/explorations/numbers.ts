export function display(value: number | null, digits = 4): string {
  if (value === null) return '—';
  if (Math.abs(value) < 1e-10) return '0';
  if (Math.abs(value) < 0.001 || Math.abs(value) >= 1e5) return value.toExponential(digits - 1);
  return Number(value.toPrecision(digits)).toString();
}

export function points(count: number, project: (i: number) => [number, number]) {
  return Array.from({ length: count }, (_, i) =>
    project(i)
      .map(n => n.toFixed(2))
      .join(',')
  ).join(' ');
}

// A common scale across field/charge changes. The sliders allow 24 m horizontally
// and ±60 m vertically in 2 s. Rescaling by the current acceleration hides its effect.
export function trajectoryPoint(
  time: number,
  speed: number,
  acceleration: number
): [number, number] {
  const x = speed * time;
  const y = (acceleration * time * time) / 2;
  return [52 + (395 * x) / 24, 108 - (74 * y) / 60];
}
