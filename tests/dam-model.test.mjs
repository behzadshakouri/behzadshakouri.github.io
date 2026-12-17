import test from 'node:test';
import assert from 'node:assert/strict';
import { DAM, waterLoad, simulateDam } from '../dam-model.mjs';

test('hydrostatic pressure is linear in depth and horizontal force is quadratic', () => {
  const a = waterLoad(20), b = waterLoad(40);
  assert.equal(a.basePressure, 196200);
  assert.equal(b.basePressure, 2 * a.basePressure);
  assert.equal(b.horizontalForce, 4 * a.horizontalForce);
  assert.equal(waterLoad(0).horizontalForce, 0);
});

test('a dry, unexcited model remains at rest', () => {
  const model = simulateDam({ depth: 0, pgaG: 0 });
  assert.equal(model.peak, 0);
  assert.ok(model.samples.every(s => s.displacement === 0 && s.acceleration === 0));
});

test('constant reservoir load gives the expected elastic equilibrium', () => {
  const model = simulateDam({ depth: 40, pgaG: 0 });
  const expectedMass = 0.5 * (280 + 10) * 60 * 2100;
  const expected = 0.5 * 1000 * 9.81 * 40 ** 2 / (expectedMass * (2 * Math.PI / 0.8) ** 2);
  assert.equal(model.mass, expectedMass);
  assert.ok(Math.abs(model.staticDisplacement - expected) < 1e-12);
  assert.ok(model.samples.every(s => s.displacement === expected));
});

test('elastic earthquake response scales linearly with input strength', () => {
  const a = simulateDam({ depth: 0, pgaG: 0.1 });
  const b = simulateDam({ depth: 0, pgaG: 0.2 });
  assert.ok(Math.abs(b.peak - 2 * a.peak) < 1e-10);
  assert.ok(a.samples.every((s, i) => Math.abs(2 * s.dynamic - b.samples[i].dynamic) < 1e-10));
});

test('near-resonant forcing amplifies response and free vibration decays', () => {
  const resonant = simulateDam({ depth: 0, pgaG: 0.2, frequency: 1 / DAM.period });
  const fast = simulateDam({ depth: 0, pgaG: 0.2, frequency: 3 });
  assert.ok(resonant.peak > 3 * fast.peak);
  assert.ok(resonant.samples.filter(s => s.t >= 8).every(s => s.acceleration === 0));
  const latePeak = Math.max(...resonant.samples.filter(s => s.t >= 11).map(s => Math.abs(s.dynamic)));
  assert.ok(latePeak < resonant.peak * 0.3);
});

test('peak response converges when the integration step is halved', () => {
  const coarse = simulateDam({ pgaG: 0.6, frequency: 1.25, step: 1 / 240 });
  const fine = simulateDam({ pgaG: 0.6, frequency: 1.25, step: 1 / 480 });
  assert.ok(Math.abs(coarse.peak - fine.peak) / fine.peak < 0.001);
  assert.ok(coarse.samples.every(s => Number.isFinite(s.displacement)));
});
