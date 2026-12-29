function clone(value) {
  return value == null ? value : structuredClone(value);
}

export function sanitizeLocalData(value) {
  const data = clone(value) || {};
  if (data.user) delete data.user.password;
  return data;
}

export function calculateHorsepower(torqueNm, rpm) {
  const torque = Number(torqueNm);
  const engineSpeed = Number(rpm);
  if (!Number.isFinite(torque) || !Number.isFinite(engineSpeed) || torque < 0 || engineSpeed < 0) return null;
  return torque * engineSpeed / 7127;
}

export function calculateTrail(rakeDegrees, wheelRadiusMm, forkOffsetMm) {
  const rake = Number(rakeDegrees);
  const radius = Number(wheelRadiusMm);
  const offset = Number(forkOffsetMm);
  if (![rake, radius, offset].every(Number.isFinite) || rake <= 0 || rake >= 90 || radius < 0 || offset < 0) return null;
  return (radius * Math.cos(rake * Math.PI / 180) - offset) / Math.sin(rake * Math.PI / 180);
}

export function calculateAerodynamicDrag(speedKmh, dragArea, massKg) {
  const speed = Number(speedKmh) / 3.6;
  const area = Number(dragArea);
  const mass = Number(massKg);
  if (![speed, area, mass].every(Number.isFinite) || speed < 0 || area < 0 || mass <= 0) return null;
  const force = 0.5 * 1.225 * area * speed ** 2;
  return { force, powerKw: force * speed / 1000, acceleration: force / mass };
}
