import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { trajectoryPoint } from '../src/experiments/explorations/numbers.ts';
import { physicsMenu } from '../src/menu/physicsMenu.ts';
import { experiments } from '../src/physics/explorations/index.ts';
import { profile, steps, tick } from '../src/physics/explorations/model.ts';
import { fringeSamples, intensity } from '../src/physics/explorations/waves.ts';
import {
  landingTime,
  projectileEnd,
  trajectoryScale,
  recordSample,
} from '../src/physics/playback.ts';

function paths(items) {
  return items.flatMap(item => (item.children ? paths(item.children) : [item.path]));
}

test('each menu entry has exactly one implementation', () => {
  const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const canvas = Array.from(
    source.matchAll(/'(\/mechanics\/[^']+)':\s*lazy\(/g),
    match => match[1]
  );
  const routes = paths(physicsMenu);
  assert.equal(new Set(routes).size, routes.length);
  assert.equal(canvas.length, 9);
  assert.deepEqual([...canvas, ...Object.keys(experiments)].sort(), routes.sort());
});

function corners(controls) {
  if (!controls.length) return [[]];
  const [{ min, max }, ...rest] = controls;
  return corners(rest).flatMap(tail => [
    [min, ...tail],
    [max, ...tail],
  ]);
}

function checkFinite(object) {
  if (typeof object === 'number') assert.ok(Number.isFinite(object));
  else if (object && typeof object === 'object') Object.values(object).forEach(checkFinite);
}

for (const [path, experiment] of Object.entries(experiments)) {
  test(path + ' has valid slider limits, finite readings and a complete graph', () => {
    const { controls, calculate } = experiment;
    for (const control of controls) {
      assert.equal(tick(control, steps(control)), control.max);
      assert.ok(steps(control) > 0);
      const start = Math.round((control.initial - control.min) / control.step);
      assert.ok(start >= 0 && start <= steps(control));
      assert.equal(tick(control, start), control.initial);
    }
    const defaults = controls.map(c => c.initial);
    const reading = calculate(defaults);
    assert.ok(reading.readings.length >= 2 && reading.caption && reading.scene.kind);
    // Labels also serve as React keys in the readings panel.
    assert.equal(new Set(reading.readings.map(([label]) => label)).size, reading.readings.length);
    assert.ok(Number.isFinite(reading.readings[0][1]));
    for (const fixed of [defaults.slice(1), ...corners(controls.slice(1))]) {
      const curve = profile(experiment, fixed);
      assert.equal(curve.length, steps(controls[0]) + 1);
      assert.ok(curve.some(({ y }) => Number.isFinite(y)));
      for (const { x, y } of curve) {
        const sample = calculate([x, ...fixed]);
        checkFinite(sample);
        assert.equal(y, sample.readings[0][1]);
        assert.ok(sample.readings.every(([, value]) => value === null || Number.isFinite(value)));
      }
    }
  });
}

function readings(path, ...parameters) {
  return experiments[path].calculate(parameters).readings.map(([, value]) => value);
}

function close(value, expected, tolerance = 1e-8) {
  assert.ok(
    Number.isFinite(value) && Math.abs(value - expected) < tolerance,
    value + ' ≠ ' + expected
  );
}

test('Newton laws, tension, work and energy', () => {
  assert.deepEqual(readings('/mechanics/forces/newton-second-law', 8, 2, 3), [4, 12, 18]);
  assert.deepEqual(readings('/mechanics/forces/multi-body-system', 20, 3, 2), [12, 4, 8]);
  assert.equal(readings('/mechanics/energy/work', 90, 10, 5)[0], 0);
  assert.equal(readings('/mechanics/energy/work', 180, 10, 5)[0], -50);
  assert.deepEqual(readings('/mechanics/energy/power', 10, 200, 60), [1200, 120, 800]);
  for (let p = 0; p <= 100; p++) {
    const [k, u, total, v] = readings('/mechanics/energy/mechanical-energy-conservation', p, 12, 5);
    close(k + u, total);
    close((5 * v * v) / 2, k);
  }
});

test('momentum and energy balance for all restitution coefficients', () => {
  for (let i = 0; i <= 100; i++) {
    const [va, vb, loss, p] = readings('/mechanics/momentum/collision', i / 100, 2, 5, 8);
    close(p, 16);
    close(vb - va, (8 * i) / 100);
    close(va * va + 2.5 * vb * vb + loss, 64);
  }
});

test('at ground level potential energy and its bar are exactly zero for every height and mass', () => {
  const experiment = experiments['/mechanics/energy/mechanical-energy-conservation'];
  for (let height = 1; height <= 30; height++) {
    for (let mass = 1; mass <= 10; mass += 0.5) {
      const { readings, scene } = experiment.calculate([100, height, mass]);
      assert.equal(readings[1][1], 0);
      assert.equal(scene.data[1][1], 0);
      assert.equal(scene.data[0][1], scene.scale);
    }
  }
});

test('braking endpoint follows the stopping distance on a common track', () => {
  const braking = experiments['/mechanics/momentum/momentum-theorem'];
  for (const speed of [1, 10, 20]) {
    for (const time of [0.1, 3, 5]) {
      const { scene, readings } = braking.calculate([time, 2, speed]);
      close(scene.x, readings[2][1] / 50);
    }
  }
});

