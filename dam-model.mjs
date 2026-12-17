// Educational unit-width, single-degree-of-freedom elastic model.
// This is not a finite-element or slope-stability model of a real dam.
export const DAM = Object.freeze({
  height: 60, crestWidth: 10, upstreamSlope: 2.5, downstreamSlope: 2,
  soilDensity: 2100, waterDensity: 1000, gravity: 9.81,
  period: 0.8, damping: 0.08, duration: 12, shakingDuration: 8,
});

export function waterLoad(depth) {
  const h = Math.max(0, Math.min(55, Number(depth) || 0));
  return { depth: h, basePressure: DAM.waterDensity * DAM.gravity * h,
    horizontalForce: 0.5 * DAM.waterDensity * DAM.gravity * h * h };
}

export function groundAcceleration(t, pgaG, frequency) {
  if (t <= 0 || t >= DAM.shakingDuration) return 0;
  const ramp = 1.5;
  const rise = 0.5 * (1 - Math.cos(Math.PI * Math.min(1, t / ramp)));
  const fall = 0.5 * (1 - Math.cos(Math.PI * Math.min(1, (DAM.shakingDuration - t) / ramp)));
  return Math.max(0, Math.min(0.6, pgaG)) * DAM.gravity
    * Math.min(rise, fall) * Math.sin(2 * Math.PI * frequency * t);
}

export function simulateDam({ depth = 38, pgaG = 0.2, frequency = 1.25, step = 1 / 240 } = {}) {
  const load = waterLoad(depth);
  const strength = Math.max(0, Math.min(0.6, Number(pgaG) || 0));
  const freq = Math.max(0.5, Math.min(3, Number(frequency) || 1.25));
  const count = Math.ceil(DAM.duration / Math.max(1 / 1000, Math.min(1 / 60, step)));
  const dt = DAM.duration / count;
  const baseWidth = DAM.crestWidth + DAM.height * (DAM.upstreamSlope + DAM.downstreamSlope);
  const area = 0.5 * (baseWidth + DAM.crestWidth) * DAM.height;
  const mass = area * DAM.soilDensity;
  const omega = 2 * Math.PI / DAM.period;
  const stiffness = mass * omega * omega;
  const staticDisplacement = load.horizontalForce / stiffness;
  const samples = [];
  let u = 0, v = 0, peakIndex = 0, peak = Math.abs(staticDisplacement);
  const acceleration = (t, displacement, velocity) =>
    -2 * DAM.damping * omega * velocity - omega * omega * displacement
    - groundAcceleration(t, strength, freq);

  // Fixed-step fourth-order Runge-Kutta; u is relative to the water-loaded equilibrium.
  for (let i = 0; i <= count; i++) {
    const t = i * dt;
    const total = staticDisplacement + u;
    samples.push({ t, acceleration: groundAcceleration(t, strength, freq), displacement: total, dynamic: u });
    if (Math.abs(total) > peak) { peak = Math.abs(total); peakIndex = i; }
    if (i === count) break;
    const k1u = v, k1v = acceleration(t, u, v);
    const k2u = v + 0.5 * dt * k1v;
    const k2v = acceleration(t + dt / 2, u + 0.5 * dt * k1u, v + 0.5 * dt * k1v);
    const k3u = v + 0.5 * dt * k2v;
    const k3v = acceleration(t + dt / 2, u + 0.5 * dt * k2u, v + 0.5 * dt * k2v);
    const k4u = v + dt * k3v;
    const k4v = acceleration(t + dt, u + dt * k3u, v + dt * k3v);
    u += dt * (k1u + 2 * k2u + 2 * k3u + k4u) / 6;
    v += dt * (k1v + 2 * k2v + 2 * k3v + k4v) / 6;
  }
  return { ...load, mass, stiffness, staticDisplacement, samples, dt, peak, peakIndex,
    pgaG: strength, frequency: freq };
}
