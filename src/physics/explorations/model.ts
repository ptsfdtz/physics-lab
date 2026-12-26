// The first control is the independent variable. The first reading is plotted against it.
export interface Control {
  label: string;
  unit: string;
  min: number;
  max: number;
  initial: number;
  step: number;
}

export function dial(
  label: string,
  unit: string,
  min: number,
  max: number,
  initial: number,
  step = 1
): Control {
  return { label, unit, min, max, initial, step };
}

export type Reading = [label: string, value: number | null, unit: string];

export type Scene =
  | { kind: 'track'; x: number; velocity: number; acceleration?: number }
  | { kind: 'pair'; a: number; b: number; labelA: string; labelB: string; joined?: boolean }
  | { kind: 'bars'; data: [label: string, value: number][]; scale: number }
  | { kind: 'force'; angle: number; length: number; distance: number }
  | {
      kind: 'orbit';
      angle: number;
      radius: number;
      clockwise?: boolean;
      body: string;
      inward?: number;
      moving?: boolean;
    }
  | {
      kind: 'charges';
      left: number;
      right: number;
      distance: number;
      force: number;
      probe?: boolean;
      gravity?: boolean;
    }
  | { kind: 'trajectory'; time: number; speed: number; acceleration: number }
  | {
      kind: 'magnet';
      angle: number;
      direction: number;
      field: number;
      magnitude: number;
      label: 'I' | 'v';
    }
  | { kind: 'coil'; angle: number; field: number; induced: number; flux?: boolean }
  | { kind: 'transformer'; ratio: number }
  | { kind: 'wave'; phase: number; cycles: number; amplitude: number; second?: number }
  | { kind: 'spring'; position: number; amplitude: number }
  | { kind: 'ray'; incident: number; refracted: number | null }
  | { kind: 'lens'; distance: number; focal: number; image: number | null; height: number }
  | { kind: 'fringes'; spacing: number; width: number; position: number }
  | { kind: 'atom'; n: number; z: number }
  | { kind: 'levels'; initial: number; final: number };

export interface Observation {
  readings: Reading[];
  scene: Scene;
  caption: string;
}

export interface Experiment {
  controls: Control[];
  formula: string;
  question: string;
  calculate: (values: number[]) => Observation;
  // Samples such as integer quantum numbers must not be joined by a continuous line.
  discrete?: boolean;
}

export const radians = (degrees: number) => (degrees * Math.PI) / 180;
export const degrees = (radians: number) => (radians * 180) / Math.PI;

// Integer tick indices avoid errors near zero and at the endpoints of a sweep.
export const steps = (c: Control) => Math.round((c.max - c.min) / c.step);
export const tick = (c: Control, i: number) => Number((c.min + i * c.step).toPrecision(12));

export function profile(experiment: Experiment, fixed: number[]) {
  const control = experiment.controls[0];
  return Array.from({ length: steps(control) + 1 }, (_, i) => {
    const x = tick(control, i);
    return { x, y: experiment.calculate([x, ...fixed]).readings[0][1] };
  });
}
