export const MAX_WHEEL_DEG = 135;

/**
 * Unwraps signed angular delta across the -PI..PI boundary so circular drags stay continuous.
 */
export function unwrapAngleDelta(prevRad: number, nextRad: number): number {
  let delta = nextRad - prevRad;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * Converts a wheel rotation angle (degrees) into a clamped smooth steering value (-1..1).
 */
export function wheelDegToSteer(deg: number): number {
  const clamped = Math.max(-MAX_WHEEL_DEG, Math.min(MAX_WHEEL_DEG, deg));
  const raw = clamped / MAX_WHEEL_DEG;
  // Mild curve gives finer precision near center while preserving sharp lock
  return Math.sign(raw) * Math.pow(Math.abs(raw), 1.15);
}

/**
 * Springs wheel angle smoothly back toward center when released.
 */
export function springWheelTowardCenter(currentDeg: number, dt: number): number {
  const next = currentDeg * Math.exp(-9.5 * dt);
  return Math.abs(next) < 0.35 ? 0 : next;
}