test('a zero magnetic field and a zero current suppress different arrows', () => {
  const wire = experiments['/em/magnetic-field/basic'];
  const particle = experiments['/em/magnetic-field/lorentz-force'];
  const noCurrent = wire.calculate([90, 1, 0, 1]).scene;
  const noField = wire.calculate([90, 0, 1, 1]).scene;
  assert.notDeepEqual(noCurrent, noField);
  assert.deepEqual([noCurrent.field, noCurrent.magnitude], [1, 0]);
  assert.deepEqual([noField.field, noField.magnitude], [0, 1]);
  const moving = particle.calculate([90, 0, -2, 3]).scene;
  assert.deepEqual([moving.field, moving.magnitude], [0, 3]);
  assert.ok(particle.calculate([90, 1, -2, 3]).scene.direction > 0);
  assert.ok(particle.calculate([90, 1, 2, 3]).scene.direction < 0);
});

test('inverse-square gravity and circular orbit near Earth', () => {
  const force = r => readings('/mechanics/gravity/law', r, 2, 3)[0];
  close(force(2) / force(4), 4);
  const [v, t] = readings('/mechanics/gravity/orbital-motion', 400, 0);
  close(v, 7.67, 0.01);
  close(t, 92.4, 0.1);
});

test('electromagnetic unit conversions, direction and induction', () => {
  close(readings('/em/electric-field/coulomb', 1, 1, -1)[0], -8.99);
  close(readings('/em/electric-field/field-strength', 2, 1, -2)[1], -4.495);
  assert.deepEqual(readings('/em/electric-field/particle-motion', 2, 6, 2, -1), [-4, 12, -4, -2]);
  close(readings('/em/magnetic-field/lorentz-force', 90, 0.5, -3, 10)[0], 15);
  close(readings('/em/magnetic-field/particle-motion', 2, 4, 1, 1)[0], 2);
  close(readings('/em/induction/faraday', 2, 1, 200, 100)[0], -1);
  close(readings('/em/induction/lenz', -1, 10, 100, 200)[0], 0.2);
  close(readings('/em/ac/sine', 5, 100, 50, 0)[0], 100);
  const [u, i1, i2, power] = readings('/em/ac/transformer', 100, 200, 220, 100);
  close(220 * i1, power);
  close(u * i2, power);
});

test('electric-field displacement and the diagram follow the same signed scale', () => {
  const particle = experiments['/em/electric-field/particle-motion'];
  for (const field of [1, 5, 10]) {
    for (const charge of [-3, -0.5, 0, 1, 3]) {
      for (const time of [0, 0.4, 2]) {
        const { scene, readings } = particle.calculate([time, 12, field, charge]);
        const [x, y] = trajectoryPoint(scene.time, scene.speed, scene.acceleration);
        close((24 * (x - 52)) / 395, readings[1][1]);
        close((60 * (108 - y)) / 74, readings[0][1]);
        assert.ok(x >= 52 && x <= 447 && y >= 34 && y <= 182);
      }
    }
  }
});

test('interference screen samples every graph point and both endpoints', () => {
  const optics = experiments['/optics/wave-optics'];
  for (const fixed of corners(optics.controls.slice(1))) {
    const { spacing, width } = optics.calculate([0, ...fixed]).scene;
    const curve = profile(optics, fixed);
    const bands = fringeSamples(spacing, width);
    assert.equal(bands.length, curve.length);
    for (const [i, band] of bands.entries()) {
      assert.equal(band.x, curve[i].x);
      close(band.brightness * 100, curve[i].y);
    }
  }
});

test('waves and optics handle destructive interference, total reflection, and an object at focus', () => {
  close(readings('/waves/interference', 180, 10, 1, 0.25)[0], 0);
  close(readings('/waves/shm', 0, 5, 16, 1)[3], Math.PI / 2);
  assert.equal(readings('/optics/reflection-refraction', 55, 1.5, 1)[0], null);
  close(readings('/optics/reflection-refraction', 30, 2, 1)[0], 90, 1e-5);
  assert.equal(readings('/optics/imaging', 10, 10, 4)[0], null);
  assert.deepEqual(readings('/optics/imaging', 20, 10, 4), [20, -1, -4]);
  assert.deepEqual(readings('/optics/imaging', 5, 10, 4), [-10, 2, 8]);
  close(intensity(0, 2, 10), 1);
  close(intensity(1, 2, 10), 0);
  close(intensity(10, 2, 10), 0);
});

test('hydrogen energy levels and signed reaction energy', () => {
  close(readings('/modern/atom', 1, 1)[1], -13.6);
  close(readings('/modern/energy-level', 2, 3)[2], 656.4, 0.1);
  assert.equal(readings('/modern/energy-level', 2, 2)[2], null);
  close(readings('/modern/nuclear', 0.001, 1)[0], 0.931494);
});

test('motion stops at the ground, including a zero-gravity linear descent', () => {
  close(landingTime(45, 0, 10), 3);
  close(landingTime(0, 10, 10), 2);
  close(landingTime(10, -5, 0), 2);
  assert.equal(landingTime(5, 0, 0), Infinity);
  const shot = { x0: -40, y0: 10, angle: 40, v: 12, g: 9.81, t: 0 };
  const t = projectileEnd(shot);
  close(shot.y0 + shot.v * Math.sin((shot.angle * Math.PI) / 180) * t - (shot.g * t * t) / 2, 0);
  const scale = trajectoryScale(shot, 400, 690);
  assert.ok(400 + shot.x0 * scale > 0);
  assert.ok(400 + (shot.x0 + shot.v * Math.cos((shot.angle * Math.PI) / 180) * t) * scale < 800);
});

test('resuming does not duplicate equal-time samples and long runs keep their endpoints', () => {
  let series = [{ t: 0 }];
  series = recordSample(series, { t: 0 });
  assert.equal(series.length, 1);
  for (let t = 1; t <= 5000; t++) series = recordSample(series, { t });
  assert.equal(series[0].t, 0);
  assert.equal(series.at(-1).t, 5000);
  assert.ok(series.length <= 1800);
  assert.ok(series.every(({ t }, i) => i === 0 || t > series[i - 1].t));
});
